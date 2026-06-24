from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class JournalEntryRequest(BaseModel):
    entry_id: str
    user_id: str
    text: str

class ReflectionResponse(BaseModel):
    summary: str
    emotions: List[str]
    psychology_insight: str
    detected_patterns: List[Dict[str, Any]]

class SearchRequest(BaseModel):
    user_id: str
    query: str
    limit: Optional[int] = 5

class SearchResult(BaseModel):
    entry_id: str
    text_snippet: str
    distance: float
    metadata: Dict[str, Any]
