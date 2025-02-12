import os
import shutil

from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import settings
from app.models.schemas import DocumentInfo
from app.rag.ingestion import process_document
from app.rag.vectorstore import add_documents, delete_by_doc_id, get_document_stats

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".txt", ".md"}


@router.post("/upload", response_model=DocumentInfo)
async def upload_document(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    filepath = os.path.join(settings.upload_dir, file.filename)
    with open(filepath, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        chunks, doc_id = process_document(filepath, file.filename)
        add_documents(chunks)
    except Exception as e:
        os.remove(filepath)
        raise HTTPException(status_code=500, detail=f"Failed to process document: {e}")

    return DocumentInfo(
        doc_id=doc_id,
        filename=file.filename,
        source_type=ext.lstrip("."),
        chunk_count=len(chunks),
        uploaded_at=chunks[0].metadata["uploaded_at"],
    )


@router.get("/", response_model=list[DocumentInfo])
async def list_documents():
    stats = get_document_stats()
    return [DocumentInfo(**info) for info in stats.values()]


@router.delete("/{doc_id}")
async def delete_document(doc_id: str):
    delete_by_doc_id(doc_id)
    return {"status": "deleted", "doc_id": doc_id}
