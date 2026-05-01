from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.citation import CitationStatus, ViolationType


class CitationCreate(BaseModel):
    vehicle_id: int
    spot_id: Optional[int] = None
    violation_type: ViolationType
    fine_amount: float
    notes: Optional[str] = None


class CitationStatusUpdate(BaseModel):
    status: CitationStatus


class CitationAppeal(BaseModel):
    appeal_notes: str


class CitationOut(BaseModel):
    id: int
    vehicle_id: Optional[int] = None
    spot_id: Optional[int] = None
    officer_id: Optional[int] = None
    violation_type: ViolationType
    fine_amount: float
    notes: Optional[str] = None
    appeal_notes: Optional[str] = None
    status: CitationStatus
    issued_at: datetime
    updated_at: Optional[datetime] = None
    plate_number: Optional[str] = None
    officer_name: Optional[str] = None

    model_config = {"from_attributes": True}
