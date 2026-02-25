# Implementation Plan: Chatbot UI

**Branch**: `001-chatbot-ui` | **Date**: 2026-02-24 | **Spec**: [spec.md](./spec.md)

## Summary

Build a sleek, modern React-based Single Page Application (SPA) utilizing Vite, TailwindCSS, and shadcn/ui to serve as the chat interface for the LightRAG document intelligence engine. The frontend will communicate with a lightweight FastAPI Python backend that wraps the `lightrag` library and manages document ingestion and queries.

## Technical Context

**Language/Version**: TypeScript 5+ (Frontend), Python 3.11+ (Backend)
**Primary Dependencies**: React 18, Vite, TailwindCSS, shadcn/ui, `lucide-react` (Frontend) | FastAPI, Uvicorn, `lightrag` (Backend)
**Storage**: LightRAG defaults (JsonKVStorage, NanoVectorDB)
**Testing**: Vitest/React Testing Library (Frontend) | Pytest (Backend)
**Target Platform**: Modern Desktop Web Browsers
**Project Type**: Local Web Application (PoC)
**Performance Goals**: UI remains responsive during LLM generation. Queries return in < 10 seconds (LLM dependent).
**Constraints**: Single user, local deployment, ephemeral chat history.
**Scale/Scope**: PoC scope covering 4 core user stories.

## Constitution Alignment

The project constitution was amended to permit a React + Vite frontend build step while keeping the FastAPI backend. All other constraints (single `server.py`, LightRAG defaults, `.env` configuration) are preserved.

## Project Structure

### Documentation (this feature)

```text
specs/001-chatbot-ui/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Documented tech-stack decision
├── data-model.md        # Entities definition
├── quickstart.md        # Run book
└── contracts/
    └── api.md           # API Contract
```

### Source Code (repository root)

```text
light-ragify/
├── .env                  # Environment config
├── requirements.txt      # Python dependencies
├── server.py             # FastAPI backend implementation
├── ui/                   # React frontend application
│   ├── package.json      
│   ├── vite.config.ts    
│   ├── tailwind.config.js
│   ├── components.json   # shadcn/ui configuration
│   └── src/              
│       ├── components/   # UI Components (ChatPanel, DocumentList, UI elements)
│       ├── lib/          # Utils and API client
│       └── App.tsx       # Main application layout
├── tests/
│   ├── backend/
│   └── frontend/
├── lightrag_data/        # Local DB directory
└── indexed_manifest.json # File state tracking
```

**Structure Decision**: A dual root structure with a Python backend (`server.py`) at the repo root and a Node/React frontend inside the `ui/` directory.

## Implementation Phases

### Phase 1 — Backend Core (supports User Story 1)
- Set up FastAPI project with `.env` configuration (`OPENAI_API_KEY`, `WATCH_DIRS`, model names)
- Implement `GET /api/health`
- Implement document ingestion: scan watch directories, parse TXT/MD/HTML/PDF, feed to LightRAG
- Build `indexed_manifest.json` tracking (filepath + mtime)
- Implement `POST /api/query` with mode validation and source-path mapping
- Implement `GET /api/documents`

### Phase 2 — Frontend Skeleton (supports User Story 1)
- Scaffold React + Vite + TailwindCSS + shadcn/ui project in `ui/`
- Build main layout: dark theme, chat-centric single page
- Implement ChatPanel component: message input, message thread, markdown rendering
- Wire up to `POST /api/query` via API client
- Display source chips on each assistant response

### Phase 3 — Document Management (supports User Stories 2 & 3)
- Implement DocumentList panel (sidebar or toggleable panel)
- Wire up to `GET /api/documents`
- Implement `POST /api/rescan` backend endpoint (blocking, mtime-based skip)
- Add Re-scan button with loading state in UI
- Display scan results (added count, errors)

### Phase 4 — Query Mode Selector (supports User Story 4)
- Add mode selector component (dropdown or segmented control)
- Default to `hybrid`, persist selection in component state
- Pass selected mode to `POST /api/query`

### Phase 5 — Polish & Edge Cases
- Error states: backend unreachable, LLM timeout, empty index
- Long source lists: collapsible with "Show all" toggle
- Long file paths: truncation with hover tooltip
- Long conversations: scroll performance check
- Frontend production build + FastAPI static serving


