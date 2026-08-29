import { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const metadata: Metadata = {
  title: 'Admin Document Management — CampusMind',
  description: 'Manage knowledge base documents, vector chunks, and RAG analytics.',
};

export default function AdminPage() {
  return <AdminDashboard />;
}
