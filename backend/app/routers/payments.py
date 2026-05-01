from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.payment import PaymentCreate, PaymentOut
from app.schemas import PaginatedResponse
from app.services import payment_service
from app.core.security import get_current_user

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("", response_model=PaymentOut, status_code=201)
def create_payment(
    data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return payment_service.create_payment(db, data, current_user)


@router.get("/history", response_model=PaginatedResponse[PaymentOut])
def payment_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return payment_service.get_payment_history(db, current_user, page, page_size)


@router.get("/{payment_id}", response_model=PaymentOut)
def get_payment(
    payment_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return payment_service.get_payment(db, payment_id)
