import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Music } from 'lucide-react';
import { EnFrame } from '@/components/en/EnFrame';
import { agendaStatus, agendaTimestamps, BA_TZ } from '@/lib/agenda';
import { portalUrl } from '@/lib/contact';
import { FERIA_2026_12_06_FLYERS } from '@/lib/flyers';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

const DEC_6_GUEST_ARTISTS = [
  'Las Nuevas Voces',
  'Luz Pedrosa',
  'Orquesta El Tambo',
  'Luciano Trulenque',
  'Sangre Salamanquera',
  'Compañía Danzares Buenos Aires',
  'Semillas Pampeanas'
] as const;

const DEC_6_FLYER_LABELS_EN: Record<string, { title: string; kicker: string; alt: string }> = {
  '/flyers/feria-2026-12-06/01-feria-domingo-6-dic.jpg': {
    title: 'All of Argentina in One Place!',
    kicker: 'Sunday Dec 6 · 11:00–19:00',
    alt: 'Official Feria de Mataderos Sunday Dec 6 flyer featuring free workshops, crafts and regional food'
  },
  '/flyers/feria-2026-12-06/02-las-nuevas-voces.jpg': {
    title: 'Las Nuevas Voces',
    kicker: 'Guest artists',
    alt: 'Las Nuevas Voces guest artists flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/03-luz-pedrosa.jpg': {
    title: 'Luz Pedrosa',
    kicker: 'Guest artist',
    alt: 'Luz Pedrosa guest artist flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/04-orquesta-el-tambo.jpg': {
    title: 'Orquesta El Tambo',
    kicker: 'Guest ensemble',
    alt: 'Orquesta El Tambo guest ensemble flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/05-luciano-trulenque.jpg': {
    title: 'Luciano Trulenque',
    kicker: 'Guest artist',
    alt: 'Luciano Trulenque guest artist flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/06-sangre-salamanquera.jpg': {
    title: 'Sangre Salamanquera',
    kicker: 'Guest artists',
    alt: 'Sangre Salamanquera guest artists flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/07-compania-danzares.jpg': {
    title: 'Compañía Danzares Buenos Aires',
    kicker: 'Folk dance troupe',
    alt: 'Compañía Danzares Buenos Aires folk dance flyer for Feria de Mataderos on Sunday Dec 6'
  },
  '/flyers/feria-2026-12-06/08-semillas-pampeanas.jpg': {
    title: 'Semillas Pampeanas',
    kicker: 'Guest artists',
    alt: 'Semillas Pampeanas guest artists flyer for Feria de Mataderos on Sunday Dec 6'
  }
};

const FAIR_FAQS = [
  {
    question: 'When is Feria de Mataderos open?',
    answer:
      'Feria de Mataderos runs on Sundays and Argentine national holidays from March through December. The official Buenos Aires City listing states 11:00 to 18:00, while Buenos Aires Tourism lists 11:00 to 19:00. The fair is closed in January and February.'
  },
  {
    question: 'Is Feria de Mataderos open if it rains?',
    answer:
      'No. Feria de Mataderos is an open-air street fair and is cancelled when it rains. Always check the Buenos Aires weather forecast on Sunday morning before heading out.'
  },
  {
    question: 'Is there an entrance fee for Feria de Mataderos?',
    answer:
      'No, admission is completely free and no ticket or reservation is required. You only pay for the food, drinks and handicrafts you choose to buy.'
  },
  {
    question: 'How do you get to Feria de Mataderos from Palermo or downtown Buenos Aires?',
    answer:
      'There is no Subte (subway) station at the fair. The fastest option is a taxi, Uber or Cabify (roughly 35–45 minutes from Palermo or Recoleta, depending on traffic). By public bus (colectivo), lines 55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185 serve the Mataderos historic district — line 55 connects directly from Palermo and Belgrano.'
  },
  {
    question: 'Should I bring cash to Feria de Mataderos?',
    answer:
      'Yes. While some stalls accept digital transfers (Mercado Pago), many handicraft artisans and street-food stands work best with Argentine peso cash, and international cards are rarely accepted at open-air stalls.'
  },
  {
    question: 'What time is the best time to arrive at Feria de Mataderos?',
    answer:
      'Aim to arrive between 11:30 and 12:30. That gives you time to see La Recova, El Resero monument and the Museo Criollo before lunch crowds peak, eat at the food court around 13:00, and stay for the afternoon folklore stage and corrida de sortija.'
  }
];

export const metadata: Metadata = {
  title: 'Feria de Mataderos: Hours, Lineup, How to Get There & Food',
  description:
    'Complete local guide to Feria de Mataderos in Buenos Aires: upcoming Sunday dates & guest artists, hours (Mar–Dec), rain policy, buses, empanadas & folklore.',
  alternates: {
    canonical: portalUrl('/en/fair'),
    languages: {
      'es-AR': portalUrl('/notas/feria-de-mataderos'),
      en: portalUrl('/en/fair'),
      'x-default': portalUrl('/notas/feria-de-mataderos')
    }
  },
  openGraph: {
    title: 'Feria de Mataderos Buenos Aires: Sunday Guide & Live Lineup',
    description:
      'Upcoming Sunday dates, guest folk artists, rain cancellation rule, how to get there, regional food and corrida de sortija in Mataderos.',
    url: portalUrl('/en/fair'),
    siteName: PORTAL_SITE_NAME,
    locale: 'en_US',
    type: 'article',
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
    title: 'Feria de Mataderos: Hours, Lineup & Visitor Guide',
    description:
      'Upcoming Sunday dates, guest folk artists, rain policy, bus lines, traditional food and gaucho sortija at Feria de Mataderos, Buenos Aires.',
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

function formatEnShortDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

export default async function EnglishFairPage() {
  const items = await fetchAgendaItems();
  const now = Date.now();

  const upcomingFeriaDates = items
    .filter((item) => item.venueId === 'feria' && agendaStatus(item, now) !== 'past')
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs);

  const nextFeria = upcomingFeriaDates[0];
  const dec6Feria = upcomingFeriaDates.find((i) => i.id === 'feria-mataderos-2026-12-06');

  const nextAlberdiFair = items
    .filter((item) => item.venueId === 'parque-alberdi' && agendaStatus(item, now) !== 'past')
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs)[0];

  const nextFeriaDate = nextFeria ? formatEnDate(agendaTimestamps(nextFeria).startTs) : null;
  const pageUrl = portalUrl('/en/fair');

  const feriaEventSchemas = upcomingFeriaDates.slice(0, 4).map((ev) => ({
    '@type': 'Event',
    name: ev.titleEn ?? ev.title,
    description: ev.descriptionEn ?? ev.description,
    startDate: ev.startsAt,
    endDate: ev.endsAt,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    isAccessibleForFree: true,
    inLanguage: 'en',
    location: {
      '@type': 'Place',
      name: 'Feria de Mataderos · La Recova',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Av. Lisandro de la Torre y Av. de los Corrales',
        addressLocality: 'Mataderos, Ciudad Autónoma de Buenos Aires',
        addressCountry: 'AR'
      }
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'ARS',
      availability: 'https://schema.org/InStock',
      url: portalUrl('/en/fair')
    }
  }));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'Feria de Mataderos, Buenos Aires: Hours, Lineup, How to Get There & Food Guide',
        description:
          'Complete local guide to Feria de Mataderos in Buenos Aires: upcoming Sunday dates and guest artists, hours (March–December), rain policy, bus lines, regional food and corrida de sortija.',
        inLanguage: 'en',
        datePublished: '2026-12-03T12:00:00-03:00',
        dateModified: '2026-12-04T10:00:00-03:00',
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
        image: [portalUrl(FOTOS.baile.src), portalUrl(FOTOS.gauchos.src)],
        author: {
          '@type': 'NewsMediaOrganization',
          '@id': portalUrl('/#organization'),
          name: PORTAL_SITE_NAME,
          url: portalUrl()
        },
        publisher: {
          '@type': 'NewsMediaOrganization',
          '@id': portalUrl('/#organization'),
          name: PORTAL_SITE_NAME,
          url: portalUrl(),
          logo: PORTAL_LOGO_JSON_LD
        }
      },
      ...feriaEventSchemas,
      {
        '@type': 'FAQPage',
        mainEntity: FAIR_FAQS.map((faq) => ({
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
          { '@type': 'ListItem', position: 1, name: 'Mataderos.ar', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'English Guide', item: portalUrl('/en') },
          { '@type': 'ListItem', position: 3, name: 'Feria de Mataderos', item: pageUrl }
        ]
      }
    ]
  };

  return (
    <EnFrame activePath="/en/fair" esHref="/notas/feria-de-mataderos">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="editorial-container py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="font-mono text-base text-chicago">
          <Link href="/en" className="underline underline-offset-4">
            Visit Mataderos
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-carbon">Feria de Mataderos</span>
        </nav>

        <p className="mt-6 font-mono text-sm uppercase tracking-wider text-chicago">
          Sunday Fair Guide · Buenos Aires · Comuna 9
        </p>
        <h1 className="mt-2 max-w-[22ch] font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05]">
          Feria de Mataderos: Hours, How to Get There &amp; What to Eat
        </h1>
        <p className="mt-4 max-w-[68ch] font-serif text-xl italic leading-snug sm:text-2xl">
          Buenos Aires&apos; traditional Sunday folk and handicrafts fair, held in front of the old
          cattle-market arches of La Recova since 1986.
        </p>

        {nextFeria && nextFeriaDate && (
          <div className="mt-6 max-w-[68ch] border-l-4 border-chicago bg-pampa-surface p-4 sm:p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              Next scheduled date
            </p>
            <p className="mt-1 text-base font-semibold text-carbon">
              {nextFeriaDate} · 11:00–19:00 · Free admission
            </p>
            {nextFeria.descriptionEn && (
              <p className="mt-1.5 text-sm leading-relaxed text-carbon/85">
                {nextFeria.descriptionEn}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-4 font-mono text-sm">
              {dec6Feria && (
                <a
                  href="#sunday-lineup"
                  className="font-semibold text-chicago underline underline-offset-4"
                >
                  See Sunday Dec 6 lineup &amp; artists ↓
                </a>
              )}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextFeria.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-chicago underline underline-offset-4"
              >
                Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link href="/en/agenda" className="text-chicago underline underline-offset-4">
                Full Weekend Agenda
              </Link>
            </div>
          </div>
        )}

        <figure className="mt-8 min-w-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
            <Image
              src={FOTOS.baile.src}
              alt="Couple dancing Argentine folklore at Feria de Mataderos"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 max-w-[75ch] font-mono text-sm leading-relaxed text-carbon/80">
            Photo: {FOTOS.baile.author}, {FOTOS.baile.taken}.{' '}
            <a href={FOTOS.baile.sourceUrl} className="underline underline-offset-4">
              Source
            </a>{' '}
            ·{' '}
            <a href={FOTOS.baile.licenseUrl} className="underline underline-offset-4">
              {FOTOS.baile.license}
            </a>
          </figcaption>
        </figure>

        {/* Quick facts */}
        <aside
          aria-label="Feria de Mataderos quick facts"
          className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6"
        >
          <h2 className="font-mono text-base text-chicago">At a glance</h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Official name</dt>
              <dd className="sm:col-span-8">
                Feria de las Artesanías y Tradiciones Populares Argentinas
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Address</dt>
              <dd className="sm:col-span-8">
                Av. Lisandro de la Torre &amp; Av. de los Corrales, Mataderos (CABA)
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Season &amp; hours</dt>
              <dd className="sm:col-span-8">
                Sundays and national holidays, March–December · 11:00 to 18:00/19:00 (closed Jan–Feb)
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Rain policy</dt>
              <dd className="sm:col-span-8">Cancelled if it rains (open-air street fair)</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Admission</dt>
              <dd className="sm:col-span-8">Free — no tickets or reservations required</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Bus lines</dt>
              <dd className="sm:col-span-8">
                55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185
              </dd>
            </div>
          </dl>
        </aside>

        {/* Featured Sunday Dec 6 Lineup & Official Flyers (when active/upcoming) */}
        {dec6Feria && (
          <section
            id="sunday-lineup"
            aria-labelledby="dec6-heading"
            className="mt-10 border border-carbon/30 bg-pampa-surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
              <Music className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>This Sunday · December 6, 2026 · 11:00–19:00 · Free Entry</span>
            </div>
            <h2
              id="dec6-heading"
              className="mt-2 font-serif text-[clamp(1.6rem,3.5vw,2.35rem)] font-semibold leading-tight text-carbon"
            >
              Sunday Dec 6 Lineup: 7 Guest Folk Artists &amp; Free Workshops
            </h2>
            <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-carbon/90 sm:text-lg">
              The first Sunday of December kicks off the final three dates of Feria de
              Mataderos&apos; 40th-anniversary season (1986–2026), together with December 13 and the
              season finale on December 20. Alongside hundreds of artisan stalls and the regional
              food court, the open-air stage at Av. Lisandro de la Torre &amp; Av. de los Corrales
              features seven confirmed folk music and dance acts — all completely free (cancelled
              only if it rains).
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="border border-carbon/20 bg-pampa p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                  Confirmed Guest Artists (Main Folk Stage)
                </p>
                <ul className="mt-3 space-y-1.5 text-base font-medium text-carbon">
                  {DEC_6_GUEST_ARTISTS.map((artist) => (
                    <li key={artist} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 bg-chicago" aria-hidden="true" />
                      <span>{artist}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-carbon/20 bg-pampa p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                  Free Open Workshops &amp; Experiences
                </p>
                <ul className="mt-3 space-y-2 text-base leading-relaxed text-carbon/90">
                  <li>
                    <strong>Folk workshops (free):</strong> Argentine folk dancing (
                    <em>danzas folklóricas</em>), guitar, traditional weaving loom (<em>telar</em>)
                    and Andean panpipes (<em>sikus</em>).
                  </li>
                  <li>
                    <strong>Food &amp; crafts:</strong> Empanadas, locro, wood-fired parrilla and
                    artisan stalls from across Argentina.
                  </li>
                  <li>
                    <strong>Save the date:</strong>{' '}
                    <Link
                      href={`/agenda#${dec6Feria.id}`}
                      className="font-semibold text-chicago underline underline-offset-4"
                    >
                      Download .ics calendar file
                    </Link>{' '}
                    or{' '}
                    <Link
                      href="/notas/feria-de-mataderos-domingo-6-diciembre-2026"
                      hrefLang="es-AR"
                      className="text-chicago underline underline-offset-4"
                    >
                      read full Spanish report
                    </Link>
                    .
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                Official Sunday Dec 6 Artist Flyers ({FERIA_2026_12_06_FLYERS.length})
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FERIA_2026_12_06_FLYERS.map((flyer) => {
                  const en = DEC_6_FLYER_LABELS_EN[flyer.src];
                  return (
                    <figure
                      key={flyer.src}
                      className="overflow-hidden border border-carbon/20 bg-pampa"
                    >
                      <div className="relative aspect-[3/4] w-full bg-chicago-dark">
                        <Image
                          src={flyer.src}
                          alt={en?.alt ?? flyer.alt}
                          fill
                          sizes="(max-width: 640px) 46vw, 240px"
                          quality={75}
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="border-t border-carbon/15 px-2.5 py-2 font-mono text-[11px] leading-tight text-carbon/85">
                        <span className="block truncate font-semibold text-chicago">
                          {en?.title ?? flyer.title}
                        </span>
                        <span className="block truncate text-carbon/65">
                          {en?.kicker ?? flyer.kicker}
                        </span>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
              <p className="mt-3 font-mono text-xs leading-relaxed text-carbon/75">
                Flyers adapted to the Mataderos.ar editorial palette from the official lineup
                published by{' '}
                <a
                  href={FERIA_2026_12_06_FLYERS[0].pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-chicago underline underline-offset-2"
                >
                  Feria de Mataderos on Facebook
                </a>
                .
              </p>
            </div>
          </section>
        )}

        {/* Upcoming Feria Dates & Nearby Sunday Fair */}
        {upcomingFeriaDates.length > 0 && (
          <section
            aria-labelledby="upcoming-fair-dates"
            className="mt-10 border-t border-carbon/25 pt-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
                  Verified Calendar · 2026 Season
                </p>
                <h2
                  id="upcoming-fair-dates"
                  className="mt-1 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight"
                >
                  Upcoming Feria Dates &amp; Nearby Sunday Events
                </h2>
              </div>
              <Link
                href="/en/agenda"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-sm font-semibold text-chicago underline underline-offset-4"
              >
                <span>All weekend events</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingFeriaDates.slice(0, 3).map((ev) => {
                const { startTs } = agendaTimestamps(ev);
                return (
                  <div
                    key={ev.id}
                    className="flex flex-col border border-carbon/25 bg-pampa-surface p-5"
                  >
                    <p className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formatEnShortDate(startTs)} · 11:00–19:00</span>
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-carbon">
                      {ev.titleEn ?? ev.title}
                    </h3>
                    {ev.descriptionEn && (
                      <p className="mt-2 text-sm leading-relaxed text-carbon/85">
                        {ev.descriptionEn}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-3 pt-4 font-mono text-xs">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-chicago underline underline-offset-4"
                      >
                        <span>Maps</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <Link
                        href={`/agenda#${ev.id}`}
                        className="text-chicago underline underline-offset-4"
                      >
                        Details &amp; .ics
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>

            {nextAlberdiFair && (
              <div className="mt-4 flex flex-col gap-3 border border-carbon/25 bg-pampa-deep p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Also Nearby · 10-minute walk</span>
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-carbon">
                    {nextAlberdiFair.titleEn ?? nextAlberdiFair.title} (
                    {formatEnShortDate(agendaTimestamps(nextAlberdiFair).startTs)} · 10:00–20:00 ·
                    Free)
                  </p>
                  <p className="mt-1 text-sm text-carbon/85">
                    Open-air city crafts &amp; handmade makers fair at Parque Alberdi (Av. Lisandro
                    de la Torre &amp; Av. Directorio) — easy to combine before or after Feria de
                    Mataderos.
                  </p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextAlberdiFair.mapsQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[4px] border border-carbon px-4 font-mono text-xs font-semibold uppercase tracking-wider text-carbon color-field hover:bg-carbon hover:text-pampa"
                >
                  <span>Parque Alberdi Map</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </section>
        )}

        {/* Body */}
        <div className="mt-10 max-w-[68ch] space-y-5 text-lg leading-relaxed sm:text-xl">
          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            What makes Feria de Mataderos different
          </h2>
          <p>
            Unlike San Telmo&apos;s antique market, Feria de Mataderos celebrates Argentina&apos;s
            rural and provincial traditions right inside Buenos Aires. Created in 1986 in front of
            the former National Cattle Market administration building (known locally as{' '}
            <strong>La Recova</strong>), it brings together hundreds of craft stalls, regional
            cooking, live folklore musicians, spontaneous street dancing and horseback gaucho
            displays.
          </p>
          <p>
            Most visitors are local porteños and families from across the city, which keeps the
            atmosphere authentic and unhurried. Arrive around midday, eat standing by the grill or
            at a sidewalk table, and stay through the afternoon when the music and dancing peak.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            How to get to Feria de Mataderos
          </h2>
          <p>
            Mataderos lies in southwest Buenos Aires (Comuna 9), and there is{' '}
            <strong>no Subte (subway) station</strong> near the fair. You have two straightforward
            ways to get there:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Taxi, Uber or Cabify (easiest):</strong> Set your destination to{' '}
              <em>&ldquo;Feria de Mataderos&rdquo;</em> or{' '}
              <em>&ldquo;Av. Lisandro de la Torre y Av. de los Corrales&rdquo;</em>. Expect around
              35–45 minutes from Palermo, Recoleta or downtown on a Sunday morning. On the way back,
              walk a couple of blocks off the crowded intersection (toward Av. Alberdi or Av.
              Directorio) to request a ride more easily.
            </li>
            <li>
              <strong>Public bus (colectivo):</strong> Twelve lines serve the area —{' '}
              <strong>55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185</strong>. Line{' '}
              <strong>55</strong> is especially convenient from Belgrano and Palermo; line{' '}
              <strong>126</strong> runs from San Telmo / downtown; line <strong>92</strong> from
              Recoleta. You will need a SUBE card (or contactless payment where enabled).
            </li>
          </ul>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            What to eat at the food court
          </h2>
          <p>
            The outdoor food corridor along Av. Lisandro de la Torre and Av. de los Corrales is one
            of the best places in Buenos Aires to try regional Argentine dishes side by side. There
            is no single menu — each stand cooks its own specialty:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Empanadas:</strong> Look for hand-cut beef (<em>cortadas a cuchillo</em>),
              northern-style Tucumán or Salta empanadas, fried or baked in clay ovens.
            </li>
            <li>
              <strong>Locro, tamales &amp; humita:</strong> Traditional northwestern stews and
              corn-based dishes, especially popular in autumn, winter and spring.
            </li>
            <li>
              <strong>Parrilla &amp; choripán:</strong> Wood-fired grilled sausages, bondiola pork
              sandwiches and beef cuts cooked right on the street.
            </li>
            <li>
              <strong>Sweets &amp; regional goods:</strong> <em>Pastelitos</em> (fried quince or
              sweet-potato pastries), <em>tortas fritas</em>, homemade jams, cheeses and cured
              meats.
            </li>
          </ul>

          <figure className="my-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={FOTOS.sortija.src}
                alt="Ring hanging for the traditional corrida de sortija at Feria de Mataderos"
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-sm leading-relaxed text-carbon/80">
              Corrida de sortija on Av. Lisandro de la Torre. Photo: {FOTOS.sortija.author},{' '}
              {FOTOS.sortija.taken} ({FOTOS.sortija.license}).
            </figcaption>
          </figure>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            Folklore stage, dancing &amp; corrida de sortija
          </h2>
          <p>
            Throughout the afternoon, live bands play chacarera, zamba, chamamé and gato on the
            main stage while couples of all ages dance in the street in front of La Recova. On Av.
            Lisandro de la Torre you can also watch the <strong>corrida de sortija</strong>, a
            traditional equestrian skill game in which riders gallop down a sand track and try to
            spear a small suspended ring with a thin wooden pointer.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            Handicrafts &amp; practical tips
          </h2>
          <p>
            The <em>Paseo de Artesanías</em> features leatherwork, hand-woven ponchos, silver
            mate gourds and bombillas, knives, ceramics and regional textiles. Bring{' '}
            <strong>Argentine peso cash</strong>, wear comfortable shoes for cobblestone streets,
            and keep in mind that the fair closes for summer break during{' '}
            <strong>January and February</strong>.
          </p>
        </div>

        {/* Next guide CTA */}
        <div className="mt-10 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago">Keep exploring</p>
          <p className="mt-2 font-serif text-xl font-semibold">
            Combine the fair with Mataderos&apos; historic landmarks
          </p>
          <p className="mt-1.5 text-base text-carbon/85">
            La Recova, El Resero monument, Museo Criollo de los Corrales and historic pizzeria El
            Cedrón are all within walking distance.
          </p>
          <div className="mt-4">
            <Link
              href="/en/things-to-do"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>See the Sunday Itinerary</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Visible FAQ matching FAQPage JSON-LD */}
        <section
          className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
          aria-labelledby="fair-faq"
        >
          <h2 id="fair-faq" className="font-mono text-base text-chicago">
            Frequently asked questions
          </h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {FAIR_FAQS.map((faq) => (
              <div key={faq.question} className="py-4">
                <dt className="font-serif text-xl font-semibold leading-snug text-carbon">
                  {faq.question}
                </dt>
                <dd className="mt-2 text-lg leading-relaxed text-carbon/90">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Primary sources */}
        <section
          className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
          aria-labelledby="sources-heading"
        >
          <h2 id="sources-heading" className="font-mono text-base text-chicago">
            Primary sources
          </h2>
          <ul className="mt-4 space-y-2 text-base leading-snug">
            <li>
              <a
                href="https://buenosaires.gob.ar/cultura/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Feria de Mataderos — Official Ministry of Culture page (GCBA)
              </a>
            </li>
            <li>
              <a
                href="https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Feria de Mataderos — Buenos Aires Tourism Guide
              </a>
            </li>
          </ul>
        </section>
      </article>
    </EnFrame>
  );
}
