import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Music } from 'lucide-react';
import { GuideFrame } from '@/components/i18n/GuideFrame';
import { agendaStatus, agendaTimestamps, BA_TZ } from '@/lib/agenda';
import { portalUrl } from '@/lib/contact';
import { FERIA_2026_12_06_FLYERS } from '@/lib/flyers';
import {
  TOURIST_LANGS,
  alternatesForSection,
  getGuideDictionary,
  getLangMeta,
  guideHref,
  isTouristLang,
  localizeAgendaItem,
  ogAlternateLocales
} from '@/lib/i18n';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return TOURIST_LANGS.map((lang) => ({ lang }));
}

const DEC_6_GUEST_ARTISTS = [
  'Las Nuevas Voces',
  'Luz Pedrosa',
  'Orquesta El Tambo',
  'Luciano Trulenque',
  'Sangre Salamanquera',
  'Compañía Danzares Buenos Aires',
  'Semillas Pampeanas'
] as const;

interface LangPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isTouristLang(lang)) return {};
  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
  const url = portalUrl(guideHref(lang, 'fair'));

  return {
    title: dict.fair.metaTitle,
    description: dict.fair.metaDescription,
    alternates: {
      canonical: url,
      languages: alternatesForSection('fair')
    },
    openGraph: {
      title: dict.fair.ogTitle,
      description: dict.fair.ogDescription,
      url,
      siteName: PORTAL_SITE_NAME,
      locale: meta.ogLocale,
      alternateLocale: ogAlternateLocales(lang),
      type: 'article',
      images: [
        {
          url: '/notas/baile-feria.jpg',
          width: 1200,
          height: 800,
          alt: 'Feria de Mataderos, Buenos Aires'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.fair.ogTitle,
      description: dict.fair.ogDescription,
      images: ['/notas/baile-feria.jpg']
    }
  };
}

function formatLongDate(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(ts));
}

