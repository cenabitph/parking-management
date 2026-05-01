from pydantic import BaseModel
from typing import Optional
from app.models.parking_spot import SpotType, SpotStatus


class ParkingSpotBase(BaseModel):
    lot_id: int
    spot_number: str
    floor: int = 1
    spot_type: SpotType = SpotType.regular
    status: SpotStatus = SpotStatus.available


class ParkingSpotCreate(ParkingSpotBase):
    pass


class ParkingSpotUpdate(BaseModel):
    spot_number: Optional[str] = None
    floor: Optional[int] = None
    spot_type: Optional[SpotType] = None
    status: Optional[SpotStatus] = None


class ParkingSpotStatusUpdate(BaseModel):
    status: SpotStatus


class ParkingSpotOut(ParkingSpotBase):
    id: int

    model_config = {"from_attributes": True}
