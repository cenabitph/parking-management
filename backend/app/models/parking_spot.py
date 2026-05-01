import enum
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.database import Base


class SpotType(str, enum.Enum):
    regular = "regular"
    handicap = "handicap"
    ev = "ev"
    reserved = "reserved"
    motorcycle = "motorcycle"


class SpotStatus(str, enum.Enum):
    available = "available"
    occupied = "occupied"
    reserved = "reserved"
    out_of_service = "out_of_service"


class ParkingSpot(Base):
    __tablename__ = "parking_spots"

    id = Column(Integer, primary_key=True, index=True)
    lot_id = Column(Integer, ForeignKey("parking_lots.id", ondelete="CASCADE"), nullable=False)
    spot_number = Column(String(20), nullable=False)
    floor = Column(Integer, default=1, nullable=False)
    spot_type = Column(SAEnum(SpotType), default=SpotType.regular, nullable=False)
    status = Column(SAEnum(SpotStatus), default=SpotStatus.available, nullable=False)

    lot = relationship("ParkingLot", back_populates="spots")
    sessions = relationship("ParkingSession", back_populates="spot")
    citations = relationship("Citation", back_populates="spot")
