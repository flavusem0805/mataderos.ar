import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, Compass, MapPin, MessageSquare, Newspaper, Sparkles, Store } from 'lucide-react';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { EditorialIndependenceBand } from '@/components/sumate/EditorialIndependenceBand';
import { LeadForm } from '@/components/sumate/LeadForm';
import { RevealOnScroll } from '@/components/sumate/RevealOnScroll';
import { SumateHero } from '@/components/sumate/SumateHero';
import { SumateViewTracker } from '@/components/sumate/SumateViewTracker';
import { TrustBar } from '@/components/sumate/TrustBar';
import { WhatsAppCta } from '@/components/sumate/WhatsAppCta';
import { SUMATE_SPONSORS, SUMATE_SPONSORS_KIT } from '@/content/sumate';
import { portalUrl } from '@/lib/contact';
import { FOTOS, type Foto } from '@/lib/notas/media';
import { PORTAL_SITE_NAME } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Sponsors y pauta local | Mataderos.ar',
  description:
    'Tu marca, donde Mataderos decide qué hacer este fin de semana. Patrocinio del parte de los jueves, El plan del domingo por corredor y formatos editoriales sin ruido.',
  alternates: { canonical: portalUrl('/sumate/sponsors') },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Sponsors y pauta local | Mataderos.ar',
    description:
      'Vendemos el momento de decisión, no impresiones vacías. Segmentación por corredor en Mataderos y Comuna 9 con independencia editorial.',
    url: portalUrl('/sumate/sponsors'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: '/sumate/og-sumate.jpg',
        width: 1200,
        height: 630,
        alt: 'Pauta y sponsors en Mataderos.ar'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sponsors y pauta local | Mataderos.ar',
    description:
      'Pauta local por corredor en Mataderos y Comuna 9: parte de los jueves, El plan del domingo y formatos editoriales.',
    images: ['/sumate/og-sumate.jpg']
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Service',
      name: 'Pauta local y patrocinios editoriales en Mataderos.ar',
      url: portalUrl('/sumate/sponsors'),
      areaServed: {
        '@type': 'AdministrativeArea',
        name: 'Mataderos, Comuna 9, Ciudad Autónoma de Buenos Aires'
      },
      provider: {
        '@type': 'Organization',
        name: 'Mataderos.ar',
        url: portalUrl()
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
        { '@type': 'ListItem', position: 2, name: 'Sumate', item: portalUrl('/sumate') },
        { '@type': 'ListItem', position: 3, name: 'Sponsors', item: portalUrl('/sumate/sponsors') }
      ]
    }
  ]
};

const SPONSOR_TRUST_ITEMS = [
  'Momento de decisión · Finde',
  'Segmentación por corredor',
  'Un solo sponsor por envío',
  'Independencia editorial explícita'
];

const FORMAT_VISUALS: Array<{ photo: Foto; icon: typeof MessageSquare }> = [
  { photo: FOTOS.corrales, icon: MessageSquare },
  { photo: FOTOS.elCedron, icon: Compass },
  { photo: FOTOS.elPlata, icon: Calendar },
  { photo: FOTOS.frente, icon: Newspaper },
  { photo: FOTOS.laEsperanzaMataderos, icon: Store }
];

