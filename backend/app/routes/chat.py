import json
import uuid

from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.models.schemas import ChatRequest, ChatResponse
from app.rag.chain import query_rag, stream_rag

router = APIRouter()


@router.post("/query", response_model=ChatResponse)
async def chat_query(req: ChatRequest):
    conversation_id = req.conversation_id or str(uuid.uuid4())
    answer, sources = await query_rag(req.query, conversation_id)
    return ChatResponse(
        answer=answer,
        sources=sources,
        conversation_id=conversation_id,
    )


@router.post("/stream")
async def chat_stream(req: ChatRequest):
    conversation_id = req.conversation_id or str(uuid.uuid4())

    async def event_generator():
        async for token, sources in stream_rag(req.query, conversation_id):
            if token is not None:
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"
            if sources is not None:
                yield f"data: {json.dumps({
                    'type': 'sources',
                    'sources': [s.model_dump() for s in sources],
                    'conversation_id': conversation_id,
                })}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
