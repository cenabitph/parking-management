import math
import uuid
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.payment import Payment, PaymentStatus
from app.models.session import ParkingSession
from app.models.citation import Citation
from app.models.permit import Permit
from app.models.driver import User
from app.schemas.payment import PaymentCreate, PaymentOut
from app.schemas import PaginatedResponse


def create_payment(db: Session, data: PaymentCreate, user: User) -> PaymentOut:
    transaction_ref = str(uuid.uuid4())
    payment = Payment(
        **data.model_dump(),
        user_id=user.id,
        transaction_ref=transaction_ref,
        status=PaymentStatus.completed,
    )
    db.add(payment)
    db.commit()
    db.refresh(payment)
    return PaymentOut.model_validate(payment)


def get_payment(db: Session, payment_id: int) -> PaymentOut:
    p = db.query(Payment).filter(Payment.id == payment_id).first()
    if not p:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Payment not found")
    return PaymentOut.model_validate(p)


def get_payment_history(db: Session, user: User, page: int = 1, page_size: int = 20) -> PaginatedResponse[PaymentOut]:
    query = db.query(Payment).filter(Payment.user_id == user.id)
    total = query.count()
    items = query.order_by(Payment.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[PaymentOut.model_validate(p) for p in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )
