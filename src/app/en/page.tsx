import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, CloudRain, MapPin, Ticket } from 'lucide-react';
import { EnFrame } from '@/components/en/EnFrame';
import {
  agendaStatus,
  agendaTimestamps,
  baWeekendWindow,
  BA_TZ,
  formatBaTime
} from '@/lib/agenda';
import { isTouristAgendaItem } from '@/lib/agenda-data';
import { portalUrl } from '@/lib/contact';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Visit Mataderos, Buenos Aires: Sunday Fair & Local Guide · Mataderos.ar',
  description:
    'Independent local guide to Mataderos, Buenos Aires: Feria de Mataderos Sunday hours, how to get there, traditional food, folklore, La Recova and landmarks.',
  alternates: {
    canonical: portalUrl('/en'),
    languages: {
      'es-AR': portalUrl(),
      en: portalUrl('/en'),
      'x-default': portalUrl()
    }
  },
  openGraph: {
    title: 'Visit Mataderos, Buenos Aires · Sunday Fair & Local Guide',
    description:
      'Verified local guide to Feria de Mataderos, traditional Argentine food, gaucho sortija, La Recova and Sunday itinerary in Buenos Aires.',
    url: portalUrl('/en'),
    siteName: PORTAL_SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/notas/baile-feria.jpg',
        width: 1200,
        height: 800,
        alt: 'Folklore dancing at Feria de Mataderos in Buenos Aires'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Visit Mataderos, Buenos Aires · Sunday Fair & Local Guide',
    description:
      'Verified local guide to Feria de Mataderos: Sunday hours, how to get there, food, folklore and historic landmarks.',
    images: ['/notas/baile-feria.jpg']
  }
};

function formatEnDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(ts));
}

