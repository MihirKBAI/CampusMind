# CampusMind — RAG-Powered College Chatbot
### Specifications & Guidelines Document

**Reference institution used for every example in this document:** Ashgrove Institute of Technology (AIT) — a fictional college with four departments (CSE, ECE, Mechanical, Civil), used purely to ground abstract requirements in concrete data. Swap in your own institution's documents; nothing here depends on AIT specifically.

---

## 0. Objective & Non-Negotiable Constraint

Build a chatbot that answers student questions **only from an uploaded knowledge base**, using a real retrieval pipeline — not a chatbot that happens to have some PDFs sitting nearby.

> **Hard rule, stated once so every later section can assume it:** every answer must be traceable to at least one retrieved chunk with a similarity score above threshold, or the app must explicitly say it doesn't know. An LLM call with no vector search step in front of it does not satisfy this spec, regardless of how good the answers look.

---

## 1. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS + shadcn/ui | Server components for fast first paint on the chat shell; shadcn gives accessible primitives without a heavy design-system dependency |
| Motion | Framer Motion, used sparingly (Section 6) | Spec explicitly calls for *minimal* motion — Framer Motion is used for the handful of allowed transitions only, not page-wide animation |
| Backend | Next.js Route Handlers (`/api/*`) | No separate server needed; keeps deploy to a single Vercel project |
| Database | Supabase Postgres + **pgvector extension** | One managed Postgres instance does relational data (users, documents, conversations) *and* vector search — no second vector DB to run/pay for |
| Auth | Supabase Auth (email/password + optional Google OAuth restricted to college email domain) | Built-in, integrates directly with Postgres Row-Level Security |
| File storage | Supabase Storage (private bucket `college-documents`) | Same project, same auth context, signed URLs for admin-only file access |
| Embeddings | `text-embedding-3-small` (1536 dimensions) — swappable via env var | Good quality/cost ratio; dimension is a config constant, not hardcoded in schema comments |
| LLM | Provider-agnostic wrapper; default GPT-4o-mini class model, configurable via `LLM_MODEL` env var | Same "don't hardcode a model string" discipline as any serious LLM app — providers/models change faster than your codebase should need to |
| Text extraction | `pdf-parse` (text PDFs), `mammoth` (docx), Tesseract.js OCR fallback (scanned PDFs — bonus feature hook, Section 12) | Covers the realistic mix of "clean PDF," "Word doc," and "scanned notice photographed and saved as PDF" |
| Chunking | Recursive character splitter (LangChain-style), ~600 tokens/chunk, 15% overlap | Detailed in Section 5 |

---

## 2. High-Level Architecture

```
┌──────────────────────────┐        ┌───────────────────────────────┐
│   Next.js Frontend        │◄──────►│  Next.js Route Handlers        │
│  Splash → Chat → Admin    │  REST  │  /api/chat  /api/documents     │
│  (App Router, RSC)        │        │  /api/auth  /api/feedback      │
└──────────────────────────┘        └───────────┬─────────────────────┘
                                                 │
                    ┌────────────────────────────┼─────────────────────────┐
                    ▼                            ▼                         ▼
         ┌────────────────────┐      ┌─────────────────────┐   ┌──────────────────────┐
         │ Supabase Postgres   │      │  Supabase Storage    │   │  LLM + Embedding API  │
         │ + pgvector          │      │  (raw PDFs/docs)     │   │  (provider-agnostic)  │
         │ profiles, documents,│      └─────────────────────┘   └──────────────────────┘
         │ document_chunks,    │
         │ conversations,      │
         │ messages, feedback  │
         └────────────────────┘
```

---

## 3. Data Model (Supabase / Postgres)

