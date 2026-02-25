# Feature Specification: Modern Document-Intelligence Chatbot UI

**Feature Branch**: `001-chatbot-ui`
**Created**: 2026-02-24
**Status**: Draft

A sleek, modern chat interface that lets corporate knowledge workers ask natural-language questions about their company documents and instantly see answers with traceable sources.

---

## User Scenarios & Testing

### User Story 1 – Ask a question and get an answer with sources (Priority: P1)

A company employee opens the app in their browser and sees a clean, prominent chat interface. They type a natural-language question — such as *"What was the invoice amount for the server purchased in 2021?"* — and press Enter. Within a few seconds they receive a clear written answer. Below the answer, clickable source chips appear showing which documents the answer was drawn from (e.g. `invoices/2021-server-purchase.pdf`). The user can verify the answer by knowing exactly where it came from.

**Why this priority**: This is the core value proposition of the entire product. Without it, nothing else matters.

**Independent Test**: A tester can open the app, type a question about an already-indexed document, and verify: (a) an answer appears, (b) at least one source document is listed, (c) the source file path is recognisably related to the answer content.

**Acceptance Scenarios**:

1. **Given** the index contains at least one document, **When** the user types a question and submits, **Then** a non-empty answer is displayed within a reasonable wait time.
2. **Given** an answer has been generated, **When** the answer is displayed, **Then** one or more source document paths are shown alongside it.
3. **Given** no documents are indexed, **When** the user asks a question, **Then** the UI shows a friendly message explaining there is nothing indexed yet, rather than an error or empty response.

---

### User Story 2 – Browse and understand what has been indexed (Priority: P2)

The user wants to know which documents the system has access to before asking questions. They navigate to a document list view (accessible without leaving the main chat area) and see a list of all indexed files, their file type icon, and when they were last indexed. This builds trust and helps the user formulate better questions.

**Why this priority**: Source attribution is only meaningful if the user can verify which files exist in the index. Without this, users cannot trust the sources shown in answers.

**Independent Test**: A tester can view the document list, confirm it matches the files in the configured watch directories, and verify each entry shows at minimum: filename, file path, and last indexed date.

**Acceptance Scenarios**:

1. **Given** files have been indexed, **When** the user opens the document panel, **Then** each indexed file is listed with its name, path, and last indexed timestamp.
2. **Given** the document list is open, **When** the index is empty, **Then** a clear message is shown prompting the user to configure a watch directory and trigger a scan.

---

### User Story 3 – Trigger a re-scan of documents (Priority: P2)

The user has added a new PDF to one of the configured watch directories. They want the system to pick it up without restarting anything. They click a clearly labelled "Re-scan Documents" button. The UI shows an in-progress state, and once complete, the document list is refreshed to include the new file.

**Why this priority**: Without a re-scan trigger, the index goes stale. This is the main operational action a user performs after the initial setup.

**Independent Test**: A tester places a new file in a watch directory, clicks "Re-scan", waits for completion, then confirms the new file appears in the document list and can be queried.

**Acceptance Scenarios**:

1. **Given** a new file exists in a watch directory, **When** the user triggers a re-scan, **Then** the file appears in the document list after the scan completes.
2. **Given** a re-scan is in progress, **When** the user views the UI, **Then** a visible loading/progress indicator is shown and the button is disabled to prevent double-clicks.
3. **Given** a file fails to parse during re-scan, **When** the scan completes, **Then** the user is informed which files could not be indexed and why (e.g. unsupported type, read error).

---

### User Story 4 – Choose how the search is performed (Priority: P3)

A power user wants more control over how LightRAG searches. They see a query mode selector (e.g. a dropdown or segmented control) that lets them choose between: Naive, Local, Global, Hybrid, Mix. They switch from the default "Hybrid" to "Mix" and re-submit their question. The answer reflects the different retrieval strategy.

**Why this priority**: Most users will never change this. But it is a low-effort feature that makes the tool significantly more useful for advanced users and during initial setup/testing.

**Independent Test**: A tester can switch the mode, submit the same question, and verify the UI sends the selected mode to the backend (verifiable via network request or differing answers).

**Acceptance Scenarios**:

1. **Given** the chat interface is open, **When** the user selects a different query mode, **Then** the next query is submitted with the newly selected mode.
2. **Given** no mode is explicitly selected, **When** the user submits a query, **Then** the default mode "hybrid" is used.

