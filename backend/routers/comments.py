from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from auth_utils import get_current_user
import models, schemas

router = APIRouter()

@router.post("/{content_id}/comments", response_model=schemas.CommentOut, status_code=201)
def add_comment(
    content_id: int,
    payload: schemas.CommentCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    content = db.query(models.Content).filter(
        models.Content.id == content_id,
        models.Content.is_published == True,
    ).first()
    if not content:
        raise HTTPException(404, "Content not found")
    comment = models.Comment(
        body=payload.body,
        content_id=content_id,
        author_id=current_user.id,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment

@router.get("/{content_id}/comments", response_model=List[schemas.CommentOut])
def get_comments(
    content_id: int,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    return db.query(models.Comment).filter(
        models.Comment.content_id == content_id,
    ).order_by(models.Comment.created_at.desc()).offset(skip).limit(limit).all()
