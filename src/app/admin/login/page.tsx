import type { Metadata } from 'next';
import AdminLogin from '../_components/admin-login';

export const metadata: Metadata = {
  title: 'Admin Sign In | SankalpSeva',
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return <AdminLogin />;
}
