import type { Metadata } from 'next';
import PortalClient, { type HomeNote } from '@/components/PortalClient';
import { portalUrl } from '@/lib/contact';
import { formatFecha, notasRecientes } from '@/lib/notas';
import { homeJsonLd } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: {
    canonical: portalUrl(),
    languages: {
      'es-AR': portalUrl(),
      en: portalUrl('/en'),
      'x-default': portalUrl()
    }
  }
};

export default async function HomePage() {
  const agendaItems = await fetchAgendaItems();
  const serverNow = Date.now();
  const jsonLd = homeJsonLd();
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PortalClient
        notes={notes}
        agendaItems={agendaItems}
        serverNow={serverNow}
      />
    </>
  );
}
