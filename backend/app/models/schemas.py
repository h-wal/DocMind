from pydantic import BaseModel


class DocumentInfo(BaseModel):
    doc_id: str
    filename: str
    source_type: str
    chunk_count: int
    uploaded_at: str


class ChatRequest(BaseModel):
    query: str
    conversation_id: str | None = None


class SourceChunk(BaseModel):
    content: str
    filename: str
    chunk_index: int
    relevance_score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]
    conversation_id: str
