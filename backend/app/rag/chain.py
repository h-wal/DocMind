from collections import defaultdict

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import AIMessage, HumanMessage

from app.config import settings
from app.rag.retriever import retrieve
from app.models.schemas import SourceChunk

_conversations: dict[str, list] = defaultdict(list)

SYSTEM_PROMPT = """\
You are DocMind, a precise document Q&A assistant. Answer the user's question \
using ONLY the provided context. If the context doesn't contain enough \
information, say so clearly.

Rules:
- Cite specific parts of the context to support your answer
- Be concise but thorough
- If multiple documents are relevant, synthesize across them
- Never fabricate information not present in the context

Context:
{context}"""


def _get_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model=settings.llm_model,
        temperature=settings.llm_temperature,
        openai_api_key=settings.openai_api_key,
        streaming=True,
    )


def _build_context(docs_with_scores: list) -> tuple[str, list[SourceChunk]]:
    context_parts: list[str] = []
    sources: list[SourceChunk] = []

    for doc, score in docs_with_scores:
        meta = doc.metadata
        context_parts.append(
            f"[Source: {meta['filename']}, "
            f"Chunk {meta['chunk_index'] + 1}/{meta['total_chunks']}]\n"
            f"{doc.page_content}"
        )
        sources.append(SourceChunk(
            content=doc.page_content[:500],
            filename=meta["filename"],
            chunk_index=meta["chunk_index"],
            relevance_score=round(score, 3),
        ))

    return "\n\n---\n\n".join(context_parts), sources


def _build_prompt() -> ChatPromptTemplate:
    return ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        MessagesPlaceholder("history"),
        ("human", "{query}"),
    ])


async def query_rag(query: str, conversation_id: str) -> tuple[str, list[SourceChunk]]:
    docs_with_scores = retrieve(query)

    if not docs_with_scores:
        return (
            "I don't have any documents to reference. "
            "Please upload some documents first."
        ), []

    context, sources = _build_context(docs_with_scores)
    history = _conversations[conversation_id][-settings.max_conversation_history:]

    chain = _build_prompt() | _get_llm()
    response = await chain.ainvoke({
        "context": context,
        "history": history,
        "query": query,
    })

    _conversations[conversation_id].extend([
        HumanMessage(content=query),
        AIMessage(content=response.content),
    ])

    return response.content, sources


async def stream_rag(query: str, conversation_id: str):
    """Yields (token, None) for streaming, then (None, sources) at the end."""
    docs_with_scores = retrieve(query)

    if not docs_with_scores:
        yield (
            "I don't have any documents to reference. "
            "Please upload some documents first."
        ), []
        return

    context, sources = _build_context(docs_with_scores)
    history = _conversations[conversation_id][-settings.max_conversation_history:]

    chain = _build_prompt() | _get_llm()

    full_response = ""
    async for chunk in chain.astream({
        "context": context,
        "history": history,
        "query": query,
    }):
        token = chunk.content
        full_response += token
        yield token, None

    _conversations[conversation_id].extend([
        HumanMessage(content=query),
        AIMessage(content=full_response),
    ])

    yield None, sources
