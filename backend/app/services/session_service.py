import math
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.session import ParkingSession, SessionStatus
from app.models.vehicle import Vehicle
from app.models.parking_spot import ParkingSpot, SpotStatus
from app.models.parking_lot import ParkingLot
from app.schemas.session import SessionEnter, SessionExit, SessionOut
from app.schemas import PaginatedResponse


def _enrich_session(session: ParkingSession, db: Session) -> SessionOut:
    duration = None
    end = session.exit_time or datetime.utcnow()
    duration = (end - session.entry_time).total_seconds() / 60

    plate = None
    if session.vehicle:
        plate = session.vehicle.plate_number

    spot_number = None
    lot_name = None
    if session.spot:
        spot_number = session.spot.spot_number
        lot = db.query(ParkingLot).filter(ParkingLot.id == session.spot.lot_id).first()
        if lot:
            lot_name = lot.name

    return SessionOut(
        id=session.id,
        vehicle_id=session.vehicle_id,
        spot_id=session.spot_id,
        entry_time=session.entry_time,
        exit_time=session.exit_time,
        fee=session.fee,
        status=session.status,
        duration_minutes=round(duration, 2),
        plate_number=plate,
        spot_number=spot_number,
        lot_name=lot_name,
    )


def get_sessions(db: Session, page: int = 1, page_size: int = 20, active_only: bool = False) -> PaginatedResponse[SessionOut]:
    query = db.query(ParkingSession)
    if active_only:
        query = query.filter(ParkingSession.status == SessionStatus.active)
    total = query.count()
    items = query.order_by(ParkingSession.entry_time.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[_enrich_session(s, db) for s in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_session(db: Session, session_id: int) -> SessionOut:
    session = db.query(ParkingSession).filter(ParkingSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    return _enrich_session(session, db)


def enter_vehicle(db: Session, data: SessionEnter) -> SessionOut:
    vehicle = db.query(Vehicle).filter(Vehicle.plate_number == data.plate_number).first()
    if not vehicle:
        vehicle = Vehicle(plate_number=data.plate_number)
        db.add(vehicle)
        db.flush()

    spot = db.query(ParkingSpot).filter(ParkingSpot.id == data.spot_id).first()
    if not spot:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parking spot not found")
    if spot.status != SpotStatus.available:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Spot is not available")

    active = db.query(ParkingSession).filter(
        ParkingSession.vehicle_id == vehicle.id,
        ParkingSession.status == SessionStatus.active,
    ).first()
    if active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Vehicle already has an active session")

    session = ParkingSession(vehicle_id=vehicle.id, spot_id=spot.id)
    spot.status = SpotStatus.occupied
    db.add(session)
    db.commit()
    db.refresh(session)
    return _enrich_session(session, db)


def exit_vehicle(db: Session, session_id: int, data: SessionExit) -> SessionOut:
    session = db.query(ParkingSession).filter(ParkingSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    if session.status != SessionStatus.active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Session is not active")

    now = datetime.utcnow()
    duration_hours = (now - session.entry_time).total_seconds() / 3600

    hourly_rate = 2.0
    if session.spot and session.spot.lot:
        hourly_rate = session.spot.lot.hourly_rate

    fee = round(duration_hours * hourly_rate, 2)
    session.exit_time = now
    session.fee = fee
    session.status = SessionStatus.completed

    if session.spot:
        session.spot.status = SpotStatus.available

    db.commit()
    db.refresh(session)
    return _enrich_session(session, db)
