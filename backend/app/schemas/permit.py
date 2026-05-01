from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date
from app.models.permit import PermitType, PermitStatus


class PermitCreate(BaseModel):
    vehicle_id: int
    lot_id: int
    permit_type: PermitType
    start_date: date
    end_date: date


class PermitOut(BaseModel):
    id: int
    vehicle_id: int
    lot_id: int
    permit_type: PermitType
    start_date: date
    end_date: date
    status: PermitStatus
    created_at: datetime
    plate_number: Optional[str] = None
    lot_name: Optional[str] = None
    days_remaining: Optional[int] = None

    model_config = {"from_attributes": True}
