from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ParkingLotBase(BaseModel):
    name: str
    address: Optional[str] = None
    total_floors: int = 1
    hourly_rate: float
    daily_max_rate: Optional[float] = None
    description: Optional[str] = None


class ParkingLotCreate(ParkingLotBase):
    pass


class ParkingLotUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    total_floors: Optional[int] = None
    hourly_rate: Optional[float] = None
    daily_max_rate: Optional[float] = None
    description: Optional[str] = None


class ParkingLotOut(ParkingLotBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ParkingLotOccupancy(BaseModel):
    lot_id: int
    lot_name: str
    total_spots: int
    available: int
    occupied: int
    reserved: int
    out_of_service: int
    occupancy_rate: float
