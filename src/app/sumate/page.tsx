import type { Metadata } from 'next';
import { SumateExperience } from '@/components/sumate/SumateExperience';
import { resolveSumateProfile, SUMATE_FAQ } from '@/content/sumate';
import { portalUrl } from '@/lib/contact';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchTakenSlugs } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Sumate a Mataderos.ar | Emprendedores, feriantes y comercios',
  description:
    'Construí gratis tu identidad digital en Mataderos.ar: vitrina visual, catálogo y ofertas, eventos en la Agenda e historias en Notas. Primera Ronda abierta.',
  alternates: { canonical: portalUrl('/sumate') },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Sumate a Mataderos.ar | Tu lugar en el barrio, vivo todo el año',
    description:
      'Emprendedores, feriantes y comercios de Mataderos: sumate gratis a la Primera Ronda donde los vecinos deciden qué hacer y a quién comprarle.',
    url: portalUrl('/sumate'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: '/sumate/og-sumate.jpg',
        width: 1200,
        height: 630,
        alt: 'Sumate a Mataderos.ar — Emprendedores, feriantes y comercios'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sumate a Mataderos.ar | Emprendedores, feriantes y comercios',
    description:
      'Identidad digital gratuita y viva en Mataderos.ar: catálogo, ofertas, eventos en la Agenda y entrevistas en Notas.',
    images: ['/sumate/og-sumate.jpg']
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'Sumate a Mataderos.ar — Primera Ronda',
      url: portalUrl('/sumate'),
      description:
        'Convocatoria comunitaria gratuita para emprendedores, feriantes y comercios de Mataderos, Comuna 9.',
      inLanguage: 'es-AR',
      isPartOf: {
        '@type': 'WebSite',
        name: 'Mataderos.ar',
        url: portalUrl()
      }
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
        { '@type': 'ListItem', position: 2, name: 'Sumate', item: portalUrl('/sumate') }
      ]
    }
  ]
};

interface PageProps {
  searchParams: Promise<{ perfil?: string; nombre?: string }>;
}

export default async function SumatePage({ searchParams }: PageProps) {
  const [params, takenSlugs] = await Promise.all([searchParams, fetchTakenSlugs()]);
  const initialProfile = resolveSumateProfile(params.perfil);
  const initialName = typeof params.nombre === 'string' ? params.nombre.trim().slice(0, 60) : '';

  return (
    <SumateExperience
      analyticsPage="sumate"
      initialProfile={initialProfile}
      breadcrumbs={[{ label: 'Inicio', href: '/' }, { label: 'Sumate' }]}
      heroVisualVariant="main"
      takenSlugs={takenSlugs}
      initialBuilderName={initialName}
      jsonLd={JSON_LD}
    />
  );
}
