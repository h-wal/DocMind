import os
import uuid
from datetime import datetime, timezone

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader, TextLoader

from app.config import settings

LOADERS = {
    ".pdf": PyPDFLoader,
    ".txt": TextLoader,
    ".md": TextLoader,
}


def get_loader(filepath: str):
    ext = os.path.splitext(filepath)[1].lower()
    loader_cls = LOADERS.get(ext)
    if not loader_cls:
        raise ValueError(f"Unsupported file type: {ext}")
    return loader_cls(filepath)


def process_document(filepath: str, filename: str) -> tuple[list, str]:
    """Load a document, split into chunks, and attach metadata for retrieval."""
    doc_id = str(uuid.uuid4())
    ext = os.path.splitext(filename)[1].lower()

    loader = get_loader(filepath)
    raw_docs = loader.load()

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
        length_function=len,
    )

    chunks = splitter.split_documents(raw_docs)

    for i, chunk in enumerate(chunks):
        chunk.metadata.update({
            "doc_id": doc_id,
            "filename": filename,
            "chunk_index": i,
            "total_chunks": len(chunks),
            "source_type": ext.lstrip("."),
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
        })

    return chunks, doc_id
