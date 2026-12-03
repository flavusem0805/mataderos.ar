import type { Metadata } from 'next';
import { SumateExperience } from '@/components/sumate/SumateExperience';
import { SUMATE_FAQ, SUMATE_PROFILES } from '@/content/sumate';
import { portalUrl } from '@/lib/contact';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchTakenSlugs } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Comercios del barrio | Sumate a Mataderos.ar',
  description:
    'Comercios y servicios a la calle de Mataderos: sumate gratis a la Primera Ronda para mostrar horarios, ofertas, eventos en la Agenda e historias del local.',
  alternates: { canonical: portalUrl('/sumate/comercios') },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Comercios del barrio | Sumate a Mataderos.ar',
    description:
      'Tu lugar gratis en Mataderos.ar con fotos reales, promos semanales, eventos en cartelera e historia de tu local.',
    url: portalUrl('/sumate/comercios'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: '/sumate/og-sumate.jpg',
        width: 1200,
        height: 630,
        alt: 'Comercios del barrio — Sumate a Mataderos.ar'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Comercios del barrio | Sumate a Mataderos.ar',
    description:
      'Comercios y servicios de Mataderos: sumate gratis a la Primera Ronda con horarios, ofertas, eventos en Agenda e historias.',
    images: ['/sumate/og-sumate.jpg']
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'Comercios del barrio — Sumate a Mataderos.ar',
      url: portalUrl('/sumate/comercios'),
      inLanguage: 'es-AR'
    },
    {
      '@type': 'FAQPage',
      mainEntity: SUMATE_FAQ.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
        { '@type': 'ListItem', position: 2, name: 'Sumate', item: portalUrl('/sumate') },
        { '@type': 'ListItem', position: 3, name: 'Comercios', item: portalUrl('/sumate/comercios') }
      ]
    }
  ]
};

interface PageProps {
  searchParams: Promise<{ nombre?: string }>;
}

export default async function SumateComerciosPage({ searchParams }: PageProps) {
  const [params, takenSlugs] = await Promise.all([searchParams, fetchTakenSlugs()]);
  const initialName = typeof params.nombre === 'string' ? params.nombre.trim().slice(0, 60) : '';
  const comercio = SUMATE_PROFILES.comercio;

  return (
    <SumateExperience
      analyticsPage="comercios"
      initialProfile="comercio"
      breadcrumbs={[
        { label: 'Inicio', href: '/' },
        { label: 'Sumate', href: '/sumate' },
        { label: 'Comercios' }
      ]}
      heroEyebrow={`Primera Ronda · ${comercio.audienceTag}`}
      heroTitle={comercio.headline}
      heroSubtitle={comercio.summary}
      heroVisualVariant="comercios"
      takenSlugs={takenSlugs}
      initialBuilderName={initialName}
      defaultOpenBuilder={Boolean(initialName)}
      jsonLd={JSON_LD}
    />
  );
}
