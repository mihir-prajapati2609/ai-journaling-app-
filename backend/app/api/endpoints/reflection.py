from fastapi import APIRouter, HTTPException, Depends
from app.models.schemas import JournalEntryRequest, ReflectionResponse
from app.services.ai_service import AIService
from app.services.chroma_service import ChromaService
import asyncio

router = APIRouter()

def get_ai_service():
    return AIService()

def get_chroma_service():
    return ChromaService()

@router.post("/analyze", response_model=ReflectionResponse)
async def analyze_entry(
    request: JournalEntryRequest, 
    ai_service: AIService = Depends(get_ai_service),
    chroma_service: ChromaService = Depends(get_chroma_service)
):
    try:
        # Run Ollama analysis
        result = await ai_service.analyze_journal_entry(request.text)
        
        # Ingest into vector DB asynchronously so it doesn't block
        asyncio.create_task(
            chroma_service.ingest_entry(
                entry_id=request.entry_id,
                user_id=request.user_id,
                text=request.text,
                metadata={"emotions": ",".join(result.get("emotions", []))}
            )
        )
        
        return result
    except Exception as e:
        print(f"Error in analyze_entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))
