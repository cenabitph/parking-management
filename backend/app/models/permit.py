import enum
from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Date, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.database import Base


class PermitType(str, enum.Enum):
    weekly = "weekly"
    monthly = "monthly"
    annual = "annual"


class PermitStatus(str, enum.Enum):
    active = "active"
    expired = "expired"
    revoked = "revoked"


class Permit(Base):
    __tablename__ = "permits"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id", ondelete="CASCADE"), nullable=False)
    lot_id = Column(Integer, ForeignKey("parking_lots.id", ondelete="CASCADE"), nullable=False)
    permit_type = Column(SAEnum(PermitType), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    status = Column(SAEnum(PermitStatus), default=PermitStatus.active, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    vehicle = relationship("Vehicle", back_populates="permits")
    lot = relationship("ParkingLot", back_populates="permits")
    payment = relationship("Payment", back_populates="permit", uselist=False)
