import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { EmprendedoresDirectory } from '@/components/emprendedores/EmprendedoresDirectory';
import { portalUrl } from '@/lib/contact';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchEmprendedores } from '@/lib/supabase';

export const revalidate = 300;

const EMPRENDEDORES_OG_IMAGE = {
  url: '/notas/frente-recova.jpg',
  width: 1200,
  height: 800,
  alt: 'Emprendedores y puestos verificados de la Feria de Mataderos'
};

export const metadata: Metadata = {
  title: 'Emprendedores del barrio verificados · Mataderos.ar',
  description:
    'Directorio de feriantes y emprendedores verificados de la Feria de Mataderos, La Recova y Comuna 9.',
  alternates: { canonical: portalUrl('/emprendedores') },
  openGraph: {
    title: 'Emprendedores del barrio verificados · Mataderos.ar',
    description:
      'Puestos de la Feria de Mataderos, artesanos y emprendimientos verificados del barrio.',
    url: portalUrl('/emprendedores'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [EMPRENDEDORES_OG_IMAGE]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Emprendedores del barrio verificados · Mataderos.ar',
    description:
      'Puestos de la Feria de Mataderos, artesanos y emprendimientos verificados del barrio.',
    images: [EMPRENDEDORES_OG_IMAGE.url]
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'CollectionPage',
      name: 'Emprendedores del barrio verificados · Mataderos.ar',
      description:
        'Directorio de feriantes, artesanos y emprendedores verificados de la Feria de Mataderos y la Comuna 9.',
      url: portalUrl('/emprendedores'),
      inLanguage: 'es-AR',
      isPartOf: { '@id': portalUrl('/#website') }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Emprendedores',
          item: portalUrl('/emprendedores')
        }
      ]
    }
  ]
};

export default async function EmprendedoresPage() {
  const emprendedores = await fetchEmprendedores();

  return (
    <NotaFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <section className="section-pad border-b border-carbon/15 bg-pampa">
        <div className="editorial-container">
          <nav aria-label="Miga de pan" className="font-mono text-base text-chicago">
            <Link href="/" className="inline-flex min-h-[48px] items-center underline underline-offset-4">
              Inicio
            </Link>
            <span className="mx-2 text-carbon/40" aria-hidden="true">
              /
            </span>
            <span className="text-carbon">Emprendedores</span>
          </nav>

          <p className="mt-4 font-mono text-sm uppercase tracking-wider text-chicago">
            Primera Ronda · Feria de Mataderos y Comuna 9
          </p>
          <h1 className="mt-2 max-w-[18ch] font-display text-[clamp(2.75rem,7.5vw,5rem)] font-semibold uppercase leading-[0.9]">
            Emprendedores del barrio verificados
          </h1>
          <p className="mt-4 max-w-[64ch] font-serif text-xl leading-relaxed text-carbon/90">
            Puestos de la Feria, artesanos y oficios de Mataderos revisados por el equipo del portal. La verificación es editorial y no constituye un sello municipal.
          </p>

          <div className="mt-6">
            <Link
              href="/sumate/emprendedores"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-6 font-semibold text-pampa hover:bg-chicago-dark color-field"
            >
              Sumá tu emprendimiento gratis
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section-pad bg-pampa-surface">
        <div className="editorial-container">
          <EmprendedoresDirectory items={emprendedores} />
        </div>
      </section>
    </NotaFrame>
  );
}
