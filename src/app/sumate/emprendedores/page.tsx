import type { Metadata } from 'next';
import { SumateExperience } from '@/components/sumate/SumateExperience';
import { resolveSumateProfile, SUMATE_FAQ, SUMATE_PROFILES } from '@/content/sumate';
import { portalUrl } from '@/lib/contact';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchTakenSlugs } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Emprendedores y feriantes | Sumate a Mataderos.ar',
  description:
    'Puestos de la Feria de Mataderos, artesanos, talleres y oficios del barrio: armá gratis tu identidad digital con catálogo, QR, eventos e historias.',
  alternates: { canonical: portalUrl('/sumate/emprendedores') },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Emprendedores y feriantes | Sumate a Mataderos.ar',
    description:
      'Sin necesidad de local a la calle: catálogo para WhatsApp, QR de puesto, eventos en la Agenda y entrevistas en Notas.',
    url: portalUrl('/sumate/emprendedores'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: '/sumate/og-sumate.jpg',
        width: 1200,
        height: 630,
        alt: 'Emprendedores y feriantes — Sumate a Mataderos.ar'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Emprendedores y feriantes | Sumate a Mataderos.ar',
    description:
      'Puestos de la Feria de Mataderos, artesanos y oficios del barrio: identidad digital gratis con catálogo, QR y Agenda.',
    images: ['/sumate/og-sumate.jpg']
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      name: 'Emprendedores y feriantes — Sumate a Mataderos.ar',
      url: portalUrl('/sumate/emprendedores'),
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
        {
          '@type': 'ListItem',
          position: 3,
          name: 'Emprendedores y feriantes',
          item: portalUrl('/sumate/emprendedores')
        }
      ]
    }
  ]
};

interface PageProps {
  searchParams: Promise<{ nombre?: string; perfil?: string }>;
}

export default async function SumateEmprendedoresPage({ searchParams }: PageProps) {
  const [params, takenSlugs] = await Promise.all([searchParams, fetchTakenSlugs()]);
  const initialName = typeof params.nombre === 'string' ? params.nombre.trim().slice(0, 60) : '';
  const initialProfile = params.perfil ? resolveSumateProfile(params.perfil) : 'emprendedor';
  const activeCopy = SUMATE_PROFILES[initialProfile];

  return (
    <SumateExperience
      analyticsPage="emprendedores"
      initialProfile={initialProfile}
      breadcrumbs={[
        { label: 'Inicio', href: '/' },
        { label: 'Sumate', href: '/sumate' },
        { label: 'Emprendedores y feriantes' }
      ]}
      heroEyebrow={`Primera Ronda · ${activeCopy.audienceTag}`}
      heroTitle={activeCopy.headline}
      heroSubtitle={activeCopy.summary}
      heroVisualVariant="emprendedores"
      takenSlugs={takenSlugs}
      initialBuilderName={initialName}
      defaultOpenBuilder={Boolean(initialName)}
      jsonLd={JSON_LD}
    />
  );
}
