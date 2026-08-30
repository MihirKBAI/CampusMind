# 🎓 CampusMind — RAG-Powered College Chatbot & Document Intelligence

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Supabase pgvector](https://img.shields.io/badge/Supabase-pgvector-3ECF8E?style=flat-square&logo=supabase)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square)](LICENSE)

> **CampusMind** is an enterprise-grade, retrieval-augmented generation (RAG) assistant designed for universities and colleges. It answers student inquiries strictly from verified, uploaded institutional documents—eliminating hallucinations and providing exact page-level citations.

---

## 📌 Problem Statement

College students, faculty, and prospective applicants frequently navigate hundreds of siloed documents (academic regulations, admission brochures, course syllabi, hostel rulebooks, fee structures, and examination policies). 

### Traditional Chatbot Pitfalls:
1. **Hallucination & Fabricated Details**: General-purpose LLMs generate convincing but completely incorrect deadlines, fee amounts, and eligibility requirements.
2. **Ungrounded Responses**: Most chatbots lack a verifiable link between their answers and official institutional circulars.
3. **Stale Information**: Document updates often fail to propagate immediately into the retrieval index, causing outdated answers.

### The CampusMind Solution:
CampusMind implements an **uncompromising grounding constraint**: every assistant response must be backed by retrieved vector chunks with a cosine similarity score of $\ge 0.75$. If no verified institutional chunk satisfies this threshold, the chatbot explicitly refuses to guess and directs the student to the appropriate department office.

---

## 🌟 Key Features

- **🛡️ Strict Grounded Retrieval Pipeline**: Enforces a strict cosine similarity cutoff ($0.75$). Out-of-scope questions cleanly trigger a standardized refusal message.
- **📄 Multi-Format Text Extraction**: Ingests `.pdf` (`pdf-parse`), `.docx` (`mammoth`), and `.txt` files with per-page text tracking for precise citation references.
- **✂️ Recursive Character Chunking**: Splits text into $\approx 600$-token chunks with $15\%$ overlap ($\approx 90$ tokens) prioritizing paragraph $\to$ sentence $\to$ word boundaries.
- **🔍 Dual Engine Vector Architecture**:
  - **Production Mode**: Supabase Postgres + `pgvector` extension with HNSW cosine distance indexing (`vector_cosine_ops`).
  - **Zero-Config / Offline Mode**: Built-in deterministic semantic embedder + JSON vector database for instant testing with **0 external API keys required**.
- **🏷️ Interactive Source Highlighting**: Every answer includes clickable citation badges (`📄 Admission Brochure 2026, p.2`) revealing verbatim source excerpts in an inline modal.
- **🚦 Subtle Confidence Indicator**: Green dot ($\ge 0.85$) for high confidence, Amber dot ($0.75 - 0.85$) for moderate confidence, and Grey dot for non-matching queries.
- **❓ 3-Tier Unknown-Question Handling**:
  1. *No Relevant Documents*: Clean refusal message.
  2. *Partially Covered*: Answers known aspects and explicitly identifies knowledge gaps.
  3. *Ambiguous Queries*: Prompts for one clarifying department/topic choice before searching.
- **⚡ Restrained, Modern UI**:
  - Dark (`#0F1115`) & Light (`#FAFAF9`) surfaces.
  - Soft Indigo (`#6D5EF5`) and Warm Gold (`#F5A623`) collegiate design tokens.
  - Mobile drawer & desktop conversation sidebar.
  - Text-to-Speech (TTS) narration & One-Click Markdown conversation export.
  - 👍 / 👎 user response feedback telemetry.
- **🛠️ Admin Document Management Portal**:
  - Drag-and-drop document upload with real-time extraction progress.
  - Chunk inspector modal to view raw embeddings and token splits.
  - Instant cascade deletion (`on delete cascade`) and atomic re-processing.
  - Real-time RAG analytics dashboard (query volumes, confidence averages, satisfaction rate).

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Admin_Portal["Admin Portal / Knowledge Ingestion"]
        Upload["Upload (PDF / DOCX / TXT)"] --> Extractor["Page-Level Extractor (pdf-parse / mammoth)"]
        Extractor --> Chunker["Recursive Splitter (~600 tokens, 15% overlap)"]
        Chunker --> Embedder["Vector Embedder (1536-dim)"]
        Embedder --> VectorDB[("Supabase pgvector / Local DB Store")]
    end

    subgraph Chat_Pipeline["Student Chat & RAG Engine"]
        UserQuery["Student Question"] --> QueryEmb["Embed Query (1536-dim)"]
        QueryEmb --> CosineSearch["pgvector Cosine Search (Top 5 Chunks)"]
        VectorDB -.-> CosineSearch
        CosineSearch --> ThresholdCheck{"Top Similarity >= 0.75?"}
        
        ThresholdCheck -- "No (< 0.75)" --> RefusalMsg["Fixed Grounded Refusal Response"]
        ThresholdCheck -- "Yes (>= 0.75)" --> PromptAssembly["Assemble Grounded Prompt + Verbatim Rules"]
        PromptAssembly --> LLM["LLM (GPT-4o-mini / Gemini / Local RAG Engine)"]
        LLM --> FormattedResponse["Answer + Verified Source Badges + Confidence Score"]
    end
```

---

## 💻 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | [Next.js 14 (App Router)](https://nextjs.org/) + [TypeScript](https://www.typescriptlang.org/) | Server & Client components, fast first paint, strict type safety |
| **Styling & Icons** | [Tailwind CSS](https://tailwindcss.com/) + [Lucide React](https://lucide.dev/) | Custom collegiate tokens, accessible minimal components |
| **Motion** | [Framer Motion](https://www.framer.com/motion/) | Subdued, non-distracting micro-interactions (respects `prefers-reduced-motion`) |
| **Backend** | Next.js API Route Handlers (`/api/*`) | Serverless RAG execution, document ingestion, and telemetry |
| **Database** | [Supabase Postgres](https://supabase.com/) + `pgvector` | Relational tables + high-speed HNSW cosine vector search |
| **Local Fallback** | Custom Embedded Vector Store | Zero-config standalone operation without external database or cloud setup |
| **Embeddings** | `text-embedding-3-small` (1536-dim) / `text-embedding-004` | Semantic vector space for passages and queries |
| **LLMs** | OpenAI (`gpt-4o-mini`), Google Gemini (`gemini-1.5-flash`), Local Synthesizer | Grounded synthesis using strictly provided context |
| **Document Parsers** | `pdf-parse`, `mammoth` | Multi-format text and page-metadata extraction |

---

## 🖼️ User Interface
### Authenticate
<img width="446" height="312" alt="image" src="https://github.com/user-attachments/assets/7ad0bfe1-1433-4b8e-bef6-66f82593c334" />

### Start with a recommended inquiry
<img width="576" height="559" alt="image" src="https://github.com/user-attachments/assets/5e59bddc-eeeb-41be-bef7-8f706bec8375" />

<img width="2064" height="721" alt="image" src="https://github.com/user-attachments/assets/4e615d91-9702-4bd1-a150-f9d726fae8a5" />

### Admin access
<img width="1280" height="976" alt="image" src="https://github.com/user-attachments/assets/3159b723-e2a2-4bc4-b21a-23306692ce07" />

### RAG performance and analytics
<img width="1216" height="523" alt="image" src="https://github.com/user-attachments/assets/e39d906c-1c3c-41c3-b20b-b33f2c85bc03" />



## Wireframes
### 1. Student Chat Interface
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [☰]  🎓 CampusMind — Ashgrove Institute of Technology    [Dept: General ▼]  [☀️ Light] │
├──────────────┬─────────────────────────────────────────────────────────────────────────┤
│ Conversations│ CampusMind Assistant                                                    │
│ ──────────── │                                                                         │
│ + New Chat   │ 🤖 Welcome to CampusMind! Verified answers directly from college docs.  │
│              │                                                                         │
│ • Admissions │ Student:                                                                │
│ • Hostel Fee │ 👤 What is the annual tuition fee for CSE and ECE?                      │
│ • Midterm Ex │                                                                         │
│              │ CampusMind Assistant:                                                   │
│              │ 🤖 According to the AIT Annual Fee Schedule 2026:                       │
│              │    • B.Tech in CSE: $4,200 (Rs. 1,80,000) per annum.                    │
│              │    • B.Tech in ECE: $3,800 (Rs. 1,60,000) per annum.                    │
│              │                                                                         │
│              │    🟢 Sources (2): [📄 AIT Fee Schedule 2026, p.1]                      │
│              │    [👍] [👎] [📋 Copy] [🔊 Read Aloud]                                  │
├──────────────┴─────────────────────────────────────────────────────────────────────────┤
│ [ 💬 Ask a question about admissions, fees, hostel rules, courses...          ] [Send] │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2. Admin Knowledge Portal
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [← Back to Chat]  🛡️ Knowledge Base Admin Portal                  [+ Upload Document]  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [Documents (9)]   [Upload New Document]   [RAG Performance & Analytics]                │
│                                                                                        │
│ Title                                Category       Chunks  Version  Status   Actions  │
│ ──────────────────────────────────── ────────────── ──────  ───────  ───────  ──────── │
│ AIT Admission Brochure 2026-2027      admissions     2       v1       Ready    [🔍][🗑️]│
│ AIT Annual Tuition & Hostel Fee       fees           2       v1       Ready    [🔍][🗑️]│
│ CSE Department Course Catalog         departments    2       v1       Ready    [🔍][🗑️]│
│ Campus Hostels Rules & Curfew         hostel         2       v1       Ready    [🔍][🗑️]│
│ Academic Calendar & Exams 2026        academic_cal   2       v1       Ready    [🔍][🗑️]│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌐 Live Demo & Local Preview

- **Local Web Interface**: `http://localhost:3001`
- **Admin Knowledge Management**: `http://localhost:3001/admin`
- **Preloaded Test Accounts**:
  - **Student Account**: `student@ashgrove.edu` / `student123`
  - **Administrator Account**: `admin@ashgrove.edu` / `admin123`

---

## 🔌 API Reference

### Chat & Retrieval

#### `POST /api/chat`
Submits a student query to the RAG pipeline.
- **Request Body**:
  ```json
  {
    "message": "What is the minimum attendance required to write final exams?",
    "conversationId": "optional-uuid",
    "department": "General"
  }
  ```
- **Response**:
  ```json
  {
    "messageId": "msg-92384",
    "answer": "Every student must maintain at least 75% attendance in each individual course...",
    "sources": [
      {
        "documentId": "doc-uuid",
        "title": "Academic Calendar & Examination Guidelines 2026",
        "page": 2,
        "similarity": 0.8421,
        "chunkText": "Mandatory Minimum Attendance: Every student must maintain at least 75%..."
      }
    ],
    "confidence": 0.8421,
    "conversationId": "conv-uuid",
    "unknownState": "partially_covered"
  }
  ```

### Document Management (Admin)

#### `GET /api/documents`
Lists all uploaded documents with collection and chunk counts.

#### `POST /api/documents`
Multipart form upload (`.pdf`, `.docx`, `.txt`) that extracts text, splits chunks, computes embeddings, and stores chunks with status tracking.

#### `DELETE /api/documents/:id`
Deletes a document and cascades deletion of its vector embeddings from pgvector.

#### `POST /api/documents/:id/reprocess`
Forces re-extraction and re-embedding of an existing document.

### Telemetry & Analytics

#### `GET /api/admin/analytics`
Returns aggregate RAG performance metrics:
- Total query count & average retrieval confidence.
- Positive/negative feedback breakdown.
- Query volume by category.
- Unanswered queries log (queries with similarity $< 0.75$).

#### `POST /api/feedback`
Submits user rating (`up` or `down`) with optional comments.

---

## ⚙️ Setup & Installation (Standalone)
### (1) Get the release (*.tar.gz) file
### (2) Extract the archive
```bash
tar -xzf release/campusmind-standalone-v1.0.0.tar.gz -C dist/
```
### (3) Launch production server
```bash
 PORT=3001 node dist/server.js
```                                                                                                                                                                                                                                            
  ### 🐳 3. Multi-Stage Docker Container Deployment                                                                                                                                                                                                                   
#### Build lightweight container image                                                                                                                                                                                                                               
    ```bash
    docker build -t campusmind:latest
    ```
 #### Run container on port 3001
 ```bash
    docker run -d -p 3001:3001 --name campusmind-app campusmind:latest
```

## Setup and Installation Instructions

### Prerequisites
- Node.js 18.x or 20.x
- npm or pnpm
- (Optional) Supabase account if deploying with cloud PostgreSQL + pgvector

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/campusmind.git
cd campusmind
npm install
```

### 2. Configure Environment Variables
Copy the sample environment file:
```bash
cp .env.example .env.local
```

### 3. Run in Zero-Config Standalone Mode (No API keys needed)
CampusMind includes a calibrated local semantic vector engine and seeded documents for **instant zero-config testing**:
```bash
npm run dev
```
Open [http://localhost:3001](http://localhost:3001) in your browser.

### 4. (Optional) Run Database Migrations for Supabase pgvector
If connecting to a live Supabase project:
1. Copy the SQL from [`schema.sql`](./schema.sql).
2. Paste and run it in the **Supabase SQL Editor** to create the tables, HNSW index, RLS policies, and `match_document_chunks` RPC function.

### 5. Build for Production
```bash
npm run build
npm start
```

---

## 🔑 Environment Variables Reference

| Variable | Required? | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | `""` | Supabase project URL (if using cloud pgvector) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | `""` | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | `""` | Supabase service role key for admin route bypassing |
| `SUPABASE_STORAGE_BUCKET` | Optional | `college-documents` | Supabase Storage bucket for raw file storage |
| `LLM_PROVIDER` | Optional | `auto` | `openai`, `gemini`, or `auto` (auto-detects from available keys) |
| `OPENAI_API_KEY` | Optional | `""` | OpenAI API Key (enables `gpt-4o-mini` and `text-embedding-3-small`) |
| `GEMINI_API_KEY` | Optional | `""` | Google Gemini API Key (enables `gemini-1.5-flash` and `text-embedding-004`) |
| `LLM_MODEL` | Optional | `gpt-4o-mini` | Override default model name |
| `EMBEDDING_MODEL` | Optional | `text-embedding-3-small`| Override default embedding model name |
| `JWT_SECRET` | Optional | `campusmind-...` | Secret used for local authentication sessions |

> **Note on API Keys**: You do **not** need an OpenAI, Gemini, or Supabase key to test CampusMind. The app automatically detects when keys are absent and seamlessly falls back to the high-performance local vector engine and deterministic RAG synthesizer.

---

## 🧪 Verification & Automated Tests

To run the automated RAG verification suite (which tests direct queries, paraphrasing, out-of-scope refusals, ambiguity checks, and dynamic file upload/deletion):
```bash
npx --yes tsx scratch/test-rag.ts
```

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.
