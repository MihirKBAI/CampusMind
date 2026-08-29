-- CampusMind Postgres / Supabase Migration
-- Enable pgvector once per project
create extension if not exists vector;

-- 1. Profiles table
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student','admin')),
  department text,               -- e.g. 'CSE', 'ECE', 'Mechanical', 'Civil', null for admins/general
  created_at timestamptz default now()
);

-- 2. Collections table (department-wise knowledge bases)
create table if not exists collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,               -- 'General', 'CSE Department', 'Hostel Affairs', etc.
  description text,
  created_at timestamptz default now()
);

-- 3. Documents table
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references collections(id) on delete set null,
  title text not null,
  category text not null check (category in
    ('admissions','departments','courses','fees','exams','academic_calendar',
     'hostel','library','clubs','placements','scholarships','policies','events','other')),
  file_path text not null,          -- Supabase Storage path
  file_type text not null,          -- 'pdf' | 'docx' | 'txt'
  version int not null default 1,
  status text not null default 'processing' check (status in ('processing','ready','failed')),
  uploaded_by uuid references profiles(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Document chunks table (pgvector 1536 dimension)
create table if not exists document_chunks (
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
create index if not exists document_chunks_embedding_hnsw_idx 
on document_chunks using hnsw (embedding vector_cosine_ops);

-- 5. Conversations table
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text,                       -- auto-generated from first message
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. Messages table
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  sources jsonb,                    -- [{documentId, title, page, similarity, chunkText}]
  confidence_score numeric,         -- max similarity of retrieved chunks, 0-1
  created_at timestamptz default now()
);

-- 7. Feedback table
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references messages(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  rating text not null check (rating in ('up','down')),
  comment text,
  created_at timestamptz default now()
);

-- 8. Suggested questions table
create table if not exists suggested_questions (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references collections(id) on delete cascade,
  question text not null,
  category text,
  is_active boolean default true
);

-- 9. RPC Function: match_document_chunks (Section 4.3)
create or replace function match_document_chunks(
  query_embedding vector(1536),
  match_count int default 5,
  filter_collection_id uuid default null
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  page_number int,
  chunk_index int,
  title text,
  category text,
  similarity float
)
language sql stable as $$
  select 
    dc.id, 
    dc.document_id, 
    dc.content, 
    dc.page_number,
    dc.chunk_index,
    d.title,
    d.category,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  join documents d on d.id = dc.document_id
  where (filter_collection_id is null or d.collection_id = filter_collection_id)
    and d.status = 'ready'
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;

-- 10. Enable Row-Level Security (RLS)
alter table profiles enable row level security;
alter table collections enable row level security;
alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table feedback enable row level security;
alter table suggested_questions enable row level security;

-- RLS Policies
create policy "Profiles viewable by authenticated users" on profiles
  for select using (auth.role() = 'authenticated');
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Collections viewable by authenticated users" on collections
  for select using (auth.role() = 'authenticated');
create policy "Collections manageable by admin" on collections
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Documents viewable by authenticated users" on documents
  for select using (auth.role() = 'authenticated');
create policy "Documents insertable by admin" on documents
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "Documents updatable by admin" on documents
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "Documents deletable by admin" on documents
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Document chunks viewable by authenticated users" on document_chunks
  for select using (auth.role() = 'authenticated');
create policy "Document chunks manageable by admin" on document_chunks
  for all using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "Users can view own conversations" on conversations
  for select using (auth.uid() = user_id);
create policy "Users can insert own conversations" on conversations
  for insert with check (auth.uid() = user_id);
create policy "Users can update own conversations" on conversations
  for update using (auth.uid() = user_id);
create policy "Users can delete own conversations" on conversations
  for delete using (auth.uid() = user_id);

create policy "Users can view messages in own conversations" on messages
  for select using (
    exists (select 1 from conversations where id = messages.conversation_id and user_id = auth.uid())
  );
create policy "Users can insert messages into own conversations" on messages
  for insert with check (
    exists (select 1 from conversations where id = messages.conversation_id and user_id = auth.uid())
  );

create policy "Users can insert feedback" on feedback
  for insert with check (auth.uid() = user_id);
create policy "Users can view own feedback" on feedback
  for select using (auth.uid() = user_id);

create policy "Suggested questions viewable by all" on suggested_questions
  for select using (auth.role() = 'authenticated');