export default function SumateSponsorsPage() {
  return (
    <NotaFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <SumateViewTracker page="sponsors" />

      <SumateHero
        breadcrumbs={[
          { label: 'Inicio', href: '/' },
          { label: 'Sumate', href: '/sumate' },
          { label: 'Sponsors y pauta' }
        ]}
        eyebrow={SUMATE_SPONSORS.eyebrow}
        title={SUMATE_SPONSORS.title}
        subtitle={SUMATE_SPONSORS.body}
        primaryCtaLabel={SUMATE_SPONSORS.ctaLabel}
        primaryCtaHref={SUMATE_SPONSORS.ctaHref}
        primaryIsExternal={true}
        primaryPlanId="sponsor"
        secondaryCtaLabel="Ver los 5 formatos"
        secondaryCtaHref="#formatos"
        trustLine="Sin tarifarios públicos · Venta consultiva según corredor y formato · Respuesta en el día"
        visualVariant="sponsors"
      />

      <TrustBar items={SPONSOR_TRUST_ITEMS} />

      {/* 4 pruebas de producto */}
      <section
        aria-labelledby="pruebas-producto-heading"
        className="section-pad border-b border-carbon/15 bg-pampa"
      >
        <div className="editorial-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[64ch]">
              <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
                Dónde está la atención del vecino
              </p>
              <h2
                id="pruebas-producto-heading"
                className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold uppercase leading-[0.95] text-carbon"
              >
                Cuatro momentos reales dentro del barrio
              </h2>
            </div>
            <p className="font-mono text-xs uppercase tracking-wider text-chicago md:hidden">
              Deslizá →
            </p>
          </div>

          <div className="snap-row -mx-[var(--gutter)] mt-6 flex gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:mt-8 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4">
            {SUMATE_SPONSORS_KIT.proofs.map((proof, idx) => (
              <RevealOnScroll
                key={proof.title}
                delayMs={idx * 70}
                className="w-[82%] shrink-0 md:h-full md:w-auto"
              >
                <article className="sumate-card-lift flex h-full flex-col border border-carbon bg-pampa-surface">
                  <div className="sumate-photo-zoom relative aspect-[16/10] w-full border-b border-carbon bg-carbon">
                    <Image
                      src={proof.photo.src}
                      alt={proof.photo.alt}
                      fill
                      loading="lazy"
                      sizes="(min-width: 1280px) 23vw, (min-width: 768px) 46vw, 82vw"
                      className="object-cover"
                      style={{ objectPosition: proof.photo.objectPosition ?? 'center' }}
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                      {proof.kicker}
                    </p>
                    <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-carbon sm:text-xl">
                      {proof.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-carbon/85">{proof.body}</p>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 3 razones de por qué funciona */}
      <section
        aria-labelledby="por-que-funciona-heading"
        className="section-pad border-b border-carbon/15 bg-pampa-surface"
      >
        <div className="editorial-container">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
            Por qué funciona
          </p>
          <h2
            id="por-que-funciona-heading"
            className="mt-2 max-w-[24ch] font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold uppercase leading-[0.95] text-carbon"
          >
            El momento de decidir, no números vacíos
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {SUMATE_SPONSORS_KIT.reasons.map((reason, idx) => (
              <RevealOnScroll key={reason.number} delayMs={idx * 80} className="h-full">
                <article className="flex h-full flex-col border border-carbon bg-pampa p-5 sm:p-6">
                  <span className="font-mono text-sm font-semibold text-chicago">
                    {reason.number}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-carbon">
                    {reason.title}
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-carbon/85">{reason.body}</p>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Los 5 formatos */}
      <section
        id="formatos"
        aria-labelledby="sponsor-formatos-heading"
        className="section-pad border-b border-carbon/15 bg-pampa"
      >
        <div className="editorial-container">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
            5 formatos editoriales
          </p>
          <h2
            id="sponsor-formatos-heading"
            className="mt-2 max-w-[24ch] font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold uppercase leading-[0.95] text-carbon"
          >
            Espacios claros para hablarle al barrio sin ensuciarlo
          </h2>
          <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-carbon/85 sm:text-lg">
            {SUMATE_SPONSORS_KIT.consultativeNote}
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {SUMATE_SPONSORS.formats.map((format, idx) => {
              const visual = FORMAT_VISUALS[idx % FORMAT_VISUALS.length];
              const Icon = visual.icon;
              const isStar = idx === 0;
              return (
                <RevealOnScroll
                  key={format.title}
                  delayMs={idx * 70}
                  className={isStar ? 'md:col-span-2' : 'h-full'}
                >
                  <article
                    className={`sumate-card-lift flex h-full flex-col border bg-pampa-surface ${
                      isStar
                        ? 'border-2 border-chicago md:grid md:grid-cols-12'
                        : 'border-carbon'
                    }`}
                  >
                    <div
                      className={`sumate-photo-zoom relative aspect-[16/9] w-full border-b border-carbon bg-carbon ${
                        isStar ? 'md:col-span-5 md:aspect-auto md:min-h-[240px] md:border-b-0 md:border-r' : ''
                      }`}
                    >
                      <Image
                        src={visual.photo.src}
                        alt={visual.photo.alt}
                        fill
                        loading="lazy"
                        sizes={isStar ? '(min-width: 768px) 40vw, 100vw' : '(min-width: 768px) 46vw, 100vw'}
                        className="object-cover"
                        style={{ objectPosition: visual.photo.objectPosition ?? 'center' }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase text-pampa">
                        {isStar ? (
                          <Sparkles className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{format.badge}</span>
                      </span>
                    </div>

                    <div className={`flex flex-col justify-center p-5 sm:p-6 ${isStar ? 'md:col-span-7 md:p-8' : ''}`}>
                      <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                        Formato 0{idx + 1}
                      </p>
                      <h3 className="mt-1 font-serif text-xl font-semibold text-carbon sm:text-2xl">
                        {format.title}
                      </h3>
                      <p className="mt-2 text-base leading-relaxed text-carbon/85">{format.body}</p>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Segmentación por corredor */}
          <div className="mt-10 border border-carbon bg-pampa-surface p-5 sm:p-7">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-chicago">
              <MapPin className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Segmentación por corredor en Mataderos</span>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SUMATE_SPONSORS_KIT.corridors.map((corridor) => (
                <div key={corridor.name} className="border-t border-carbon/20 pt-3">
                  <h4 className="font-serif text-lg font-semibold text-carbon">{corridor.name}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-carbon/80">{corridor.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 font-mono text-[11px] text-carbon/65">
            Fotografías de Mataderos con licencias abiertas ·{' '}
            <Link href="/notas/creditos" className="underline underline-offset-2 hover:text-chicago">
              Ver autores y licencias
            </Link>
          </p>
        </div>
      </section>

      <EditorialIndependenceBand />

      <LeadForm
        variant="sponsor"
        heading="Escribinos y armamos una propuesta según tu corredor"
        subtitle="Contanos qué querés comunicar y en qué zona de Mataderos atendés. Respondemos hoy por WhatsApp o mail."
      />

      <WhatsAppCta
        eyebrow="Pauta consultiva · Mataderos.ar"
        title="¿Conversamos sobre presencia en el barrio?"
        body="No trabajamos con tarifarios rígidos ni paquetes enlatados. Escribinos y armamos algo acorde a tu comercio o institución."
        ctaLabel={SUMATE_SPONSORS.ctaLabel}
        ctaHref={SUMATE_SPONSORS.ctaHref}
        mailSubject="Sponsors y pauta · Mataderos.ar"
        planId="sponsor"
      />
    </NotaFrame>
  );
}
