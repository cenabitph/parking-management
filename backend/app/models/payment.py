import enum
from datetime import datetime
from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.database import Base


class PaymentType(str, enum.Enum):
    session = "session"
    citation = "citation"
    permit = "permit"


class PaymentStatus(str, enum.Enum):
    pending = "pending"
    completed = "completed"
    failed = "failed"
    refunded = "refunded"


class PaymentMethod(str, enum.Enum):
    credit_card = "credit_card"
    debit_card = "debit_card"
    cash = "cash"
    mobile_pay = "mobile_pay"


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    session_id = Column(Integer, ForeignKey("parking_sessions.id", ondelete="SET NULL"), nullable=True)
    citation_id = Column(Integer, ForeignKey("citations.id", ondelete="SET NULL"), nullable=True)
    permit_id = Column(Integer, ForeignKey("permits.id", ondelete="SET NULL"), nullable=True)
    amount = Column(Float, nullable=False)
    payment_type = Column(SAEnum(PaymentType), nullable=False)
    payment_method = Column(SAEnum(PaymentMethod), default=PaymentMethod.credit_card, nullable=False)
    status = Column(SAEnum(PaymentStatus), default=PaymentStatus.pending, nullable=False)
    transaction_ref = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="payments")
    session = relationship("ParkingSession", back_populates="payment")
    citation = relationship("Citation", back_populates="payment")
    permit = relationship("Permit", back_populates="payment")
