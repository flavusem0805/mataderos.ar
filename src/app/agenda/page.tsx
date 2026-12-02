import type { Metadata } from 'next';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { AgendaExplorer } from '@/components/agenda/AgendaExplorer';
import { RedaccionAbiertaBand } from '@/components/RedaccionAbiertaBand';
import { portalUrl } from '@/lib/contact';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Agenda de Mataderos · Cartelera con fuente · Mataderos.ar',
  description:
    'Agenda actualizada de Mataderos: Feria de Mataderos, VANTAGE Resto Bar, El Bar del Glorias, Cultural de la República, C.C. Macedonio Fernández, Plaza Salaberry, Polideportivo Dorrego y Nueva Chicago.',
  alternates: { canonical: portalUrl('/agenda') },
  openGraph: {
    title: 'Agenda de Mataderos · Mataderos.ar',
    description:
      'Actividades con fecha y fuente en Mataderos. Filtrá por sede, categoría o entrada libre y descargá la fecha (.ics).',
    url: portalUrl('/agenda'),
    locale: 'es_AR',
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

  return (
    <NotaFrame>
      <AgendaExplorer items={items} serverNow={serverNow} />
      <RedaccionAbiertaBand id="enviar-evento" variant="agenda" />
    </NotaFrame>
  );
}