function formatEnShortDay(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

export default async function EnglishHomePage() {
  const items = await fetchAgendaItems();
  const now = Date.now();
  const weekendWindow = baWeekendWindow(now);

  const confirmedActive = items
    .filter(
      (item) =>
        isTouristAgendaItem(item) &&
        agendaStatus(item, now) !== 'past' &&
        item.highlightTag.trim().toLowerCase() !== 'a revisar'
    )
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs);

  const nextFeria = confirmedActive.find((item) => item.category === 'Feria');
  const nextFeriaDate = nextFeria ? formatEnDate(agendaTimestamps(nextFeria).startTs) : null;

  const weekendHighlights = confirmedActive
    .filter((item) => {
      const { startTs, endTs } = agendaTimestamps(item);
      return startTs <= weekendWindow.endTs && endTs >= weekendWindow.startTs;
    })
    .sort((a, b) => {
      const aFeria = a.category === 'Feria' ? 1 : 0;
      const bFeria = b.category === 'Feria' ? 1 : 0;
      if (aFeria !== bFeria) return bFeria - aFeria;
      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    })
    .slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: 'Visit Mataderos, Buenos Aires — Local Visitor Guide',
        description:
          'Local visitor guide to Mataderos, Buenos Aires: Feria de Mataderos Sunday hours, how to get there, food, folklore and historic landmarks.',
        url: portalUrl('/en'),
        inLanguage: 'en',
        isPartOf: { '@id': portalUrl('/#website') }
      },
      {
        '@type': 'TouristDestination',
        name: 'Mataderos, Buenos Aires',
        description:
          'Traditional neighborhood in southwest Buenos Aires (Comuna 9), home to Feria de Mataderos, La Recova National Historic Monument, El Resero and Museo Criollo de los Corrales.',
        url: portalUrl('/en'),
        touristType: ['Cultural tourism', 'Food tourism', 'Weekend visitors'],
        includesAttraction: [
          {
            '@type': 'TouristAttraction',
            name: 'Feria de Mataderos',
            url: portalUrl('/en/fair')
          },
          {
            '@type': 'TouristAttraction',
            name: 'La Recova & El Resero Historic District',
            url: portalUrl('/en/things-to-do')
          }
        ]
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mataderos.ar', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'English Guide', item: portalUrl('/en') }
        ]
      }
    ]
  };

  return (
    <EnFrame activePath="/en" esHref="/">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section
        data-surface="dark"
        className="relative overflow-hidden border-b-4 border-chicago bg-carbon text-pampa"
      >
        <div className="editorial-container grid gap-8 py-10 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/80 sm:text-sm">
              Buenos Aires · Comuna 9 · Local Visitor Guide
            </p>
            <h1 className="mt-2 max-w-[14ch] font-display text-[clamp(2.75rem,7.5vw,5.25rem)] font-semibold uppercase leading-[0.9] tracking-tight text-pampa">
              Visit Mataderos, Buenos Aires
            </h1>
            <p className="mt-4 max-w-[52ch] font-serif text-xl italic leading-snug text-pampa/90 sm:text-2xl">
              Where Buenos Aires meets the Pampas every Sunday: folk music, gaucho ring-jousting,
              regional food and the historic cattle-market district — written from the neighborhood,
              with verified local data.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/en/fair"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-pampa px-5 font-semibold text-carbon color-field hover:bg-pampa-surface"
              >
                <span>Feria de Mataderos Guide</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                href="/en/things-to-do"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-pampa/55 px-5 font-semibold text-pampa color-field hover:bg-pampa hover:text-carbon"
              >
                <span>Sunday Itinerary &amp; Landmarks</span>
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-pampa/30 bg-carbon">
              <Image
                src={FOTOS.baile.src}
                alt="Couple dancing Argentine folklore at Feria de Mataderos in Buenos Aires"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-xs text-pampa/75">
              Photo: {FOTOS.baile.author} ({FOTOS.baile.license})
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Quick visitor facts bar */}
      <section aria-label="Quick facts for visitors" className="border-b border-carbon/20 bg-pampa-surface">
        <div className="editorial-container grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">When</p>
              <p className="mt-0.5 text-base font-semibold">Sundays, March–December</p>
              <p className="text-sm text-carbon/75">11:00 to 18:00/19:00 · Closed Jan–Feb</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Ticket className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">Admission</p>
              <p className="mt-0.5 text-base font-semibold">Free entry, no booking</p>
              <p className="text-sm text-carbon/75">Pay only for food and crafts (bring cash)</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CloudRain className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">Weather</p>
              <p className="mt-0.5 text-base font-semibold">Cancelled if it rains</p>
              <p className="text-sm text-carbon/75">Open-air street fair — check the forecast</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">Location</p>
              <p className="mt-0.5 text-base font-semibold">Lisandro de la Torre &amp; Corrales</p>
              <p className="text-sm text-carbon/75">~35–45 min by taxi/Uber from Palermo</p>
            </div>
          </div>
        </div>
      </section>

      {/* Live next Sunday card + Weekend Highlights */}
      {(nextFeria || weekendHighlights.length > 0) && (
        <section aria-labelledby="next-fair-heading" className="border-b border-carbon/20 bg-pampa py-10">
          <div className="editorial-container space-y-6">
            {nextFeria && nextFeriaDate && (
              <div className="border border-carbon bg-pampa-surface p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-8">
                <div className="max-w-2xl">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
                    Next scheduled Sunday Fair · Verified local agenda
                  </p>
                  <h2
                    id="next-fair-heading"
                    className="mt-1.5 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold uppercase leading-[0.95]"
                  >
                    {nextFeriaDate} · 11:00–19:00
                  </h2>
                  <p className="mt-2.5 text-base leading-relaxed text-carbon/85 sm:text-lg">
                    Av. Lisandro de la Torre &amp; Av. de los Corrales, Mataderos. Free admission,
                    outdoor folklore stage, handicraft stalls and regional food stands.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextFeria.mapsQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
                  >
                    <span>Open in Google Maps</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                  <Link
                    href="/en/agenda"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-carbon px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
                  >
                    <span>Full Weekend Agenda</span>
                  </Link>
                </div>
              </div>
            )}

            {weekendHighlights.length > 0 && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h3 className="font-display text-2xl font-semibold uppercase sm:text-3xl">
                    This Weekend&apos;s Highlights
                  </h3>
                  <Link
                    href="/en/agenda"
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-sm font-semibold text-chicago underline underline-offset-4"
                  >
                    <span>See all weekend events</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {weekendHighlights.map((item) => {
                    const { startTs } = agendaTimestamps(item);
                    return (
                      <li
                        key={item.id}
                        className="flex flex-col border border-carbon/25 bg-pampa-surface p-4"
                      >
                        <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                          {formatEnShortDay(startTs)} · {formatBaTime(startTs)} hs
                        </p>
                        <p className="mt-1.5 font-serif text-lg font-semibold leading-snug text-carbon">
                          {item.titleEn ?? item.title}
                        </p>
                        <p className="mt-1 text-sm text-carbon/75">{item.venueName}</p>
                        <p className="mt-auto pt-3 font-mono text-xs font-semibold text-chicago">
                          {item.priceLabelEn ?? (item.isFree ? 'Free entry' : item.priceLabel)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Two main guides */}
      <section aria-labelledby="guides-heading" className="border-b border-carbon/20 bg-pampa py-12 sm:py-16">
        <div className="editorial-container">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
            Essential English Guides
          </p>
          <h2
            id="guides-heading"
            className="mt-1 font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold uppercase leading-[0.95]"
          >
            Plan your Sunday in Mataderos
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                <Image
                  src={FOTOS.gauchos.src}
                  alt="Gaucho riders on Av. Lisandro de la Torre during Feria de Mataderos"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                  Complete Fair Guide
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
                  Feria de Mataderos: Hours, How to Get There &amp; What to Eat
                </h3>
                <p className="mt-3 text-base leading-relaxed text-carbon/85">
                  Everything you need before going: verified Sunday hours, rain suspension rules,
                  bus lines and taxi/Uber tips, regional food dishes, the folklore stage, corrida de
                  sortija and handicraft stalls.
                </p>
                <div className="mt-auto pt-5">
                  <Link
                    href="/en/fair"
                    className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                  >
                    <span>Read the Feria de Mataderos guide</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                <Image
                  src={FOTOS.frente.src}
                  alt="La Recova historic arched facade in Mataderos, Buenos Aires"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                  Neighborhood Itinerary
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
                  What to Do in Mataderos: Sunday Itinerary &amp; Historic Landmarks
                </h3>
                <p className="mt-3 text-base leading-relaxed text-carbon/85">
                  Make a full day of it beyond the stalls: La Recova and its French tower clock, El
                  Resero monument, Museo Criollo de los Corrales, historic pizzeria El Cedrón, Cine
                  Teatro El Plata and Nueva Chicago stadium.
                </p>
                <div className="mt-auto pt-5">
                  <Link
                    href="/en/things-to-do"
                    className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                  >
                    <span>Read the Sunday itinerary</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* About Mataderos.ar */}
      <section className="bg-pampa-deep py-10 sm:py-12">
        <div className="editorial-container flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-chicago">
              Independent neighborhood portal
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">
              Written from Mataderos, verified with primary sources
            </h2>
            <p className="mt-2 text-base leading-relaxed text-carbon/85">
              Mataderos.ar is an independent local portal for Comuna 9 (Buenos Aires). We do not
              sell tours or charge for admission — we publish verified schedules, neighborhood
              history and local culture.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/agenda"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon bg-pampa-surface px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              Browse full Agenda (ES)
            </Link>
            <Link
              href="/"
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon/35 px-5 font-semibold text-carbon color-field hover:border-carbon"
            >
              Spanish Homepage
            </Link>
          </div>
        </div>
      </section>
    </EnFrame>
  );
}
