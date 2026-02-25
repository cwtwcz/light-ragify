# API Contracts: Chatbot UI

## Base URL
`/api`

## Standard Error Response

All endpoints return errors in this shape:

```json
{
  "error": true,
  "message": "Human-readable description of what went wrong.",
  "code": "ERROR_CODE"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `LLM_UNAVAILABLE` | 502 | Cannot reach the configured LLM provider |
| `INDEX_EMPTY` | 200 | No documents indexed (returned inside a successful query response, not as an HTTP error) |
| `INVALID_MODE` | 422 | Query mode is not one of the allowed values |
| `SCAN_FAILED` | 500 | Re-scan encountered a fatal error |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Endpoints

### 1. Health Check
Verify the backend is running and can reach its dependencies.

**Request:** `GET /health`

**Response:** `200 OK`
```json
{
  "status": "ok"
}
```

**Error:** If the server process is down, the request will fail at the network level (no JSON response). The frontend should interpret a connection failure as "backend unreachable".

---

### 2. Query the Index
Submit a natural language question and get an answer with sources.

**Request:** `POST /query`
```json
{
  "query": "What was the amount of the invoice for buying a new Server in 2021?",
  "mode": "hybrid"
}
```

**`mode`** must be one of: `naive`, `local`, `global`, `hybrid`, `mix`. If an invalid value is provided, the backend returns a `422` with error code `INVALID_MODE`. If omitted, defaults to `hybrid`.

**Response:** `200 OK`
```json
{
  "answer": "Based on the provided documents, the invoice amount for the new server purchased in 2021 was $15,000.",
  "sources": [
    "docs/invoices/2021-server-purchase.pdf"
  ]
}
```

> **Note on source attribution**: LightRAG does not natively return source file paths in its query responses. It operates on a knowledge graph built from text chunks. Source file paths are mapped by the backend by tracking which files contributed chunks during ingestion (via `indexed_manifest.json`). This mapping is a best-effort heuristic for the PoC — sources may not always precisely correspond to the files that contained the answer text.

**Sources field**: Always present. May be an empty array `[]` if no source mapping could be determined for the response.

---

### 3. List Indexed Documents
Fetch a list of all files currently tracked and indexed by the system.

**Request:** `GET /documents`

**Response:** `200 OK`
```json
{
  "documents": [
    {
      "filename": "2021-server-purchase.pdf",
      "filepath": "docs/invoices/2021-server-purchase.pdf",
      "file_type": "pdf",
      "indexed_at": "2026-02-24T00:30:00Z",
      "status": "indexed"
    }
  ]
}
```

`filepath` is the natural key — unique within a single-user local deployment.

---

### 4. Re-scan Documents
Trigger a manual scan of all configured watch directories. This endpoint **blocks** until the scan completes and returns a summary.

**Request:** `POST /rescan`

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Re-scan completed successfully. 1 new file indexed.",
  "added": 1,
  "failed": 0,
  "errors": []
}
```

If individual files fail to parse, the scan still completes. Failed files are reported in `errors`:

```json
{
  "success": true,
  "message": "Re-scan completed with 1 error.",
  "added": 3,
  "failed": 1,
  "errors": [
    {
      "filepath": "docs/reports/corrupted.pdf",
      "reason": "Unable to extract text: file appears to be image-only (no OCR in PoC)"
    }
  ]
}
```
