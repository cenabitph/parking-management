from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.schemas.parking_spot import ParkingSpotCreate, ParkingSpotStatusUpdate, ParkingSpotOut
from app.schemas import PaginatedResponse
from app.services import parking_service
from app.core.security import get_current_user, require_role

router = APIRouter(prefix="/spots", tags=["parking-spots"])


@router.get("", response_model=PaginatedResponse[ParkingSpotOut])
def list_spots(
    lot_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_spots(db, lot_id, page, page_size)


@router.post("", response_model=ParkingSpotOut, status_code=201)
def create_spot(
    data: ParkingSpotCreate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    return parking_service.create_spot(db, data)


@router.get("/{spot_id}", response_model=ParkingSpotOut)
def get_spot(
    spot_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return parking_service.get_spot(db, spot_id)


@router.patch("/{spot_id}/status", response_model=ParkingSpotOut)
def update_spot_status(
    spot_id: int,
    data: ParkingSpotStatusUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin", "officer")),
):
    return parking_service.update_spot_status(db, spot_id, data)