```sql
-- Enable pgvector once per project
create extension if not exists vector;

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student','admin')),
  department text,               -- e.g. 'CSE', null for admins/general students
  created_at timestamptz default now()
);

create table collections (           -- department-wise knowledge bases (Section 12)
  id uuid primary key default gen_random_uuid(),
  name text not null,               -- 'General', 'CSE Department', 'Hostel Affairs'
  description text,
  created_at timestamptz default now()
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references collections(id),
  title text not null,
  category text not null check (category in
    ('admissions','departments','courses','fees','exams','academic_calendar',
     'hostel','library','clubs','placements','scholarships','policies','events','other')),
  file_path text not null,          -- Supabase Storage path
  file_type text not null,          -- 'pdf' | 'docx' | 'txt'
  version int not null default 1,
  status text not null default 'processing' check (status in ('processing','ready','failed')),
  uploaded_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade,
  content text not null,
  embedding vector(1536) not null,
  chunk_index int not null,
  page_number int,
  token_count int,
  created_at timestamptz default now()
);

-- HNSW index for fast approximate nearest-neighbor search
create index on document_chunks using hnsw (embedding vector_cosine_ops);

create table conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id),
  title text,                       -- auto-generated from first message
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  sources jsonb,                    -- [{documentId, title, page, similarity}]
  confidence_score numeric,         -- max similarity of retrieved chunks, 0-1
  created_at timestamptz default now()
);

create table feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references messages(id) on delete cascade,
  user_id uuid references profiles(id),
  rating text not null check (rating in ('up','down')),
  comment text,
  created_at timestamptz default now()
);

create table suggested_questions (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references collections(id),
  question text not null,
  category text,
  is_active boolean default true
);
```

**ERD (simplified):**

```
profiles ──< conversations ──< messages ──< feedback
    │
    └── documents >── collections
              │
              └──< document_chunks   (embedding vector(1536))
```

### Row-Level Security (mandatory, not optional)

- `documents`, `document_chunks`: `select` allowed to any authenticated user; `insert`/`update`/`delete` restricted to `role = 'admin'`.
- `conversations`, `messages`: a user can only `select`/`insert` rows where `user_id = auth.uid()`.
- `feedback`: `insert` only by the message's owning user; no `update`/`delete` from the client.

---

## 4. RAG Pipeline (the part that actually makes this a RAG project)

```
Upload → Extract Text → Chunk → Embed → Store (pgvector)
                                                    │
User Question ── Embed ──► Similarity Search ◄──────┘
                                │
                       Top-k Relevant Chunks
                                │
                    Assemble Context + Citations
                                │
                          LLM (grounded prompt)
                                │
                    Answer + Source List + Confidence
```

### 4.1 Extraction & Chunking

