# Quickstart: Chatbot UI

## Development Setup

0. **Environment Configuration**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your settings:
   ```dotenv
   OPENAI_API_KEY=sk-...
   WATCH_DIRS=./docs
   LLM_MODEL=gpt-4o-mini
   EMBEDDING_MODEL=text-embedding-3-small
   ```

1. **Backend (FastAPI)**
   ```bash
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   # Run the server on port 8000
   uvicorn server:app --reload
   ```

2. **Frontend (React + Vite)**
   ```bash
   cd ui
   npm install
   # Run the dev server on port 5173
   npm run dev
   ```

## Production Build

1. Build the frontend:
   ```bash
   cd ui
   npm run build
   ```
   *This outputs static assets to `ui/dist/`.*

2. Serve via FastAPI:
   Configure `server.py` to mount the `ui/dist/` folder at `/` and serve `index.html` for unmatched routes. Run with:
   ```bash
   fastapi run server.py
   ```
