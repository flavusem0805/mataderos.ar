import type { Metadata } from 'next';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { NotaFrame } from '@/components/notas/NotaFrame';
import {
  isAdminPasswordConfigured,
  isRequestAdminAuthenticated
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Panel Administrador · Mataderos.ar',
  robots: { index: false, follow: false }
};

export default async function AdminPage() {
  const configured = isAdminPasswordConfigured();
  const authenticated = configured ? await isRequestAdminAuthenticated() : false;

  return (
    <NotaFrame>
      <AdminDashboard
        initialConfigured={configured}
        initialAuthenticated={authenticated}
      />
    </NotaFrame>
  );
}
