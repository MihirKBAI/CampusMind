export const APP_CONFIG = {
  institutionName: 'Ashgrove Institute of Technology',
  institutionShortName: 'AIT',
  appName: 'CampusMind',
  similarityThreshold: 0.75, // Non-negotiable constraint: below 0.75 = "no relevant context found"
  confidenceHighThreshold: 0.85, // Green confidence dot
  topKRetrievalCount: 5, // Top 5 chunks retrieved
  chunkSizeTokens: 600, // ~600 tokens/chunk
  chunkOverlapTokens: 90, // ~15% overlap
  maxUploadSizeBytes: 20 * 1024 * 1024, // 20MB limit
  allowedFileTypes: ['pdf', 'docx', 'txt'] as const,
  defaultDepartment: 'General',
  departments: ['General', 'CSE', 'ECE', 'Mechanical', 'Civil'],
  categories: [
    'admissions',
    'departments',
    'courses',
    'fees',
    'exams',
    'academic_calendar',
    'hostel',
    'library',
    'clubs',
    'placements',
    'scholarships',
    'policies',
    'events',
    'other',
  ] as const,
  jwtSecret: process.env.JWT_SECRET || 'campusmind-jwt-secret-key-production-ready-2026',
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    bucket: process.env.SUPABASE_STORAGE_BUCKET || 'college-documents',
  },
  ai: {
    provider: process.env.LLM_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai' : (process.env.GEMINI_API_KEY ? 'gemini' : 'auto')),
    llmModel: process.env.LLM_MODEL || (process.env.OPENAI_API_KEY ? 'gpt-4o-mini' : 'gemini-1.5-flash'),
    embeddingModel: process.env.EMBEDDING_MODEL || (process.env.OPENAI_API_KEY ? 'text-embedding-3-small' : 'text-embedding-004'),
    openaiApiKey: process.env.OPENAI_API_KEY || process.env.LLM_API_KEY || '',
    geminiApiKey: process.env.GEMINI_API_KEY || '',
  }
};
