from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.parking_spot import ParkingSpot, SpotStatus
from app.models.parking_lot import ParkingLot
from app.models.session import ParkingSession
from app.models.payment import Payment, PaymentType
from app.models.citation import Citation


def get_occupancy_report(db: Session, lot_id: int | None = None) -> list[dict]:
    query = db.query(ParkingLot)
    if lot_id:
        query = query.filter(ParkingLot.id == lot_id)
    lots = query.all()
    result = []
    for lot in lots:
        spots = db.query(ParkingSpot).filter(ParkingSpot.lot_id == lot.id).all()
        total = len(spots)
        occupied = sum(1 for s in spots if s.status == SpotStatus.occupied)
        available = sum(1 for s in spots if s.status == SpotStatus.available)
        reserved = sum(1 for s in spots if s.status == SpotStatus.reserved)
        oos = sum(1 for s in spots if s.status == SpotStatus.out_of_service)
        result.append({
            "lot_id": lot.id,
            "lot_name": lot.name,
            "total": total,
            "occupied": occupied,
            "available": available,
            "reserved": reserved,
            "out_of_service": oos,
            "occupancy_rate": round(occupied / total * 100, 2) if total else 0.0,
        })
    return result


def get_revenue_report(db: Session, days: int = 30) -> dict:
    since = datetime.utcnow() - timedelta(days=days)
    payments = (
        db.query(Payment)
        .filter(Payment.created_at >= since)
        .all()
    )
    total = sum(p.amount for p in payments)
    by_type = {}
    daily: dict[str, float] = {}
    for p in payments:
        key = p.payment_type.value
        by_type[key] = by_type.get(key, 0.0) + p.amount
        day = p.created_at.strftime("%Y-%m-%d")
        daily[day] = daily.get(day, 0.0) + p.amount

    daily_list = [{"date": k, "revenue": round(v, 2)} for k, v in sorted(daily.items())]
    return {
        "total_revenue": round(total, 2),
        "by_type": {k: round(v, 2) for k, v in by_type.items()},
        "daily": daily_list,
        "period_days": days,
    }


def get_citation_report(db: Session) -> dict:
    citations = db.query(Citation).all()
    by_violation: dict[str, int] = {}
    by_status: dict[str, int] = {}
    total_fines = 0.0
    for c in citations:
        vtype = c.violation_type.value
        cstatus = c.status.value
        by_violation[vtype] = by_violation.get(vtype, 0) + 1
        by_status[cstatus] = by_status.get(cstatus, 0) + 1
        total_fines += c.fine_amount
    return {
        "total_citations": len(citations),
        "total_fines_issued": round(total_fines, 2),
        "by_violation_type": by_violation,
        "by_status": by_status,
    }
