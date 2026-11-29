import type { Metadata } from 'next';
import PortalClient, { type HomeNote } from '@/components/PortalClient';
import { PORTAL_URL } from '@/lib/contact';
import { formatFecha, notasRecientes } from '@/lib/notas';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: PORTAL_URL }
};

export default async function HomePage() {
  const agendaItems = await fetchAgendaItems();
  const serverNow = Date.now();
  const notes: HomeNote[] = notasRecientes(8).map((nota) => ({
    slug: nota.slug,
    title: nota.title,
    category: nota.category,
    fecha: formatFecha(nota.publishedAt),
    imageSrc: nota.image?.src,
    imageAlt: nota.image?.alt,
    imagePosition: nota.image?.objectPosition,
    credit: nota.image ? `${nota.image.author} · ${nota.image.license}` : undefined,
    placeLabel: nota.placeLabel
  }));

  return (
    <PortalClient
      notes={notes}
      agendaItems={agendaItems}
      serverNow={serverNow}
    />
  );
}
