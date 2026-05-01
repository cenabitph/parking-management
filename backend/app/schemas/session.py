from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.session import SessionStatus


class SessionEnter(BaseModel):
    plate_number: str
    spot_id: int


class SessionExit(BaseModel):
    payment_method: Optional[str] = "credit_card"


class SessionOut(BaseModel):
    id: int
    vehicle_id: Optional[int] = None
    spot_id: Optional[int] = None
    entry_time: datetime
    exit_time: Optional[datetime] = None
    fee: Optional[float] = None
    status: SessionStatus
    duration_minutes: Optional[float] = None
    plate_number: Optional[str] = None
    spot_number: Optional[str] = None
    lot_name: Optional[str] = None

    model_config = {"from_attributes": True}
