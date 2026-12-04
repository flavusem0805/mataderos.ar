import type { Metadata } from 'next';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { AgendaExplorer } from '@/components/agenda/AgendaExplorer';
import { RedaccionAbiertaBand } from '@/components/RedaccionAbiertaBand';
import { portalUrl } from '@/lib/contact';
import { alternatesForSection, ogAlternateLocales } from '@/lib/i18n/config';
import { buildAgendaJsonLd, PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Agenda de Mataderos · Cartelera con fuente · Mataderos.ar',
  description:
    'Agenda verificada de Mataderos y Comuna 9: Feria de Mataderos, Cine Teatro El Plata, peñas, música en vivo, clubes y actividades gratuitas con fecha y fuente.',
  alternates: {
    canonical: portalUrl('/agenda'),
    languages: alternatesForSection('agenda')
  },
  openGraph: {
    title: 'Agenda de Mataderos · Mataderos.ar',
    description:
      'Actividades con fecha y fuente en Mataderos. Filtrá por sede, categoría o entrada libre y descargá la fecha (.ics).',
    url: portalUrl('/agenda'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    alternateLocale: ogAlternateLocales('es'),
    type: 'website',
    images: [
      {
        url: '/notas/baile-feria.jpg',
        width: 1200,
        height: 800,
        alt: 'Agenda de Mataderos · Feria, cultura y actividades del barrio'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agenda de Mataderos · Mataderos.ar',
    description:
      'Actividades con fecha y fuente en Mataderos. Feria, teatro independiente, clubes, música en vivo y operativos gratuitos.',
    images: ['/notas/baile-feria.jpg']
  }
};

export default async function AgendaPage() {
  const items = await fetchAgendaItems();
  const serverNow = Date.now();
  const jsonLd = buildAgendaJsonLd(items, serverNow);

  return (
    <NotaFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AgendaExplorer items={items} serverNow={serverNow} />
      <RedaccionAbiertaBand id="enviar-evento" variant="agenda" />
    </NotaFrame>
  );
}
