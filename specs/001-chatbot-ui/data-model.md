# Data Model: Chatbot UI

## Entities

### Document
Represents a file tracked by the system. Identified by its `filepath` (natural key — unique in a single-user local deployment).

- `filename` (string): Name of the file (e.g. `"2021-server-purchase.pdf"`).
- `filepath` (string): Path to the file, relative to the project root.
- `file_type` (string): File extension without the dot (e.g. `"pdf"`, `"md"`, `"txt"`, `"html"`). Used for display icons in the UI.
- `indexed_at` (datetime): When the file was last processed by LightRAG.
- `status` (enum): `indexed`, `failed`.

### QueryRequest
Represents a user's question sent to the backend.
- `query` (string): The natural language question.
- `mode` (string): The LightRAG query mode (`naive`, `local`, `global`, `hybrid`, `mix`). Default: `hybrid`.

### QueryResponse
Represents the assistant's answer and sources.
- `answer` (string): The generated markdown text answer.
- `sources` (list[string]): Array of file paths used to generate the answer. May be empty if no source mapping could be determined.
