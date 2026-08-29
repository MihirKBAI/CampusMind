import { isSupabaseConfigured, getSupabaseAdminClient } from './supabase';
import { localDb } from './local-store';
import {
  Profile,
  Collection,
  Document,
  DocumentChunk,
  ChunkWithMetadata,
  Conversation,
  Message,
  Feedback,
  SuggestedQuestion,
  AnalyticsData,
} from '@/types';

export const db = {
  // Profiles
  async getProfileByEmail(email: string) {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data } = await supabase.from('profiles').select('*').eq('email', email).single();
      return data;
    }
    return localDb.getProfileByEmail(email);
  },

  async getProfileById(id: string): Promise<Profile | null> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data } = await supabase.from('profiles').select('*').eq('id', id).single();
      return data;
    }
    return localDb.getProfileById(id);
  },

  async createProfile(profile: Profile & { email?: string; password_hash?: string }) {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase.from('profiles').insert(profile).select().single();
      if (error) throw error;
      return data;
    }
    return localDb.createProfile(profile);
  },

  // Collections
  async getCollections(): Promise<Collection[]> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data } = await supabase.from('collections').select('*').order('created_at', { ascending: true });
      return data || [];
    }
    return localDb.getCollections();
  },

  // Documents
  async getDocuments(collectionId?: string, category?: string): Promise<Document[]> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      let query = supabase.from('documents').select('*, document_chunks(count)');
      if (collectionId) query = query.eq('collection_id', collectionId);
      if (category) query = query.eq('category', category);
      const { data } = await query.order('created_at', { ascending: false });
      return (data || []).map((d: any) => ({
        ...d,
        chunk_count: d.document_chunks?.[0]?.count || 0,
      }));
    }
    return localDb.getDocuments(collectionId, category);
  },

  async getDocumentById(id: string): Promise<{ document: Document; chunks: DocumentChunk[] } | null> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data: document } = await supabase.from('documents').select('*').eq('id', id).single();
      if (!document) return null;
      const { data: chunks } = await supabase
        .from('document_chunks')
        .select('*')
        .eq('document_id', id)
        .order('chunk_index', { ascending: true });
      return { document, chunks: chunks || [] };
    }
    return localDb.getDocumentById(id);
  },

  async createDocument(doc: Document): Promise<Document> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase.from('documents').insert(doc).select().single();
      if (error) throw error;
      return data;
    }
    return localDb.createDocument(doc);
  },

  async updateDocumentStatus(id: string, status: 'processing' | 'ready' | 'failed', version?: number) {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const updateData: any = { status, updated_at: new Date().toISOString() };
      if (version) updateData.version = version;
      await supabase.from('documents').update(updateData).eq('id', id);
      return;
    }
    return localDb.updateDocumentStatus(id, status, version);
  },

  async deleteDocument(id: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { error } = await supabase.from('documents').delete().eq('id', id);
      return !error;
    }
    return localDb.deleteDocument(id);
  },

  // Document Chunks & Vector Search
  async deleteChunksForDocument(documentId: string): Promise<void> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      await supabase.from('document_chunks').delete().eq('document_id', documentId);
      return;
    }
    return localDb.deleteChunksForDocument(documentId);
  },

  async insertChunks(chunks: DocumentChunk[]): Promise<void> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { error } = await supabase.from('document_chunks').insert(chunks);
      if (error) throw error;
      return;
    }
    return localDb.insertChunks(chunks);
  },

  async matchDocumentChunks(
    queryEmbedding: number[],
    matchCount: number = 5,
    filterCollectionId?: string | null
  ): Promise<ChunkWithMetadata[]> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase.rpc('match_document_chunks', {
        query_embedding: queryEmbedding,
        match_count: matchCount,
        filter_collection_id: filterCollectionId || null,
      });
      if (error) {
        console.error('Supabase match_document_chunks error:', error);
        return [];
      }
      return data || [];
    }
    return localDb.matchDocumentChunks(queryEmbedding, matchCount, filterCollectionId);
  },

  // Conversations & Messages
  async getConversations(userId: string): Promise<Conversation[]> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      return data || [];
    }
    return localDb.getConversations(userId);
  },

  async getConversationById(id: string, userId?: string): Promise<{ conversation: Conversation; messages: Message[] } | null> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      let query = supabase.from('conversations').select('*').eq('id', id);
      if (userId) query = query.eq('user_id', userId);
      const { data: conversation } = await query.single();
      if (!conversation) return null;
      const { data: messages } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });
      return { conversation, messages: messages || [] };
    }
    return localDb.getConversationById(id, userId);
  },

  async createConversation(userId: string, title?: string): Promise<Conversation> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase
        .from('conversations')
        .insert({ user_id: userId, title: title || 'New Conversation' })
        .select()
        .single();
      if (error) throw error;
      return data;
    }
    return localDb.createConversation(userId, title);
  },

  async updateConversationTitle(id: string, title: string): Promise<void> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      await supabase.from('conversations').update({ title, updated_at: new Date().toISOString() }).eq('id', id);
      return;
    }
    return localDb.updateConversationTitle(id, title);
  },

  async deleteConversation(id: string, userId?: string): Promise<boolean> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      let query = supabase.from('conversations').delete().eq('id', id);
      if (userId) query = query.eq('user_id', userId);
      const { error } = await query;
      return !error;
    }
    return localDb.deleteConversation(id, userId);
  },

  async createMessage(msg: Omit<Message, 'id' | 'created_at'>): Promise<Message> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase.from('messages').insert(msg).select().single();
      if (error) throw error;
      // Update conversation updated_at
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', msg.conversation_id);
      return data;
    }
    return localDb.createMessage(msg);
  },

  // Feedback
  async createFeedback(fb: Omit<Feedback, 'id' | 'created_at'>): Promise<Feedback> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data, error } = await supabase.from('feedback').insert(fb).select().single();
      if (error) throw error;
      return data;
    }
    return localDb.createFeedback(fb);
  },

  // Suggested Questions
  async getSuggestedQuestions(department?: string | null): Promise<SuggestedQuestion[]> {
    if (isSupabaseConfigured) {
      const supabase = getSupabaseAdminClient()!;
      const { data } = await supabase.from('suggested_questions').select('*').eq('is_active', true);
      return data || [];
    }
    return localDb.getSuggestedQuestions(department);
  },

  // Analytics
  async getAnalytics(): Promise<AnalyticsData> {
    return localDb.getAnalytics();
  },
};
