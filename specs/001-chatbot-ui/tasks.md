# Tasks: Chatbot UI

**Input**: Design documents from `specs/001-chatbot-ui/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/api.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Exact file paths are included in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure: `server.py` at root and `ui/` directory per plan.md
- [x] T002 Initialize Python backend with `requirements.txt` and `.env` template
- [x] T003 Initialize React + Vite + Tailwind frontend in `ui/` directory
- [x] T004 [P] Configure shadcn/ui in `ui/components.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T005 Setup basic FastAPI application structure in `server.py`
- [x] T006 [P] Implement health check endpoint `GET /api/health` in `server.py`
- [x] T007 [P] Create base API client in `ui/src/lib/api-client.ts`
- [x] T008 [P] Define TypeScript types for API entities in `ui/src/lib/types.ts`
- [x] T009 [P] Configure Vitest for frontend and Pytest for backend

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Ask a question and get answer with sources (Priority: P1) 🎯 MVP

**Goal**: Enable users to query the document index and see answers with source attribution.

**Independent Test**: Submit a query about an indexed document and verify the answer and source chips appear in the UI.

### Tests for User Story 1

- [x] T010 [P] [US1] Create backend integration test for `POST /api/query` in `tests/backend/test_query.py`
- [x] T011 [P] [US1] Create frontend component test for `ChatPanel` in `ui/src/components/ChatPanel.test.tsx`

### Implementation for User Story 1

- [x] T012 [US1] Implement LightRAG initialization and document ingestion logic in `server.py`
- [x] T013 [US1] Implement `indexed_manifest.json` tracking for source mapping in `server.py`
- [x] T014 [US1] Implement `POST /api/query` endpoint in `server.py`
- [x] T015 [US1] Build `ChatPanel` component with message thread in `ui/src/components/ChatPanel.tsx`
- [x] T016 [US1] Create `SourceChip` component for source attribution in `ui/src/components/SourceChip.tsx`
- [x] T017 [US1] Integrate `ChatPanel` with `/api/query` in `ui/src/App.tsx`

**Checkpoint**: MVP Ready - User can ask questions and see sources.

---

## Phase 4: User Story 2 - Browse indexed documents (Priority: P2)

**Goal**: Allow users to see a list of all documents currently in the index.

**Independent Test**: Open the document list panel and verify it matches the files in the index.

### Tests for User Story 2

- [x] T018 [P] [US2] Create backend integration test for `GET /api/documents` in `tests/backend/test_documents.py`
- [x] T019 [P] [US2] Create frontend component test for `DocumentList` in `ui/src/components/DocumentList.test.tsx`

### Implementation for User Story 2

- [x] T020 [US2] Implement `GET /api/documents` endpoint in `server.py`
- [x] T021 [US2] Create `DocumentList` component with file metadata in `ui/src/components/DocumentList.tsx`
- [x] T022 [US2] Add `DocumentList` panel/sidebar to main layout in `ui/src/App.tsx`

**Checkpoint**: User Story 2 complete - Document browsing functional.

---

## Phase 5: User Story 3 - Trigger a re-scan (Priority: P2)

**Goal**: Enable users to manually refresh the index when new files are added.

**Independent Test**: Add a file to a watch directory, click "Re-scan", and verify the new file appears in the document list.

### Tests for User Story 3

- [x] T023 [P] [US3] Create backend integration test for `POST /api/rescan` in `tests/backend/test_rescan.py`

### Implementation for User Story 3

- [x] T024 [US3] Implement `POST /api/rescan` endpoint (blocking) in `server.py`
- [x] T025 [US3] Add "Re-scan" button with loading state to `DocumentList` in `ui/src/components/DocumentList.tsx`
- [x] T026 [US3] Handle scan results (added/failed counts) in UI feedback

**Checkpoint**: User Story 3 complete - Index management functional.

---

## Phase 6: User Story 4 - Choose query mode (Priority: P3)

**Goal**: Provide control over the LightRAG retrieval strategy.

**Independent Test**: Change the mode selector and verify the backend receives the correct mode in the request payload.

### Implementation for User Story 4

- [x] T027 [US4] Create `QueryModeSelector` component in `ui/src/components/QueryModeSelector.tsx`
- [x] T028 [US4] Update `POST /api/query` in `server.py` to handle `mode` parameter
- [x] T029 [US4] Integrate mode selection into query state in `ui/src/App.tsx`

**Checkpoint**: All user stories functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and production readiness.

- [x] T030 [P] Implement Markdown rendering for assistant answers in `ui/src/components/ChatMessage.tsx`
- [x] T031 [P] Implement global error boundary and connection-error UI in `ui/src/App.tsx`
- [x] T032 [P] Implement collapsible source list for >10 sources in `ui/src/components/ChatPanel.tsx`
- [x] T033 Implement long-path truncation with hover tooltips in UI components
- [x] T034 [P] Configure FastAPI to serve static frontend build from `ui/dist`
- [x] T035 Final validation against `quickstart.md` scenarios

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Phase 1 completion. BLOCKS all user stories.
- **User Stories (Phase 3+)**: All depend on Phase 2 completion.
  - US1 (P1) is the priority.
  - US2 and US3 are closely related (browsing and updating the same list).
- **Polish (Phase 7)**: Depends on core functionality from US1-US4.

### Parallel Opportunities

- **T006, T007, T008, T009** can run in parallel.
- Once Phase 2 is done, **US1, US2, US3, US4** can technically be worked on in parallel, though US1 is the highest priority.
- All tasks marked **[P]** can run concurrently with others in their phase if they don't share the same file.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: Verify end-to-end query flow.

### Incremental Delivery

1. Foundation -> Stable base.
2. US1 -> Core value (Ask/Answer).
3. US2 + US3 -> Document visibility and refresh.
4. US4 -> Power user features.
5. Polish -> Error handling and UX refinements.
