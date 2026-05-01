from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.orm import relationship
from app.database import Base


class ParkingLot(Base):
    __tablename__ = "parking_lots"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    address = Column(String(500), nullable=True)
    total_floors = Column(Integer, default=1, nullable=False)
    hourly_rate = Column(Float, default=2.0, nullable=False)
    daily_max_rate = Column(Float, nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    spots = relationship("ParkingSpot", back_populates="lot", cascade="all, delete-orphan")
    permits = relationship("Permit", back_populates="lot")
