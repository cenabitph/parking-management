from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.session import SessionEnter, SessionExit, SessionOut
from app.schemas import PaginatedResponse
from app.services import session_service
from app.core.security import get_current_user

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.get("", response_model=PaginatedResponse[SessionOut])
def list_sessions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    active_only: bool = Query(False),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return session_service.get_sessions(db, page, page_size, active_only)


@router.post("/enter", response_model=SessionOut, status_code=201)
def enter_vehicle(
    data: SessionEnter,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return session_service.enter_vehicle(db, data)


@router.get("/{session_id}", response_model=SessionOut)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return session_service.get_session(db, session_id)


@router.patch("/{session_id}/exit", response_model=SessionOut)
def exit_vehicle(
    session_id: int,
    data: SessionExit = SessionExit(),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    return session_service.exit_vehicle(db, session_id, data)
