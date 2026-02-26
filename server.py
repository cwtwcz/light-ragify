# server.py
import os
import logging
import json
import asyncio
from typing import List, Optional
from datetime import datetime
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv
from contextlib import asynccontextmanager

# Load .env at the very beginning
load_dotenv()

from lightrag import LightRAG, QueryParam
from lightrag.llm.openai import openai_complete_if_cache, openai_embed

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# --- Configuration ---
WORKING_DIR = os.getenv("WORKING_DIR", "./rag_storage")
INPUT_DIR = os.getenv("INPUT_DIR", "./inputs")
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

if not os.path.exists(WORKING_DIR):
    os.makedirs(WORKING_DIR, exist_ok=True)
if not os.path.exists(INPUT_DIR):
    os.makedirs(INPUT_DIR, exist_ok=True)

# LLM Wrapper to respect .env LLM_MODEL
async def custom_llm_model_func(prompt, system_prompt=None, history_messages=[], **kwargs) -> str:
    # Remove 'model' from kwargs to avoid "multiple values" error
    kwargs.pop("model", None)
    return await openai_complete_if_cache(
        model=LLM_MODEL,
        prompt=prompt,
        system_prompt=system_prompt,
        history_messages=history_messages,
        **kwargs
    )

# Lazy initialization of LightRAG bound to the current event loop
_rag = None

async def get_rag():
    global _rag
    if _rag is None:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            logger.error("OPENAI_API_KEY not found in environment")
            raise HTTPException(
                status_code=500, 
                detail="OPENAI_API_KEY is missing in .env. RAG cannot be initialized."
            )
        
        try:
            logger.info(f"Initializing LightRAG in {WORKING_DIR} with model {LLM_MODEL}")
            _rag = LightRAG(
                working_dir=WORKING_DIR,
                llm_model_func=custom_llm_model_func,
                embedding_func=openai_embed
            )
            # CRITICAL: Initialize storages inside the active event loop
            await _rag.initialize_storages()
            logger.info("LightRAG storages initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize LightRAG: {e}", exc_info=True)
            raise HTTPException(status_code=500, detail=f"LightRAG init error: {str(e)}")
    return _rag


# --- Source Tracking ---
MANIFEST_PATH = os.path.join(WORKING_DIR, "indexed_manifest.json")

def load_manifest():
    if os.path.exists(MANIFEST_PATH):
        try:
            with open(MANIFEST_PATH, "r") as f:
                return json.load(f)
        except Exception:
            return {}
    return {}

def save_manifest(manifest):
    with open(MANIFEST_PATH, "w") as f:
        json.dump(manifest, f, indent=2)

# --- Ingestion Logic ---
def read_file_content(full_path, rel_path):
    content = f"--- SOURCE DOCUMENT: {rel_path} ---\n\n"
    if rel_path.lower().endswith(".pdf"):
        from pypdf import PdfReader
        reader = PdfReader(full_path)
        for page in reader.pages:
            content += (page.extract_text() or "") + "\n"
    else:
        with open(full_path, "r", encoding="utf-8", errors="ignore") as f:
            content += f.read()
    return content

async def ingest_files():
    manifest = load_manifest()
    supported_exts = (".txt", ".md", ".html", ".pdf")
    
    new_files = []
    for root, _, files in os.walk(INPUT_DIR):
        for file in files:
            if file.lower().endswith(supported_exts):
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, INPUT_DIR)
                
                mtime = os.path.getmtime(full_path)
                last_modified = datetime.fromtimestamp(mtime).isoformat()
                
                if rel_path not in manifest or manifest[rel_path]["last_modified"] != last_modified or manifest[rel_path].get("status") == "failed":
                    new_files.append((full_path, rel_path, last_modified))

    if not new_files:
        return {"added": 0, "failed": 0, "errors": []}

    added = 0
    failed = 0
    errors = []

    try:
        rag = await get_rag()
        for full_path, rel_path, last_modified in new_files:
            try:
                logger.info(f"Indexing {rel_path}...")
                content = await asyncio.to_thread(read_file_content, full_path, rel_path)
                
                if content.strip() and content.strip() != f"--- SOURCE DOCUMENT: {rel_path} ---":
                    await rag.ainsert(content)
                    manifest[rel_path] = {
                        "status": "indexed",
                        "last_modified": last_modified,
                        "indexed_at": datetime.now().isoformat()
                    }
                    added += 1
                else:
                    logger.warning(f"Skipping empty file {rel_path}")
            except Exception as e:
                logger.error(f"Failed to index {rel_path}: {e}")
                manifest[rel_path] = {
                    "status": "failed",
                    "last_modified": last_modified,
                    "error": str(e)
                }
                failed += 1
                errors.append({"filepath": rel_path, "reason": str(e)})
    except Exception as e:
        logger.error(f"Cannot ingest files: {e}")
        if isinstance(e, HTTPException):
            raise e
        raise HTTPException(status_code=500, detail=str(e))
    
    save_manifest(manifest)
    return {"added": added, "failed": failed, "errors": errors}