function formatShortDate(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

export default async function LocalizedFairPage({ params }: LangPageProps) {
  const { lang } = await params;
  if (!isTouristLang(lang)) notFound();

  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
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

  const nextFeriaDate = nextFeria
    ? formatLongDate(agendaTimestamps(nextFeria).startTs, meta.intlLocale)
    : null;
  const nextFeriaLocalized = nextFeria ? localizeAgendaItem(nextFeria, lang) : null;
  const pageUrl = portalUrl(guideHref(lang, 'fair'));

  const flyerLabels: Record<string, { title: string; kicker: string }> = {
    '/flyers/feria-2026-12-06/01-feria-domingo-6-dic.jpg': {
      title: dict.fair.dec6.flyerAllArgentinaTitle,
      kicker: dict.fair.dec6.flyerAllArgentinaKicker
    },
    '/flyers/feria-2026-12-06/02-las-nuevas-voces.jpg': {
      title: 'Las Nuevas Voces',
      kicker: dict.fair.dec6.flyerGuestArtists
    },
    '/flyers/feria-2026-12-06/03-luz-pedrosa.jpg': {
      title: 'Luz Pedrosa',
      kicker: dict.fair.dec6.flyerGuestArtist
    },
    '/flyers/feria-2026-12-06/04-orquesta-el-tambo.jpg': {
      title: 'Orquesta El Tambo',
      kicker: dict.fair.dec6.flyerGuestEnsemble
    },
    '/flyers/feria-2026-12-06/05-luciano-trulenque.jpg': {
      title: 'Luciano Trulenque',
      kicker: dict.fair.dec6.flyerGuestArtist
    },
    '/flyers/feria-2026-12-06/06-sangre-salamanquera.jpg': {
      title: 'Sangre Salamanquera',
      kicker: dict.fair.dec6.flyerGuestArtists
    },
    '/flyers/feria-2026-12-06/07-compania-danzares.jpg': {
      title: 'Compañía Danzares Buenos Aires',
      kicker: dict.fair.dec6.flyerFolkDance
    },
    '/flyers/feria-2026-12-06/08-semillas-pampeanas.jpg': {
      title: 'Semillas Pampeanas',
      kicker: dict.fair.dec6.flyerGuestArtists
    }
  };

  const feriaEventSchemas = upcomingFeriaDates.slice(0, 4).map((ev) => {
    const loc = localizeAgendaItem(ev, lang);
    return {
      '@type': 'Event',
      name: loc.title,
      description: loc.description ?? ev.description,
      startDate: ev.startsAt,
      endDate: ev.endsAt,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      isAccessibleForFree: true,
      inLanguage: meta.hrefLang,
      image: [portalUrl(FOTOS.baile.src)],
      location: {
        '@type': 'Place',
        name: 'Feria de Mataderos · La Recova',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Av. Lisandro de la Torre y Av. de los Corrales',
          addressLocality: 'Mataderos',
          addressRegion: 'Ciudad Autónoma de Buenos Aires',
          addressCountry: 'AR'
        }
      },
      organizer: {
        '@type': 'Organization',
        name: 'Feria de Mataderos · Ministerio de Cultura GCBA',
        url: 'https://buenosaires.gob.ar/cultura/feria-de-mataderos'
      },
      offers: {
        '@type': 'Offer',
        price: 0,
        priceCurrency: 'ARS',
        availability: 'https://schema.org/InStock',
        url: pageUrl
      }
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: dict.fair.title,
        description: dict.fair.metaDescription,
        inLanguage: meta.hrefLang,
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
        mainEntity: dict.fair.faqs.map((faq) => ({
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
          {
            '@type': 'ListItem',
            position: 2,
            name: dict.frame.breadcrumbGuideName,
            item: portalUrl(guideHref(lang, 'home'))
          },
          { '@type': 'ListItem', position: 3, name: dict.fair.breadcrumbCurrent, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <GuideFrame lang={lang} section="fair">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="editorial-container py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="font-mono text-base text-chicago">
          <Link href={guideHref(lang, 'home')} className="underline underline-offset-4">
            {dict.frame.footer.visit}
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-carbon">{dict.fair.breadcrumbCurrent}</span>
        </nav>

        <p className="mt-6 font-mono text-sm uppercase tracking-wider text-chicago">
          {dict.fair.eyebrow}
        </p>
        <h1
          className={`mt-2 max-w-[24ch] font-semibold leading-[1.1] ${
            meta.isCjk
              ? 'font-sans text-[clamp(1.75rem,4.2vw,2.85rem)]'
              : 'font-serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.05]'
          }`}
        >
          {dict.fair.title}
        </h1>
        <p
          className={`mt-4 max-w-[68ch] ${
            meta.isCjk
              ? 'text-lg leading-relaxed text-carbon/90 sm:text-xl'
              : 'font-serif text-xl italic leading-snug sm:text-2xl'
          }`}
        >
          {dict.fair.dek}
        </p>

        {nextFeria && nextFeriaDate && (
          <div className="mt-6 max-w-[68ch] border-l-4 border-chicago bg-pampa-surface p-4 sm:p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              {dict.fair.nextDateLabel}
            </p>
            <p className="mt-1 text-base font-semibold text-carbon">
              {nextFeriaDate} · 11:00–19:00 · {dict.fair.freeAdmission}
            </p>
            {nextFeriaLocalized?.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-carbon/85">
                {nextFeriaLocalized.description}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-4 font-mono text-sm">
              {dec6Feria && (
                <a
                  href="#sunday-lineup"
                  className="font-semibold text-chicago underline underline-offset-4"
                >
                  {dict.fair.seeDec6Lineup}
                </a>
              )}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextFeria.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-chicago underline underline-offset-4"
              >
                {dict.fair.googleMaps}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href={guideHref(lang, 'agenda')}
                className="text-chicago underline underline-offset-4"
              >
                {dict.fair.fullWeekendAgenda}
              </Link>
            </div>
          </div>
        )}

        <figure className="mt-8 min-w-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
            <Image
              src={FOTOS.baile.src}
              alt="Feria de Mataderos, Buenos Aires"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 max-w-[75ch] font-mono text-sm leading-relaxed text-carbon/80">
            {dict.fair.photoPrefix}: {FOTOS.baile.author}, {FOTOS.baile.taken}.{' '}
            <a href={FOTOS.baile.sourceUrl} className="underline underline-offset-4">
              {dict.fair.sourceLabel}
            </a>{' '}
            ·{' '}
            <a href={FOTOS.baile.licenseUrl} className="underline underline-offset-4">
              {FOTOS.baile.license}
            </a>
          </figcaption>
        </figure>

        {/* Quick facts */}
        <aside
          aria-label={dict.fair.atAGlanceTitle}
          className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6"
        >
          <h2 className="font-mono text-base text-chicago">{dict.fair.atAGlanceTitle}</h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {dict.fair.atAGlanceRows.map((row) => (
              <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
                <dt className="font-semibold sm:col-span-4">{row.label}</dt>
                <dd className="sm:col-span-8">{row.value}</dd>
              </div>
            ))}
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
              <span>{dict.fair.dec6.eyebrow}</span>
            </div>
            <h2
              id="dec6-heading"
              className={`mt-2 font-semibold leading-tight text-carbon ${
                meta.isCjk
                  ? 'font-sans text-[clamp(1.4rem,3vw,2rem)]'
                  : 'font-serif text-[clamp(1.6rem,3.5vw,2.35rem)]'
              }`}
            >
              {dict.fair.dec6.title}
            </h2>
            <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-carbon/90 sm:text-lg">
              {dict.fair.dec6.intro}
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="border border-carbon/20 bg-pampa p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                  {dict.fair.dec6.artistsTitle}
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
                  {dict.fair.dec6.workshopsTitle}
                </p>
                <ul className="mt-3 space-y-2 text-base leading-relaxed text-carbon/90">
                  <li>
                    <strong>{dict.fair.dec6.workshopsBulletLabel}</strong>{' '}
                    {dict.fair.dec6.workshopsBulletBody}
                  </li>
                  <li>
                    <strong>{dict.fair.dec6.foodBulletLabel}</strong>{' '}
                    {dict.fair.dec6.foodBulletBody}
                  </li>
                  <li>
                    <strong>{dict.fair.dec6.saveDateLabel}</strong>{' '}
                    <Link
                      href={`/agenda#${dec6Feria.id}`}
                      className="font-semibold text-chicago underline underline-offset-4"
                    >
                      {dict.fair.dec6.downloadIcs}
                    </Link>{' '}
                    {dict.fair.dec6.orWord}{' '}
                    <Link
                      href="/notas/feria-de-mataderos-domingo-6-diciembre-2026"
                      hrefLang="es-AR"
                      className="text-chicago underline underline-offset-4"
                    >
                      {dict.fair.dec6.readSpanishReport}
                    </Link>
                    .
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                {dict.fair.dec6.flyersTitlePrefix} ({FERIA_2026_12_06_FLYERS.length})
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FERIA_2026_12_06_FLYERS.map((flyer) => {
                  const lbl = flyerLabels[flyer.src];
                  return (
                    <figure
                      key={flyer.src}
                      className="overflow-hidden border border-carbon/20 bg-pampa"
                    >
                      <div className="relative aspect-[3/4] w-full bg-chicago-dark">
                        <Image
                          src={flyer.src}
                          alt={`${lbl?.title ?? flyer.title} — Feria de Mataderos`}
                          fill
                          sizes="(max-width: 640px) 46vw, 240px"
                          quality={75}
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="border-t border-carbon/15 px-2.5 py-2 font-mono text-[11px] leading-tight text-carbon/85">
                        <span className="block truncate font-semibold text-chicago">
                          {lbl?.title ?? flyer.title}
                        </span>
                        <span className="block truncate text-carbon/65">
                          {lbl?.kicker ?? flyer.kicker}
                        </span>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
              <p className="mt-3 font-mono text-xs leading-relaxed text-carbon/75">
                {dict.fair.dec6.flyersCreditPrefix}{' '}
                <a
                  href={FERIA_2026_12_06_FLYERS[0].pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-chicago underline underline-offset-2"
                >
                  {dict.fair.dec6.flyersCreditLink}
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
                  {dict.fair.upcoming.eyebrow}
                </p>
                <h2
                  id="upcoming-fair-dates"
                  className="mt-1 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight"
                >
                  {dict.fair.upcoming.title}
                </h2>
              </div>
              <Link
                href={guideHref(lang, 'agenda')}
                className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-sm font-semibold text-chicago underline underline-offset-4"
              >
                <span>{dict.fair.upcoming.allWeekendEvents}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingFeriaDates.slice(0, 3).map((ev) => {
                const { startTs } = agendaTimestamps(ev);
                const loc = localizeAgendaItem(ev, lang);
                return (
                  <div
                    key={ev.id}
                    className="flex flex-col border border-carbon/25 bg-pampa-surface p-5"
                  >
                    <p className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{formatShortDate(startTs, meta.intlLocale)} · 11:00–19:00</span>
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-carbon">
                      {loc.title}
                    </h3>
                    {loc.description && (
                      <p className="mt-2 text-sm leading-relaxed text-carbon/85">
                        {loc.description}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap gap-3 pt-4 font-mono text-xs">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-chicago underline underline-offset-4"
                      >
                        <span>{dict.fair.upcoming.maps}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <Link
                        href={`/agenda#${ev.id}`}
                        className="text-chicago underline underline-offset-4"
                      >
                        {dict.fair.upcoming.detailsIcs}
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
                    <span>{dict.fair.upcoming.alberdiEyebrow}</span>
                  </p>
                  <p className="mt-1 font-serif text-lg font-semibold text-carbon">
                    {dict.fair.upcoming.alberdiTitle} (
                    {formatShortDate(agendaTimestamps(nextAlberdiFair).startTs, meta.intlLocale)} ·
                    10:00–20:00 · {dict.fair.upcoming.alberdiFree})
                  </p>
                  <p className="mt-1 text-sm text-carbon/85">{dict.fair.upcoming.alberdiBody}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextAlberdiFair.mapsQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[4px] border border-carbon px-4 font-mono text-xs font-semibold uppercase tracking-wider text-carbon color-field hover:bg-carbon hover:text-pampa"
                >
                  <span>{dict.fair.upcoming.alberdiMapBtn}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </section>
        )}

        {/* Body */}
        <div className="mt-10 max-w-[68ch] space-y-5 text-lg leading-relaxed sm:text-xl">
          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.fair.body.diffTitle}
          </h2>
          <p>{dict.fair.body.diffP1}</p>
          <p>{dict.fair.body.diffP2}</p>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.fair.body.getThereTitle}
          </h2>
          <p>{dict.fair.body.getThereIntro}</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>{dict.fair.body.taxiTitle}</strong> {dict.fair.body.taxiBody}
            </li>
            <li>
              <strong>{dict.fair.body.busTitle}</strong> {dict.fair.body.busBody}
            </li>
          </ul>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.fair.body.eatTitle}
          </h2>
          <p>{dict.fair.body.eatIntro}</p>
          <ul className="list-disc space-y-2 pl-6">
            {dict.fair.body.eatItems.map((item) => (
              <li key={item.label}>
                <strong>{item.label}</strong> {item.text}
              </li>
            ))}
          </ul>

          <figure className="my-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={FOTOS.sortija.src}
                alt="Corrida de sortija, Feria de Mataderos"
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-sm leading-relaxed text-carbon/80">
              {dict.fair.body.sortijaCaptionPrefix}: {FOTOS.sortija.author}, {FOTOS.sortija.taken} (
              {FOTOS.sortija.license}).
            </figcaption>
          </figure>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.fair.body.folkloreTitle}
          </h2>
          <p>{dict.fair.body.folkloreBody}</p>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.fair.body.craftsTitle}
          </h2>
          <p>{dict.fair.body.craftsBody}</p>
        </div>

        {/* Next guide CTA */}
        <div className="mt-10 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago">
            {dict.fair.nextGuideEyebrow}
          </p>
          <p className="mt-2 font-serif text-xl font-semibold">{dict.fair.nextGuideTitle}</p>
          <p className="mt-1.5 text-base text-carbon/85">{dict.fair.nextGuideBody}</p>
          <div className="mt-4">
            <Link
              href={guideHref(lang, 'things-to-do')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>{dict.fair.nextGuideCta}</span>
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
            {dict.fair.faqTitle}
          </h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {dict.fair.faqs.map((faq) => (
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
            {dict.fair.sourcesTitle}
          </h2>
          <ul className="mt-4 space-y-2 text-base leading-snug">
            <li>
              <a
                href="https://buenosaires.gob.ar/cultura/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                {dict.fair.sourceGcba}
              </a>
            </li>
            <li>
              <a
                href="https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                {dict.fair.sourceTourism}
              </a>
            </li>
          </ul>
        </section>
      </article>
    </GuideFrame>
  );
}
