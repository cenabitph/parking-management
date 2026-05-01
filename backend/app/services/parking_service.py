import math
from typing import List
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.parking_lot import ParkingLot
from app.models.parking_spot import ParkingSpot, SpotStatus
from app.schemas.parking_lot import (
    ParkingLotCreate,
    ParkingLotUpdate,
    ParkingLotOut,
    ParkingLotOccupancy,
)
from app.schemas.parking_spot import (
    ParkingSpotCreate,
    ParkingSpotUpdate,
    ParkingSpotStatusUpdate,
    ParkingSpotOut,
)
from app.schemas import PaginatedResponse


# --- Lots ---

def get_lots(db: Session, page: int = 1, page_size: int = 20) -> PaginatedResponse[ParkingLotOut]:
    query = db.query(ParkingLot)
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[ParkingLotOut.model_validate(l) for l in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_lot(db: Session, lot_id: int) -> ParkingLotOut:
    lot = db.query(ParkingLot).filter(ParkingLot.id == lot_id).first()
    if not lot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    return ParkingLotOut.model_validate(lot)


def create_lot(db: Session, data: ParkingLotCreate) -> ParkingLotOut:
    lot = ParkingLot(**data.model_dump())
    db.add(lot)
    db.commit()
    db.refresh(lot)
    return ParkingLotOut.model_validate(lot)


def update_lot(db: Session, lot_id: int, data: ParkingLotUpdate) -> ParkingLotOut:
    lot = db.query(ParkingLot).filter(ParkingLot.id == lot_id).first()
    if not lot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(lot, field, value)
    db.commit()
    db.refresh(lot)
    return ParkingLotOut.model_validate(lot)


def delete_lot(db: Session, lot_id: int) -> None:
    lot = db.query(ParkingLot).filter(ParkingLot.id == lot_id).first()
    if not lot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    db.delete(lot)
    db.commit()


def get_lot_spots(db: Session, lot_id: int, page: int = 1, page_size: int = 50) -> PaginatedResponse[ParkingSpotOut]:
    if not db.query(ParkingLot).filter(ParkingLot.id == lot_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    query = db.query(ParkingSpot).filter(ParkingSpot.lot_id == lot_id)
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[ParkingSpotOut.model_validate(s) for s in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_lot_occupancy(db: Session, lot_id: int) -> ParkingLotOccupancy:
    lot = db.query(ParkingLot).filter(ParkingLot.id == lot_id).first()
    if not lot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    spots = db.query(ParkingSpot).filter(ParkingSpot.lot_id == lot_id).all()
    total = len(spots)
    counts = {s.value: 0 for s in SpotStatus}
    for spot in spots:
        counts[spot.status.value] += 1
    occupied = counts["occupied"]
    rate = (occupied / total * 100) if total else 0.0
    return ParkingLotOccupancy(
        lot_id=lot.id,
        lot_name=lot.name,
        total_spots=total,
        available=counts["available"],
        occupied=occupied,
        reserved=counts["reserved"],
        out_of_service=counts["out_of_service"],
        occupancy_rate=round(rate, 2),
    )


# --- Spots ---

def get_spots(db: Session, lot_id: int | None = None, page: int = 1, page_size: int = 50) -> PaginatedResponse[ParkingSpotOut]:
    query = db.query(ParkingSpot)
    if lot_id:
        query = query.filter(ParkingSpot.lot_id == lot_id)
    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[ParkingSpotOut.model_validate(s) for s in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_spot(db: Session, spot_id: int) -> ParkingSpotOut:
    spot = db.query(ParkingSpot).filter(ParkingSpot.id == spot_id).first()
    if not spot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking spot not found")
    return ParkingSpotOut.model_validate(spot)


def create_spot(db: Session, data: ParkingSpotCreate) -> ParkingSpotOut:
    if not db.query(ParkingLot).filter(ParkingLot.id == data.lot_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking lot not found")
    spot = ParkingSpot(**data.model_dump())
    db.add(spot)
    db.commit()
    db.refresh(spot)
    return ParkingSpotOut.model_validate(spot)


def update_spot_status(db: Session, spot_id: int, data: ParkingSpotStatusUpdate) -> ParkingSpotOut:
    spot = db.query(ParkingSpot).filter(ParkingSpot.id == spot_id).first()
    if not spot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking spot not found")
    spot.status = data.status
    db.commit()
    db.refresh(spot)
    return ParkingSpotOut.model_validate(spot)
