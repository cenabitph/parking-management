from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.services import report_service
from app.core.security import require_role

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/occupancy")
def occupancy_report(
    lot_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(require_role("admin", "officer")),
):
    return report_service.get_occupancy_report(db, lot_id)


@router.get("/revenue")
def revenue_report(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    return report_service.get_revenue_report(db, days)


@router.get("/citations")
def citations_report(
    db: Session = Depends(get_db),
    _=Depends(require_role("admin", "officer")),
):
    return report_service.get_citation_report(db)
