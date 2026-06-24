from fastapi import APIRouter
from app.api.endpoints import reflection, search

router = APIRouter()

router.include_router(reflection.router, prefix="/reflection", tags=["reflection"])
router.include_router(search.router, prefix="/search", tags=["search"])
