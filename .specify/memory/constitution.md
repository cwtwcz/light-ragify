# light-ragify Constitution

## Project Goal

A local PoC application that wraps the [LightRAG](https://github.com/HKUDS/LightRAG) framework to provide:
1. **Document ingestion** from local directories (watch or manual scan).
2. **A simple web UI** to chat with the indexed documents and see which source documents backed each answer.

The guiding philosophy is **KISS — Keep It Simple, Stupid**. Every decision must justify its complexity. If in doubt, do less.

---

## I. Core Principles

### I. KISS — Keep It Simple, Stupid (NON-NEGOTIABLE)
- Start with the simplest thing that works. Add complexity only when the simpler version provably falls short.
- No premature abstraction, no future-proofing until the future arrives.
- Prefer flat file structures, stdlib where possible, and obvious naming.

### II. LightRAG as the Core Engine
- `lightrag` (PyPI package) is the single RAG engine. Do not wrap it with another abstraction layer.
- Use `lightrag`'s built-in storage defaults (`JsonKVStorage`, `NanoVectorDB`, local graph) for the PoC — no external databases required.
- LLM + Embedding are injected via environment variables (OpenAI-compatible APIs).

### III. One Backend, One Frontend
- **Backend**: Python powered by **FastAPI** with a minimal set of endpoints.
- **Frontend**: A sleek, modern **React Single Page App** built with **Vite**, styled with **TailwindCSS**, utilizing **shadcn/ui** or **Magic UI** components.
- Both live in the same repo. A Node/npm build step is permitted for the frontend. The resulting static assets can be served by FastAPI or run separately during development.

### IV. Explicit over Magic
- No auto-discovery of plugins or dynamic imports.
- Configuration lives in a single `.env` file. No config class hierarchies.
- File parsing is done by an explicit, readable `if/elif` chain per file extension.

### V. Source Attribution is a First-Class Feature
- Every chat response **must** include the list of source file paths that LightRAG used.
- If sources cannot be determined, indicate that clearly in the UI.

---

## II. PoC Scope (Phase 1)

### Supported File Types (Phase 1)
| Extension | Parser |
|-----------|--------|
| `.txt`    | `pathlib.Path.read_text()` |
| `.md`     | `pathlib.Path.read_text()` |
| `.html`   | `BeautifulSoup` (text extraction only) |
| `.pdf`    | `pypdf` (text layer; no OCR) |

No other file types are supported in Phase 1. The code must **reject unsupported files gracefully** with a clear log message.

### Directory Watching
- The user configures one or more **watch directories** in `.env` (`WATCH_DIRS=./docs,./notes`).
- On startup, the backend performs a **full scan** of each directory and indexes any new or modified files (compared to a simple JSON manifest of already-indexed file paths + mtime).
- For Phase 1, re-indexing is triggered manually via a UI button ("Re-scan"). No filesystem watcher daemon.

### Web UI Features (Phase 1)
- **Chat panel**: Text input → send query → display answer with sources list.
- **Document list panel**: Shows all indexed files (path, last indexed time).
- **Re-scan button**: Triggers backend to re-scan all watch directories.
- No authentication, no multi-user support.

### Query Mode
- Default LightRAG query mode: **`hybrid`** (covers both local entity lookup and global context).
- Exposed as a dropdown in the UI for the user to switch between `naive`, `local`, `global`, `hybrid`, `mix`.

---

## III. Future Phases (Out of Scope for PoC)

The following features are explicitly **not** part of Phase 1. They are noted here so the architecture does not accidentally block them:

- **Phase 2 — Richer file types**: `.docx` (python-docx), `.xlsx` (openpyxl), images (vision LLM or OCR), audio (Whisper transcription).
- **Phase 3 — Cloud drives**: OneDrive, Google Drive, Dropbox adapters that sync a remote directory to a local cache folder before ingestion. Each adapter is an isolated module.
- **Phase 4 — Production hardening**: Authentication, multi-user isolation, PostgreSQL/Neo4j storage backends, deployment containers.

---

## IV. Technology Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| RAG Engine | `lightrag` (PyPI) | The prescribed framework |
| LLM / Embeddings | OpenAI API (or compatible) via env vars | Simplest to configure |
| Backend | FastAPI + Uvicorn | Lightweight, async, minimal boilerplate |
| Frontend | React + Vite + TailwindCSS + shadcn/ui | Modern, sleek, component-driven UI with high visual polish |
| PDF parsing | `pypdf` | Pure Python, no system deps |
| HTML parsing | `beautifulsoup4` + `lxml` | Reliable text extraction |
| Config | `python-dotenv` + `.env` file | Industry standard, no complexity |
| Persistence | LightRAG default (local JSON + NanoVectorDB) | Zero infra for PoC |

---

## V. Project Structure

```
light-ragify/
├── .env                  # WATCH_DIRS, OPENAI_API_KEY, MODEL names
├── requirements.txt
├── server.py             # FastAPI app — backend logic
├── ui/                   # React frontend
│   ├── package.json      # Frontend dependencies
│   ├── vite.config.ts
│   └── src/              # React components and Tailwind setup
├── lightrag_data/        # LightRAG working dir (gitignored)
└── indexed_manifest.json # Tracks indexed files + mtime (gitignored)
```

---

## VI. API Contract (Phase 1)

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/query` | `{ "query": "...", "mode": "hybrid" }` → `{ "answer": "...", "sources": ["path1", ...] }` |
| `POST` | `/api/rescan` | Trigger a re-scan of all watch directories |
| `GET`  | `/api/documents` | List all indexed documents with metadata |
| `GET`  | `/` | Serve `static/index.html` |

---

## VII. Governance

- This constitution supersedes all other design decisions during the PoC phase.
- Any deviation from KISS must be explicitly justified in a PR/commit message.
- Complexity introduced without justification must be reverted.
- Phase 2+ features must **not** leak into Phase 1 code (no `# TODO future` stubs that add abstraction).

**Version**: 1.0.0 | **Ratified**: 2026-02-24 | **Last Amended**: 2026-02-24
