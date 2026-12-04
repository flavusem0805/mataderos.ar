import type { Metadata } from 'next';
import PortalClient, { type HomeNote } from '@/components/PortalClient';
import { portalUrl } from '@/lib/contact';
import { alternatesForSection, ogAlternateLocales } from '@/lib/i18n/config';
import { formatFecha, notasRecientes } from '@/lib/notas';
import { DEFAULT_OG_IMAGE, homeJsonLd, PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: {
    canonical: portalUrl(),
    languages: alternatesForSection('home')
  },
  openGraph: {
    title: 'Mataderos.ar — Comunidad Barrial, Noticias y Guía de Comercios',
    description:
      'Comercios de cercanía, oficios del barrio, aperturas y memoria viva entre La Recova, Emilio Castro y Avenida Alberdi.',
    url: portalUrl(),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    alternateLocale: ogAlternateLocales('es'),
    type: 'website',
    images: [DEFAULT_OG_IMAGE]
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
