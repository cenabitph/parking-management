import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Enum as SAEnum
from sqlalchemy.orm import relationship
from app.database import Base


class CitationStatus(str, enum.Enum):
    unpaid = "unpaid"
    paid = "paid"
    appealed = "appealed"
    dismissed = "dismissed"
    under_review = "under_review"


class ViolationType(str, enum.Enum):
    expired_meter = "expired_meter"
    no_permit = "no_permit"
    handicap_violation = "handicap_violation"
    wrong_spot_type = "wrong_spot_type"
    blocking_fire_lane = "blocking_fire_lane"
    double_parking = "double_parking"
    no_parking_zone = "no_parking_zone"
    other = "other"


class Citation(Base):
    __tablename__ = "citations"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id", ondelete="SET NULL"), nullable=True)
    spot_id = Column(Integer, ForeignKey("parking_spots.id", ondelete="SET NULL"), nullable=True)
    officer_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    violation_type = Column(SAEnum(ViolationType), nullable=False)
    fine_amount = Column(Float, nullable=False)
    notes = Column(Text, nullable=True)
    appeal_notes = Column(Text, nullable=True)
    status = Column(SAEnum(CitationStatus), default=CitationStatus.unpaid, nullable=False)
    issued_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    vehicle = relationship("Vehicle", back_populates="citations")
    spot = relationship("ParkingSpot", back_populates="citations")
    officer = relationship("User", foreign_keys=[officer_id], back_populates="citations_issued")
    payment = relationship("Payment", back_populates="citation", uselist=False)