- Extract raw text per page (keep page numbers — they're needed for citations).
- Split with a recursive character splitter: target **~600 tokens per chunk, 15% overlap** (≈90 tokens), splitting on paragraph → sentence → word boundaries in that priority order, never mid-sentence if avoidable.
- Attach metadata to every chunk: `document_id`, `chunk_index`, `page_number`, `token_count`.
- **Pitfall to avoid:** chunking purely by fixed character count with no overlap silently cuts sentences (and sometimes numbers, like a fee amount) in half across chunk boundaries — the retrieved chunk then reads as confidently wrong rather than obviously broken. The overlap exists specifically to prevent this.

### 4.2 Embedding & Storage

- Embed each chunk with the configured embedding model; store the vector in `document_chunks.embedding`.
- Re-embedding on document update: delete the old document's chunks, re-extract, re-chunk, re-embed — never patch embeddings in place (a partially-updated document with half-old, half-new chunk embeddings is worse than a clean failure).

### 4.3 Retrieval (Supabase RPC)

```sql
create or replace function match_document_chunks(
  query_embedding vector(1536),
  match_count int default 5,
  filter_collection_id uuid default null
)
returns table (
  id uuid, document_id uuid, content text,
  page_number int, similarity float
)
language sql stable as $$
  select dc.id, dc.document_id, dc.content, dc.page_number,
         1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  join documents d on d.id = dc.document_id
  where filter_collection_id is null or d.collection_id = filter_collection_id
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;
```

- Retrieve **top 5** chunks by default.
- **Similarity threshold: 0.75** (cosine similarity, assumed reference value — tune against real query logs once you have them). Below this, treat as "no relevant context found" rather than passing weak matches to the LLM.

### 4.4 Grounded LLM Prompt (use this verbatim as a starting point)

```
You are CampusMind, an information assistant for Ashgrove Institute of
Technology. Answer the student's question using ONLY the context provided
below. Do not use outside knowledge, even if you know the general answer.

Rules:
1. If the context fully answers the question, answer clearly and cite
   which source(s) you used.
2. If the context only partially answers it, answer what you can and
   state plainly what isn't covered.
3. If the context does not contain relevant information, respond exactly:
   "I couldn't find that in the college's uploaded documents. You may
   want to check with the relevant department office directly."
   Do not guess, and do not answer from general knowledge.
4. Never fabricate a document name, page number, deadline, fee amount,
   or policy detail that isn't present in the context.
5. Keep answers concise and student-friendly; use short paragraphs or
   bullet points for multi-part answers (e.g., a list of documents
   required for admission).

Context:
{retrieved_chunks_with_source_labels}

Student question: {user_question}
```

- **Pitfall to avoid:** "answer only from context" in the system prompt is necessary but not sufficient — a capable model will still sometimes blend in outside knowledge on topics it's confident about (e.g., generic advice about "what documents colleges usually need"). Rule 4 exists specifically to name the failure mode, not just the general instruction.

### 4.5 Answer Assembly

- Attach `sources: [{ documentId, title, page, similarity }]` to every assistant message — populated by the application from the retrieval step, never asked of the LLM as free text (same ownership-boundary discipline as any RAG app: the model writes the answer, the retrieval layer supplies the citations).
- `confidence_score` on the message = the top chunk's similarity score, shown to the user as a subtle indicator (Section 12 — bonus, but cheap to include once retrieval is built).

---

## 5. Unknown-Question Handling

Three distinct states, not one collapsed "no answer" state:

| State | Trigger | User-facing behavior |
|---|---|---|
| **No relevant documents** | Top similarity < 0.75 | Fixed refusal message (Section 4.4, Rule 3) — never an empty response, never a hallucinated guess |
| **Partially covered** | Some chunks above threshold, but they don't fully address the question | Model answers the covered part and explicitly names the gap ("I don't have information on X specifically") |
| **Ambiguous question** | Question could map to multiple departments/topics (e.g., "what's the fee?" with no department specified) | App asks one clarifying follow-up before retrieving, rather than guessing which fee schedule to search |

---

## 6. Frontend UX/UI Spec

### 6.1 Setup / Splash Screen (first launch only)

A single short flow, skippable after step 1:
1. Welcome screen — app name/logo, one-line pitch, **Continue as Student** / **Admin Login**.
2. (Student path) Optional: pick a department for personalized suggested questions — CSE/ECE/Mechanical/Civil/General. Skippable.
3. Land directly in the chat interface with department-relevant suggested-question chips pre-populated.

No forced tutorial, no multi-step onboarding carousel — the brief calls for *minimal elements*, and a college chatbot's core value (ask a question, get a sourced answer) should be reachable within two taps.

### 6.2 Design Tokens

| Token | Value | Use |
|---|---|---|
| Background | `#0F1115` (dark) / `#FAFAF9` (light) | App surface — support both via a simple toggle, default to system preference |
| Surface | `#1A1D23` / `#FFFFFF` | Cards, message bubbles |
| Primary accent | `#6D5EF5` (soft indigo) | Primary buttons, active states, user message bubble |
| Secondary accent | `#F5A623` (warm gold) | Source citation chips, "collegiate" accent without leaning corporate-blue |
| Success / confidence-high | `#3DD68C` | High-confidence indicator |
| Warning / confidence-low | `#F5A623` | Low-confidence / partial-answer indicator |
| Text primary | `#F2F2F5` / `#1A1D23` | Body text |
| Text secondary | `#8B8F9A` | Timestamps, metadata |

Typography: a geometric sans (e.g. **Sora** or **Manrope**) for headings — gives the "modern, sleek" feel without going generic-corporate; **Inter** for body/chat text (proven legibility at small sizes); a monospace face reserved only for source citation metadata (page numbers, document IDs) to visually separate "the answer" from "where it came from."

### 6.3 Motion (deliberately restrained, per spec)

Only these transitions are permitted — no page-wide animation, no decorative motion:
- Message bubble fade-up on arrival: 150ms ease-out, ~8px translate.
- Typing/"retrieving" indicator: three-dot pulse, no more than that.
- Splash → chat transition: 200ms cross-fade.
- Suggested-question chip tap: 100ms scale-down (0.97) for tactile feedback.

All motion respects `prefers-reduced-motion` — disable translate/scale, keep opacity-only fades.

### 6.4 Chat Interface

- Message list, input bar pinned to bottom, suggested-question chips shown only when the conversation is empty (Admissions, Fees, Hostel, Exam Schedule, Library Timings, Placement Stats — pulled from `suggested_questions`, filtered by the student's selected department where relevant).
- Every assistant message carries a **Sources** row underneath — small chips (`📄 Admission Brochure 2026, p.4`) that expand the cited chunk's text inline on click (source highlighting, Section 12).
- Confidence indicator: a subtle colored dot next to the sources row (green ≥0.85, amber 0.75–0.85), not a numeric score cluttering the chat — numeric detail belongs in the admin analytics view, not the student-facing one.
- 👍/👎 on every assistant message, writing to `feedback`.
- Conversation list in a collapsible sidebar (desktop) / drawer (mobile), matching the general "minimal chrome" brief.

### 6.5 Admin Document Management View

- Table: title, category, collection, version, status badge (Processing/Ready/Failed), uploaded date, actions (view, replace, delete).
- Upload: drag-and-drop zone, accepts PDF/DOCX/TXT, shows per-file processing progress (extracting → chunking → embedding → ready).
- Delete cascades to `document_chunks` (enforced by the FK `on delete cascade`) — deleting a document immediately stops it from being retrievable, no orphaned chunks.

---

## 7. API Surface

```
POST   /api/auth/signup              student/admin signup (Supabase Auth)
POST   /api/chat                     { conversationId?, message } → { answer, sources, confidence, conversationId }
GET    /api/conversations            list current user's conversations
GET    /api/conversations/:id        full message history for one conversation
POST   /api/documents                admin-only: multipart upload → triggers extraction pipeline
GET    /api/documents                list documents (filter by collection/category/status)
DELETE /api/documents/:id            admin-only: delete document + cascade chunks
POST   /api/documents/:id/reprocess  admin-only: re-extract/re-chunk/re-embed (e.g. after a fix)
POST   /api/feedback                 { messageId, rating, comment? }
GET    /api/suggested-questions      filtered by department/collection
```

`/api/chat` internally performs: embed question → `match_document_chunks` RPC → threshold check → assemble prompt → call LLM → persist message + sources → return.

---

## 8. Common Pitfalls (read this before building, not after)

1. **"It works because the demo PDF happens to match the query wording."** Test with paraphrased questions ("How much does the hostel cost?" vs. the document's actual heading "Hostel Fee Structure") — semantic search should handle this; if it doesn't, your embedding/chunking is the problem, not the LLM.
2. **Chunk-boundary amputation.** A fee table split exactly at the row containing the number a student asked about. Mitigated by overlap (Section 4.1), but always spot-check a few real documents' chunk boundaries manually.
3. **No threshold = confident nonsense.** Skipping the similarity cutoff means every question gets *an* answer, including ones with zero relevant documents — this is the single most common way a RAG demo looks impressive until someone asks something genuinely out of scope.
4. **Treating "no chunks found" and "chunks found but LLM ignored them" as the same bug.** Log the retrieved chunks separately from the final answer during development so you can tell which stage failed.
5. **Re-embedding forgotten on document update.** Editing a document's file but not re-running the pipeline leaves stale chunks answering from the old version — the UI should make "Reprocess" an explicit, visible action, not an assumed side effect of upload.
6. **Citations that don't actually match the answer.** If sources are asked of the LLM as free text instead of supplied by the retrieval layer, the model can (and will, occasionally) cite a document it wasn't actually given. Section 4.5's ownership rule exists specifically to prevent this.

---

## 9. Bonus Feature Hooks

Architecture decisions above already leave room for these — noting where each one plugs in rather than treating them as unrelated add-ons:

| Feature | Where it plugs in |
|---|---|
| Department-wise KBs | Already modeled via `collections` — just populate `suggested_questions.collection_id` and expose a collection filter in chat |
| Admin dashboard/analytics | Aggregate `messages.confidence_score`, `feedback.rating`, and query volume by category — all already captured |
| Document versioning | `documents.version` column already exists; keep old versions' chunks queryable by version if you want historical answers, or simply supersede on reprocess |
| Source highlighting | Sources chip already carries chunk text (Section 6.4) — just render the matched span with a highlight |
| Confidence score | Already computed (Section 4.5) — surfacing it is a UI decision, not a pipeline change |
| Multilingual | Translate the user question to English before embedding (if your embedding model is English-tuned), or use a multilingual embedding model directly — either way, isolate it as one pipeline step so it's swappable |
| Voice input/output | Browser `SpeechRecognition`/`SpeechSynthesis` APIs at the chat-input layer only — doesn't touch the RAG pipeline at all |
| Conversation export | Serialize `messages` (with sources) to PDF/Markdown — pure presentation layer |
| Streaming responses | Swap the LLM call for a streamed completion; sources/confidence are already known pre-stream (computed from retrieval, not generation) so they can render immediately while the answer text streams in |
| Hybrid keyword + semantic search | Add a Postgres full-text (`tsvector`) column alongside the embedding column; combine both result sets (e.g. reciprocal rank fusion) before the threshold check |
| Re-ranking | Insert a cross-encoder re-rank step between "top-k retrieval" and "assemble context" — doesn't change anything upstream or downstream |
| OCR for scanned docs | Already flagged as a Tesseract.js fallback in the extraction step (Section 1) — triggers when direct text extraction returns near-empty content |
| Role-based access | `profiles.role` already exists; extend with more granular roles (department-admin vs. super-admin) without a schema change |
| AI-generated FAQs | Batch-summarize each collection's most-asked questions (from `messages`) into `suggested_questions` periodically — an offline job, not a live pipeline step |

---

## 10. Security & Privacy

- All document/chat tables behind RLS (Section 3) — never rely on the frontend to enforce access control.
- File upload: restrict to PDF/DOCX/TXT, cap size (e.g. 20MB), validate MIME type server-side (not just file extension).
- Never log full document content or raw LLM prompts containing student PII in plaintext application logs.
- Admin routes double-checked server-side (`profiles.role === 'admin'`) even though RLS also blocks it — defense in depth, not reliance on one layer.
- Signed, time-limited URLs for any raw-document download link shown to admins.

---

## 11. Deployment

- Frontend + API: Vercel (Next.js).
- Database/Storage/Auth: Supabase managed project.
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), `EMBEDDING_MODEL`, `LLM_PROVIDER`, `LLM_MODEL`, `LLM_API_KEY`.
- Run the `pgvector` migration and RLS policies as versioned SQL migrations (Supabase CLI), not manual dashboard edits — keeps the schema reproducible.

---

## 12. Build Order

1. Scaffold Next.js + Supabase project; verify auth signup/login round-trip.
2. Write schema migrations (Section 3) including RLS policies.
3. Build admin document upload → Storage, with a `processing` status row created immediately.
4. Build extraction → chunking → embedding pipeline as a background job (Supabase Edge Function or a queued API route); flip status to `ready`/`failed`.
5. Build `match_document_chunks` RPC and a small internal test script that queries it directly (before any UI exists) to confirm retrieval quality.
6. Build `/api/chat`: embed → retrieve → threshold → prompt → LLM → persist → return.
7. Build the splash/setup flow and chat UI shell (Section 6).
8. Wire sources display, confidence indicator, feedback buttons.
9. Build chat history sidebar and conversation persistence.
10. Build the admin document management table (list/delete/reprocess).
11. Design pass: apply tokens, restrained motion, responsive breakpoints (375/768/1024/1440).
12. Layer in bonus features incrementally per Section 9, in whatever order matters most for your use case.
13. Deploy; run the verification checklist below against the live app.

---

## 13. Verification Checklist

- Ask a question directly answerable from an uploaded document → correct answer, correct source chip, confidence indicator green.
- Ask the same question paraphrased differently → still retrieves the right chunk (tests chunking/embedding quality, not just exact keyword luck).
- Ask a question with no relevant uploaded document → get the fixed "couldn't find that" response, never a fabricated answer, never a blank/error screen.
- Upload a new document, ask about its content immediately after processing completes → answer reflects it.
- Delete a document, ask the same question again → answer no longer cites the deleted document (chunks actually gone, not just hidden in UI).
- Log in as a student and confirm admin routes (`/api/documents` POST/DELETE) are rejected server-side, not just hidden in the UI.
- Reload mid-conversation → chat history persists correctly with sources intact.
- Resize to 375px/768px/1024px/1440px → no horizontal overflow, sidebar collapses to a drawer, chat remains usable one-handed on mobile.
- Toggle `prefers-reduced-motion` at the OS level → animations degrade to opacity-only, nothing jarring remains.
- Submit 👍/👎 on a message → row appears in `feedback`, tied to the correct message and user.
- Confirm the splash/setup flow is skippable and never reappears after first completion for a returning user.
