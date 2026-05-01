from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleOut
from app.schemas import PaginatedResponse
from app.services import vehicle_service
from app.core.security import get_current_user

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("", response_model=PaginatedResponse[VehicleOut])
def list_vehicles(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return vehicle_service.get_vehicles(db, page, page_size)


@router.post("", response_model=VehicleOut, status_code=201)
def create_vehicle(
    data: VehicleCreate,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return vehicle_service.create_vehicle(db, data)


@router.get("/{vehicle_id}", response_model=VehicleOut)
def get_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return vehicle_service.get_vehicle(db, vehicle_id)


@router.put("/{vehicle_id}", response_model=VehicleOut)
def update_vehicle(
    vehicle_id: int,
    data: VehicleUpdate,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return vehicle_service.update_vehicle(db, vehicle_id, data)


@router.delete("/{vehicle_id}", status_code=204)
def delete_vehicle(
    vehicle_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    vehicle_service.delete_vehicle(db, vehicle_id)
