from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.schemas.citation import CitationCreate, CitationStatusUpdate, CitationAppeal, CitationOut
from app.schemas import PaginatedResponse
from app.services import citation_service
from app.core.security import get_current_user, require_role

router = APIRouter(prefix="/citations", tags=["citations"])


@router.get("", response_model=PaginatedResponse[CitationOut])
def list_citations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    citation_status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return citation_service.get_citations(db, page, page_size, citation_status)


@router.post("", response_model=CitationOut, status_code=201)
def create_citation(
    data: CitationCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_role("admin", "officer")),
):
    return citation_service.create_citation(db, data, current_user)


@router.get("/{citation_id}", response_model=CitationOut)
def get_citation(
    citation_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return citation_service.get_citation(db, citation_id)


@router.patch("/{citation_id}/status", response_model=CitationOut)
def update_citation_status(
    citation_id: int,
    data: CitationStatusUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin", "officer")),
):
    return citation_service.update_citation_status(db, citation_id, data)


@router.post("/{citation_id}/appeal", response_model=CitationOut)
def appeal_citation(
    citation_id: int,
    data: CitationAppeal,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return citation_service.appeal_citation(db, citation_id, data)
