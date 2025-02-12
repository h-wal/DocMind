from langchain_core.documents import Document

from app.config import settings
from app.rag.vectorstore import get_vectorstore


def retrieve(query: str, k: int | None = None) -> list[tuple[Document, float]]:
    """Similarity search with relevance scores and MMR-style deduplication."""
    store = get_vectorstore()
    k = k or settings.retrieval_k

    results = store.similarity_search_with_relevance_scores(query, k=k * 2)

    seen_chunks: set[str] = set()
    filtered: list[tuple[Document, float]] = []

    for doc, score in results:
        chunk_key = f"{doc.metadata['doc_id']}:{doc.metadata['chunk_index']}"
        if chunk_key not in seen_chunks:
            seen_chunks.add(chunk_key)
            filtered.append((doc, score))
        if len(filtered) >= k:
            break

    return filtered
