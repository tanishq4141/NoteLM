# NoteLm

NotebookLM-style RAG app with a Vite React frontend and an Express backend.

## Structure

- `frontend/` - React UI for upload and Q&A
- `Backend/` - Express API, ingestion, and retrieval pipeline

## Environment

Create `Backend/.env` with:

```env
GEMINI_API_KEY=your-gemini-api-key
OPENAI_API_KEY=sk-...
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=your-qdrant-api-key
COLLECTION_NAME=notebooklm-rag
PORT=3001
```

Gemini now powers embeddings with `text-embedding-004`. Recreate any existing Qdrant collection after this switch, because embedding dimensions differ from the previous OpenAI model.

## Install

```bash
cd Backend
npm install

cd ../frontend
npm install
```

## Run

```bash
cd Backend
npm run dev
```

In another terminal:

```bash
cd frontend
npm run dev
```

## API

- `GET /api/health` - health check
- `POST /api/upload` - upload and index a PDF or text file
- `POST /api/ask` - ask a grounded question against the active collection
