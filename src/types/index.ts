export type UserRole = 'student' | 'admin';

export type Department = 'CSE' | 'ECE' | 'Mechanical' | 'Civil' | 'General' | string;

export interface Profile {
  id: string;
  full_name: string | null;
  role: UserRole;
  department: Department | null;
  created_at: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export type DocumentCategory =
  | 'admissions'
  | 'departments'
  | 'courses'
  | 'fees'
  | 'exams'
  | 'academic_calendar'
  | 'hostel'
  | 'library'
  | 'clubs'
  | 'placements'
  | 'scholarships'
  | 'policies'
  | 'events'
  | 'other';

export type DocumentStatus = 'processing' | 'ready' | 'failed';
export type DocumentFileType = 'pdf' | 'docx' | 'txt';

export interface Document {
  id: string;
  collection_id: string | null;
  title: string;
  category: DocumentCategory;
  file_path: string;
  file_type: DocumentFileType;
  version: number;
  status: DocumentStatus;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
  chunk_count?: number;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  content: string;
  embedding: number[];
  chunk_index: number;
  page_number: number | null;
  token_count: number | null;
  created_at: string;
}

export interface ChunkWithMetadata extends DocumentChunk {
  title?: string;
  category?: DocumentCategory;
  similarity?: number;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
}

export interface MessageSource {
  documentId: string;
  title: string;
  page: number | null;
  similarity: number;
  chunkText: string;
  category?: string;
}

export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  sources: MessageSource[] | null;
  confidence_score: number | null;
  created_at: string;
}

export interface Feedback {
  id: string;
  message_id: string;
  user_id: string;
  rating: 'up' | 'down';
  comment: string | null;
  created_at: string;
}

export interface SuggestedQuestion {
  id: string;
  collection_id: string | null;
  question: string;
  category: string | null;
  is_active: boolean;
}

export type UnknownState = 'none' | 'no_relevant_docs' | 'partially_covered' | 'ambiguous';

export interface ChatResponse {
  answer: string;
  sources: MessageSource[];
  confidence: number;
  conversationId: string;
  unknownState?: UnknownState;
}

export interface AnalyticsData {
  totalQueries: number;
  averageConfidence: number;
  positiveFeedbackCount: number;
  negativeFeedbackCount: number;
  totalDocuments: number;
  totalChunks: number;
  categoryBreakdown: { category: string; count: number }[];
  recentQueries: {
    question: string;
    confidence: number;
    created_at: string;
    sourcesCount: number;
  }[];
  unansweredQueries: {
    question: string;
    confidence: number;
    created_at: string;
  }[];
}