---

### Edge Cases

- What happens when the backend is unreachable? → The UI shows a friendly connection-error message; it does not crash or show a raw error.
- What happens when the answer contains markdown formatting (lists, bold, code blocks)? → The UI renders it as formatted text, not raw markdown syntax.
- What happens when a question is submitted while a previous answer is still loading? → The submit button is disabled and re-submission is blocked until the current request resolves.
- What happens when the source list is very long (>10 sources)? → Sources are shown in a collapsible section, showing the first 3 by default with a "Show all" toggle.
- What happens when the conversation exceeds 50 turns? → The message thread is scrollable; oldest messages remain accessible. Performance does not visibly degrade.
- What happens when a file path is very long? → The path is truncated with an ellipsis and the full path is visible on hover.

---

## Requirements

### Functional Requirements

- **FR-001**: The system MUST present a single-page web interface accessible via a standard browser without installation.
- **FR-002**: The interface MUST include a primary chat area with a text input field and submit control as the dominant visual element on the main view.
- **FR-003**: The interface MUST display each conversation turn (user question + assistant answer) in a chronological message thread.
- **FR-004**: Each assistant answer MUST be accompanied by a list of source document paths that contributed to that answer.
- **FR-005**: Source paths MUST be rendered as visually distinct, readable elements (e.g. chips or inline badges), not raw text strings.
- **FR-006**: The interface MUST include a panel or section that lists all currently indexed documents, each showing: filename, full path, and last indexed date.
- **FR-007**: The interface MUST include a "Re-scan Documents" action that triggers a backend re-index of all configured watch directories.
- **FR-008**: The interface MUST show a visible loading state during query processing and during document re-scanning.
- **FR-009**: The interface MUST include a query mode selector with options: Naive, Local, Global, Hybrid, Mix; with Hybrid as the default.
- **FR-010**: The interface MUST display user-friendly error messages when the backend cannot be reached or returns an error, never exposing raw stack traces.
- **FR-011**: The assistant's response text MUST be rendered with basic markdown support (bold, italic, lists, code).
- **FR-012**: The interface MUST be responsive and usable on desktop screen sizes (≥ 1024px wide). Mobile is out of scope for PoC.

### Key Entities

- **Conversation Turn**: A single exchange consisting of a user query and the assistant's response with its sources.
- **Source Document**: A file that the RAG engine referenced when generating an answer; identified by its file path and optionally its file type.
- **Indexed Document**: A file that has been successfully processed and stored in the RAG index; has a path and an indexed timestamp.
- **Query Mode**: An enumeration of retrieval strategies offered by LightRAG (naive, local, global, hybrid, mix). Each mode represents a different trade-off between answer precision and breadth of context. The specific meanings are documented in the LightRAG project.

---

## Success Criteria

### Measurable Outcomes

- **SC-001**: A user can submit a natural-language question and receive a relevant answer with at least one source document within 10 seconds under normal conditions (excluding LLM processing time beyond the system's control).
- **SC-002**: 100% of answers displayed in the UI include a source list (even if empty, the section is always rendered and labelled to communicate when no sources were returned).
- **SC-003**: A first-time user can locate the Re-scan button and trigger a document re-index without consulting any documentation.
- **SC-004**: A first-time user can understand what documents are indexed without consulting any documentation (document list is discoverable within 30 seconds of opening the app).
- **SC-005**: The UI accurately communicates backend failures — no blank or frozen screen when the server is unavailable; an explicit error message appears.
- **SC-006**: The chat interface is visually distinct, polished, and immediately communicates its purpose to a professional office knowledge worker on first impression.

---

## Assumptions

- The backend API is defined in the project constitution and will be implemented separately. The UI communicates with it via the contract defined there (`/api/query`, `/api/rescan`, `/api/documents`).
- Authentication and multi-user support are explicitly out of scope for PoC; the app is single-user and runs locally.
- The LightRAG engine may not always return source paths (depends on query mode and LLM output). The UI must handle the empty-source case gracefully without treating it as an error.
- Desktop-first design; minimum supported viewport is 1024px wide. No mobile responsiveness required for PoC.
- The visual style should be dark-themed, modern, and professional — appropriate for an internal corporate tool that a knowledge worker uses daily.
- Conversation history is ephemeral and exists only in the browser session. Refreshing the page clears all prior messages. Persistent chat history is out of scope for PoC.
