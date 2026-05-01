import math
from datetime import date
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.permit import Permit, PermitStatus
from app.models.vehicle import Vehicle
from app.models.parking_lot import ParkingLot
from app.schemas.permit import PermitCreate, PermitOut
from app.schemas import PaginatedResponse


def _enrich(permit: Permit) -> PermitOut:
    plate = permit.vehicle.plate_number if permit.vehicle else None
    lot_name = permit.lot.name if permit.lot else None
    days_remaining = (permit.end_date - date.today()).days if permit.end_date else None
    return PermitOut(
        id=permit.id,
        vehicle_id=permit.vehicle_id,
        lot_id=permit.lot_id,
        permit_type=permit.permit_type,
        start_date=permit.start_date,
        end_date=permit.end_date,
        status=permit.status,
        created_at=permit.created_at,
        plate_number=plate,
        lot_name=lot_name,
        days_remaining=days_remaining,
    )


def get_permits(
    db: Session, page: int = 1, page_size: int = 20, permit_status: str | None = None
) -> PaginatedResponse[PermitOut]:
    query = db.query(Permit)
    if permit_status:
        query = query.filter(Permit.status == permit_status)
    total = query.count()
    items = query.order_by(Permit.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[_enrich(p) for p in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_permit(db: Session, permit_id: int) -> PermitOut:
    p = db.query(Permit).filter(Permit.id == permit_id).first()
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Permit not found")
    return _enrich(p)


def create_permit(db: Session, data: PermitCreate) -> PermitOut:
    if not db.query(Vehicle).filter(Vehicle.id == data.vehicle_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    if not db.query(ParkingLot).filter(ParkingLot.id == data.lot_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    permit = Permit(**data.model_dump())
    db.add(permit)
    db.commit()
    db.refresh(permit)
    return _enrich(permit)


def revoke_permit(db: Session, permit_id: int) -> None:
    p = db.query(Permit).filter(Permit.id == permit_id).first()
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Permit not found")
    p.status = PermitStatus.revoked
    db.commit()