# --- FastAPI Lifespan (Startup/Shutdown) ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize RAG and run initial scan within FastAPI's event loop
    if os.getenv("OPENAI_API_KEY"):
        try:
            # Force RAG initialization
            await get_rag()
            # Run background scan
            asyncio.create_task(ingest_files())
        except Exception as e:
            logger.error(f"Startup initialization failed: {e}")
    yield
    # Shutdown logic if needed

app = FastAPI(title="light-ragify API", lifespan=lifespan)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Models ---
class QueryRequest(BaseModel):
    query: str
    mode: str = "hybrid"

class QueryResponse(BaseModel):
    answer: str
    sources: List[str]

class Document(BaseModel):
    filename: str
    filepath: str
    file_type: str
    indexed_at: str
    status: str

# --- API Endpoints ---
@app.get("/api/health")
async def health_check():
    return {"status": "ok", "rag_initialized": _rag is not None, "model": LLM_MODEL}

@app.post("/api/query", response_model=QueryResponse)
async def query_index(request: QueryRequest):
    valid_modes = ["naive", "local", "global", "hybrid", "mix"]
    if request.mode not in valid_modes:
        raise HTTPException(status_code=422, detail={
            "error": True,
            "message": f"Invalid mode. Must be one of: {', '.join(valid_modes)}",
            "code": "INVALID_MODE"
        })
    try:
        rag = await get_rag()
        response = await rag.aquery(request.query, param=QueryParam(mode=request.mode, enable_rerank=False))
        response_text = str(response)
        
        manifest = load_manifest()
        sources = []
        for path in manifest.keys():
            filename = os.path.basename(path)
            if filename in response_text or path in response_text:
                sources.append(path)
                
        return {
            "answer": response_text,
            "sources": sources 
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Query error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/documents", response_model=dict)
async def list_documents():
    manifest = load_manifest()
    docs = []
    for path, info in manifest.items():
        docs.append({
            "filename": os.path.basename(path),
            "filepath": path,
            "file_type": os.path.splitext(path)[1][1:] if "." in path else "unknown",
            "indexed_at": info.get("indexed_at", info.get("last_modified")),
            "status": info.get("status", "unknown")
        })
    return {"documents": docs}

@app.post("/api/rescan")
async def rescan():
    stats = await ingest_files()
    success = stats["failed"] == 0
    message = f"Re-scan completed with {stats['failed']} errors." if not success else f"Re-scan completed successfully. {stats['added']} new file(s) indexed."
    return {
        "success": success,
        "message": message,
        "added": stats["added"],
        "failed": stats["failed"],
        "errors": stats["errors"]
    }

# --- UI Serving ---
UI_DIST_DIR = os.path.join(os.path.dirname(__file__), "ui", "dist")

if os.path.exists(UI_DIST_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(UI_DIST_DIR, "assets")), name="assets")
    
    @app.get("/{full_path:path}")
    async def serve_ui(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404)
        
        file_path = os.path.join(UI_DIST_DIR, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(UI_DIST_DIR, "index.html"))
else:
    logger.warning("UI dist directory not found. Frontend will not be served by FastAPI.")

if __name__ == "__main__":
    import uvicorn
    # Do NOT run asyncio.run() here, let FastAPI handle the event loop via lifespan
    uvicorn.run(app, host="0.0.0.0", port=8000)
