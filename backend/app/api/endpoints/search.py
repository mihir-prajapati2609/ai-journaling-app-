from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.models.schemas import SearchRequest, SearchResult
from app.services.chroma_service import ChromaService

router = APIRouter()

def get_chroma_service():
    return ChromaService()

@router.post("/query", response_model=List[SearchResult])
async def search_journals(request: SearchRequest, chroma_service: ChromaService = Depends(get_chroma_service)):
    try:
        results = await chroma_service.semantic_search(
            user_id=request.user_id,
            query=request.query,
            limit=request.limit
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
