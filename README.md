# DocMind

RAG-powered document Q&A with source attribution, streaming responses, and conversation memory.

Upload PDFs, text files, or markdown documents and ask questions about their content. DocMind uses retrieval-augmented generation to find relevant passages and synthesize accurate answers with full source citations.

## Architecture

```
┌──────────────┐     ┌──────────────────────────────────────────────┐
│   React UI   │────▶│  FastAPI Backend                              │
│  (Vite + TW) │◀────│                                              │
└──────────────┘ SSE │  ┌─────────┐  ┌──────────┐  ┌────────────┐  │
                      │  │ Ingest  │─▶│ ChromaDB │◀─│ Retriever  │  │
                      │  │ Pipeline│  │ (Vectors)│  │ (MMR+Score)│  │
                      │  └─────────┘  └──────────┘  └─────┬──────┘  │
                      │                                     │        │
                      │  ┌──────────────────────────────────▼──────┐ │
                      │  │  RAG Chain (LangChain)                  │ │
                      │  │  Context assembly → LLM → Stream tokens │ │
                      │  └─────────────────────────────────────────┘ │
                      └──────────────────────────────────────────────┘
```

## Features

- **Multi-format ingestion** — PDF, TXT, and Markdown with recursive text splitting
- **Hybrid retrieval** — Similarity search with relevance scoring and MMR-style deduplication
- **Source attribution** — Every answer includes cited source chunks with relevance scores
- **Streaming responses** — Server-sent events for real-time token streaming
- **Conversation memory** — Multi-turn Q&A with windowed conversation history
- **Document management** — Upload, list, and delete documents via REST API

## Tech Stack

| Layer | Stack |
|-------|-------|
| Backend | Python, FastAPI, LangChain, ChromaDB, OpenAI API |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4 |
| AI/ML | text-embedding-3-small, GPT-4o-mini, LangChain LCEL |
| Vector DB | ChromaDB with persistent local storage |

## Quick Start

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Add your OpenAI API key to .env

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## How It Works

### Document Ingestion

Documents are loaded and split into chunks using `RecursiveCharacterTextSplitter` with configurable chunk size (default 1000 chars) and overlap (200 chars). Each chunk is embedded via OpenAI's `text-embedding-3-small` and stored in ChromaDB with full metadata (source file, chunk index, timestamps) for attribution.

### Retrieval

Queries are embedded and matched against stored chunks via cosine similarity. Results go through MMR-style deduplication to ensure diverse, relevant context. Top-k chunks (default 5) are assembled into a structured context block with source annotations.

### Generation

The context block and conversation history are passed to GPT-4o-mini through a prompt engineered for grounded, citation-aware responses. Responses stream token-by-token over SSE to the frontend.

### Source Attribution

Each response includes the source chunks used for generation, with filenames, chunk positions, and relevance scores — making every answer verifiable.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/documents/upload` | Upload and index a document |
| `GET` | `/api/documents/` | List all indexed documents |
| `DELETE` | `/api/documents/{doc_id}` | Remove a document from the index |
| `POST` | `/api/chat/query` | One-shot Q&A (non-streaming) |
| `POST` | `/api/chat/stream` | Streaming Q&A via SSE |
| `GET` | `/health` | Health check |

## Project Structure

```
docmind/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, CORS, lifespan
│   │   ├── config.py            # Pydantic settings from .env
│   │   ├── models/schemas.py    # Request/response models
│   │   ├── rag/
│   │   │   ├── ingestion.py     # Document loading + chunking
│   │   │   ├── vectorstore.py   # ChromaDB wrapper
│   │   │   ├── retriever.py     # Similarity search + MMR
│   │   │   └── chain.py         # RAG chain with streaming
│   │   └── routes/
│   │       ├── documents.py     # Upload, list, delete
│   │       └── chat.py          # Query + stream endpoints
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Main app with state management
│   │   ├── api.ts               # API client with SSE streaming
│   │   ├── types.ts             # TypeScript interfaces
│   │   └── components/
│   │       ├── ChatInterface.tsx
│   │       ├── MessageBubble.tsx
│   │       └── DocumentPanel.tsx
│   ├── package.json
│   └── vite.config.ts
└── README.md
```
