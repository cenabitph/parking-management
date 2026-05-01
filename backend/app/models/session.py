import enum
from datetime import datetime
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.database import Base


class SessionStatus(str, enum.Enum):
    active = "active"
    completed = "completed"
    cancelled = "cancelled"


class ParkingSession(Base):
    __tablename__ = "parking_sessions"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id", ondelete="SET NULL"), nullable=True)
    spot_id = Column(Integer, ForeignKey("parking_spots.id", ondelete="SET NULL"), nullable=True)
    entry_time = Column(DateTime, default=datetime.utcnow, nullable=False)
    exit_time = Column(DateTime, nullable=True)
    fee = Column(Float, nullable=True)
    status = Column(SAEnum(SessionStatus), default=SessionStatus.active, nullable=False)

    vehicle = relationship("Vehicle", back_populates="sessions")
    spot = relationship("ParkingSpot", back_populates="sessions")
    payment = relationship("Payment", back_populates="session", uselist=False)
