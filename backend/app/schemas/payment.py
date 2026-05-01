from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from app.models.payment import PaymentType, PaymentStatus, PaymentMethod


class PaymentCreate(BaseModel):
    session_id: Optional[int] = None
    citation_id: Optional[int] = None
    permit_id: Optional[int] = None
    amount: float
    payment_type: PaymentType
    payment_method: PaymentMethod = PaymentMethod.credit_card


class PaymentOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    session_id: Optional[int] = None
    citation_id: Optional[int] = None
    permit_id: Optional[int] = None
    amount: float
    payment_type: PaymentType
    payment_method: PaymentMethod
    status: PaymentStatus
    transaction_ref: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}
