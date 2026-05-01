import math
from sqlalchemy.orm import Session
from fastapi import HTTPException, status

from app.models.citation import Citation, CitationStatus
from app.models.vehicle import Vehicle
from app.models.driver import User
from app.schemas.citation import CitationCreate, CitationStatusUpdate, CitationAppeal, CitationOut
from app.schemas import PaginatedResponse


def _enrich(citation: Citation, db: Session) -> CitationOut:
    plate = citation.vehicle.plate_number if citation.vehicle else None
    officer_name = citation.officer.full_name if citation.officer else None
    return CitationOut(
        id=citation.id,
        vehicle_id=citation.vehicle_id,
        spot_id=citation.spot_id,
        officer_id=citation.officer_id,
        violation_type=citation.violation_type,
        fine_amount=citation.fine_amount,
        notes=citation.notes,
        appeal_notes=citation.appeal_notes,
        status=citation.status,
        issued_at=citation.issued_at,
        updated_at=citation.updated_at,
        plate_number=plate,
        officer_name=officer_name,
    )


def get_citations(
    db: Session, page: int = 1, page_size: int = 20, citation_status: str | None = None
) -> PaginatedResponse[CitationOut]:
    query = db.query(Citation)
    if citation_status:
        query = query.filter(Citation.status == citation_status)
    total = query.count()
    items = query.order_by(Citation.issued_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return PaginatedResponse(
        items=[_enrich(c, db) for c in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=math.ceil(total / page_size) if total else 1,
    )


def get_citation(db: Session, citation_id: int) -> CitationOut:
    c = db.query(Citation).filter(Citation.id == citation_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Citation not found")
    return _enrich(c, db)


def create_citation(db: Session, data: CitationCreate, officer: User) -> CitationOut:
    if not db.query(Vehicle).filter(Vehicle.id == data.vehicle_id).first():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Vehicle not found")
    citation = Citation(**data.model_dump(), officer_id=officer.id)
    db.add(citation)
    db.commit()
    db.refresh(citation)
    return _enrich(citation, db)


def update_citation_status(db: Session, citation_id: int, data: CitationStatusUpdate) -> CitationOut:
    c = db.query(Citation).filter(Citation.id == citation_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Citation not found")
    c.status = data.status
    db.commit()
    db.refresh(c)
    return _enrich(c, db)


def appeal_citation(db: Session, citation_id: int, data: CitationAppeal) -> CitationOut:
    c = db.query(Citation).filter(Citation.id == citation_id).first()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Citation not found")
    if c.status not in (CitationStatus.unpaid, CitationStatus.appealed):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Citation cannot be appealed in its current status")
    c.appeal_notes = data.appeal_notes
    c.status = CitationStatus.under_review
    db.commit()
    db.refresh(c)
    return _enrich(c, db)
