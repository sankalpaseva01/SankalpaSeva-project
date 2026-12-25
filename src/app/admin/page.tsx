import type { Metadata } from 'next';
import AdminDashboard from './_components/admin-dashboard';

export const metadata: Metadata = {
  title: 'Admin Dashboard | SankalpSeva',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
