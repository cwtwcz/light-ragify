# Research & Decisions: Chatbot UI

## Decision 1: Tech Stack
**Decision**: React + Vite + TailwindCSS + shadcn/ui for frontend, FastAPI for backend.
**Rationale**: The user wants a sleek, modern UI but we must preserve the KISS principle. We amended the constitution to allow a Vite build step because React+shadcn/ui provides the best out-of-the-box aesthetics and handles chat state efficiently. FastAPI is kept for the backend to directly wrap the Python `lightrag` library without needing an intermediary service, catering to the user's preference to avoid Next.js and avoiding a complex two-language backend architecture.
**Alternatives considered**: Vanilla JS + Tailwind CDN (rejected: too hard to manage chat state), NestJS backend (rejected: requires a Python microservice to run LightRAG).

## Decision 2: Source Attribution Strategy
**Decision**: Custom file-path mapping via `indexed_manifest.json`, not native LightRAG citation.
**Rationale**: LightRAG operates on a knowledge graph built from text chunks — it does not natively return the source file paths that a user would recognise. Its citation feature (added March 2025) returns chunk-level references, not file-level ones. For the PoC, the backend will maintain a manifest that records which files were ingested and map those paths into query responses on a best-effort basis. This is a pragmatic heuristic: if a file was indexed and the answer appears related, the file is listed as a source.
**Trade-offs**: Source attribution accuracy is limited. A more precise approach (tracking which chunks came from which files and matching citations to chunks) would require custom ingestion metadata — deferred to a future phase.

## Decision 3: Re-scan Strategy
**Decision**: Full directory scan on button press, mtime-based skip for unchanged files.
**Rationale**: The constitution specifies that re-indexing is triggered manually via a UI button and uses a JSON manifest (`indexed_manifest.json`) to compare file paths and modification times. Files whose mtime has not changed since last scan are skipped. New files are ingested, modified files are re-ingested, and deleted files are noted but not actively removed from the LightRAG index (deferred to a future phase). The `/api/rescan` endpoint blocks until complete — the PoC's file volumes (local directories of TXT/MD/PDF/HTML) are small enough that this completes in seconds.
**Alternatives considered**: Filesystem watcher daemon (rejected: over-engineering for PoC), async job queue (rejected: adds complexity with no benefit at PoC scale).
