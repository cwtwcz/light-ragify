# light-ragify Agent Instructions

**CRITICAL RULES**:
- **KISS & Flat Structure**: The backend is strictly a single `server.py` file at the repository root. The frontend is entirely contained in `ui/`. Do NOT create deep hierarchies or abstract service layers.
- **LightRAG Core**: Use the `lightrag` library directly with its default local storage (`JsonKVStorage`, `NanoVectorDB`). Do NOT wrap it in another abstraction layer or use external databases.
- **File Parsing**: Use an explicit `if/elif` chain per file extension. No auto-discovery plugins. For Phase 1, ONLY support `.txt`, `.md`, `.html`, and `.pdf` (`pypdf`, text layer only). Reject all other formats gracefully.
- **Source Attribution**: It is a first-class feature. Every response in the UI MUST include the source file paths that LightRAG used.
- **No Future-Proofing**: Do not implement features or `# TODO` stubs for functionality beyond the current Phase 1 scope (e.g., no auth, no remote drives, no OCR).
- **Ignore backwards compatibility**: Always assume that we have no users yet, so we can rapidly iterate on the API, DB models and UI without worrying about breaking changes.