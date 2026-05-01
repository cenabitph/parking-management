from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.database import get_db
from app.schemas.permit import PermitCreate, PermitOut
from app.schemas import PaginatedResponse
from app.services import permit_service
from app.core.security import get_current_user, require_role

router = APIRouter(prefix="/permits", tags=["permits"])


@router.get("", response_model=PaginatedResponse[PermitOut])
def list_permits(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    permit_status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return permit_service.get_permits(db, page, page_size, permit_status)


@router.post("", response_model=PermitOut, status_code=201)
def create_permit(
    data: PermitCreate,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin", "officer")),
):
    return permit_service.create_permit(db, data)


@router.get("/{permit_id}", response_model=PermitOut)
def get_permit(
    permit_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return permit_service.get_permit(db, permit_id)


@router.delete("/{permit_id}", status_code=204)
def revoke_permit(
    permit_id: int,
    db: Session = Depends(get_db),
    _=Depends(require_role("admin")),
):
    permit_service.revoke_permit(db, permit_id)
