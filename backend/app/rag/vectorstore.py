from langchain_chroma import Chroma
from langchain_openai import OpenAIEmbeddings

from app.config import settings

_vectorstore: Chroma | None = None


def get_embeddings() -> OpenAIEmbeddings:
    return OpenAIEmbeddings(
        model=settings.embedding_model,
        openai_api_key=settings.openai_api_key,
    )


def get_vectorstore() -> Chroma:
    global _vectorstore
    if _vectorstore is None:
        _vectorstore = Chroma(
            collection_name="docmind",
            embedding_function=get_embeddings(),
            persist_directory=settings.chroma_persist_dir,
        )
    return _vectorstore


def add_documents(chunks: list) -> None:
    store = get_vectorstore()
    store.add_documents(chunks)


def delete_by_doc_id(doc_id: str) -> None:
    store = get_vectorstore()
    store._collection.delete(where={"doc_id": doc_id})


def get_document_stats() -> dict:
    """Aggregate per-document metadata from the vector store."""
    store = get_vectorstore()
    collection = store._collection
    result = collection.get(include=["metadatas"])

    docs: dict[str, dict] = {}
    for meta in result["metadatas"]:
        did = meta["doc_id"]
        if did not in docs:
            docs[did] = {
                "doc_id": did,
                "filename": meta["filename"],
                "source_type": meta["source_type"],
                "chunk_count": 0,
                "uploaded_at": meta.get("uploaded_at", ""),
            }
        docs[did]["chunk_count"] += 1

    return docs
