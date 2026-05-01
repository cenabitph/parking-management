from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.vehicle import VehicleType


class VehicleBase(BaseModel):
    plate_number: str
    make: Optional[str] = None
    model: Optional[str] = None
    color: Optional[str] = None
    year: Optional[int] = None
    vehicle_type: VehicleType = VehicleType.car


class VehicleCreate(VehicleBase):
    owner_id: Optional[int] = None


class VehicleUpdate(BaseModel):
    make: Optional[str] = None
    model: Optional[str] = None
    color: Optional[str] = None
    year: Optional[int] = None
    vehicle_type: Optional[VehicleType] = None
    owner_id: Optional[int] = None


class VehicleOut(VehicleBase):
    id: int
    owner_id: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}
