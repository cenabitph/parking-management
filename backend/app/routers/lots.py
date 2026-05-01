from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.schemas.parking_lot import ParkingLotCreate, ParkingLotUpdate, ParkingLotOut, ParkingLotOccupancy
from app.schemas.parking_spot import ParkingSpotOut
from app.schemas import PaginatedResponse
from app.services import parking_service
from app.core.security import get_current_user, require_role

router = APIRouter(prefix="/lots", tags=["parking-lots"])


@router.get("", response_model=PaginatedResponse[ParkingLotOut])
def list_lots(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_lots(db, page, page_size)


@router.post("", response_model=ParkingLotOut, status_code=201)
def create_lot(
    data: ParkingLotCreate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    return parking_service.create_lot(db, data)


@router.get("/{lot_id}", response_model=ParkingLotOut)
def get_lot(
    lot_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_lot(db, lot_id)


@router.put("/{lot_id}", response_model=ParkingLotOut)
def update_lot(
    lot_id: int,
    data: ParkingLotUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    return parking_service.update_lot(db, lot_id, data)


@router.delete("/{lot_id}", status_code=204)
def delete_lot(
    lot_id: int,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    parking_service.delete_lot(db, lot_id)


@router.get("/{lot_id}/spots", response_model=PaginatedResponse[ParkingSpotOut])
def get_lot_spots(
    lot_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_lot_spots(db, lot_id, page, page_size)


@router.get("/{lot_id}/occupancy", response_model=ParkingLotOccupancy)
def get_lot_occupancy(
    lot_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_lot_occupancy(db, lot_id)
