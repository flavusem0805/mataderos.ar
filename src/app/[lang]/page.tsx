import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, CalendarDays, CloudRain, MapPin, Ticket } from 'lucide-react';
import { GuideFrame } from '@/components/i18n/GuideFrame';
import {
  agendaStatus,
  agendaTimestamps,
  baWeekendWindow,
  BA_TZ,
  formatBaTime
} from '@/lib/agenda';
import { isTouristAgendaItem } from '@/lib/agenda-data';
import { portalUrl } from '@/lib/contact';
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
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return TOURIST_LANGS.map((lang) => ({ lang }));
}

interface LangPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isTouristLang(lang)) return {};
  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
  const url = portalUrl(guideHref(lang, 'home'));

  return {
    title: dict.home.metaTitle,
    description: dict.home.metaDescription,
    alternates: {
      canonical: url,
      languages: alternatesForSection('home')
    },
    openGraph: {
      title: dict.home.ogTitle,
      description: dict.home.ogDescription,
      url,
      siteName: PORTAL_SITE_NAME,
      locale: meta.ogLocale,
      alternateLocale: ogAlternateLocales(lang),
      type: 'website',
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
      title: dict.home.ogTitle,
      description: dict.home.ogDescription,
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

function formatShortDay(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

export default async function LocalizedHomePage({ params }: LangPageProps) {
  const { lang } = await params;
  if (!isTouristLang(lang)) notFound();

  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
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

  const nextFeria = confirmedActive.find((item) => item.venueId === 'feria');
  const nextFeriaDate = nextFeria
    ? formatLongDate(agendaTimestamps(nextFeria).startTs, meta.intlLocale)
    : null;

  const weekendHighlights = confirmedActive
    .filter((item) => {
      const { startTs, endTs } = agendaTimestamps(item);
      return startTs <= weekendWindow.endTs && endTs >= weekendWindow.startTs;
    })
    .sort((a, b) => {
      const aFeria = a.venueId === 'feria' ? 1 : 0;
      const bFeria = b.venueId === 'feria' ? 1 : 0;
      if (aFeria !== bFeria) return bFeria - aFeria;
      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    })
    .slice(0, 4);

  const pageUrl = portalUrl(guideHref(lang, 'home'));
  const displayClass = meta.isCjk
    ? 'font-sans font-bold leading-[1.15] tracking-tight'
    : 'font-display font-semibold uppercase leading-[0.9] tracking-tight';
  const sectionHeadingClass = meta.isCjk
    ? 'font-sans font-bold leading-[1.2] tracking-tight'
    : 'font-display font-semibold uppercase leading-[0.95]';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: dict.home.ogTitle,
        description: dict.home.metaDescription,
        url: pageUrl,
        inLanguage: meta.hrefLang,
        isPartOf: { '@id': portalUrl('/#website') }
      },
      {
        '@type': 'TouristDestination',
        name: 'Mataderos, Buenos Aires',
        description: dict.home.ogDescription,
        url: pageUrl,
        inLanguage: meta.hrefLang,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -34.6579,
          longitude: -58.5008
        },
        touristType: ['Cultural tourism', 'Food tourism', 'Weekend visitors'],
        includesAttraction: [
          {
            '@type': 'TouristAttraction',
            name: 'Feria de Mataderos',
            url: portalUrl(guideHref(lang, 'fair'))
          },
          {
            '@type': 'TouristAttraction',
            name: 'La Recova & El Resero Historic District',
            url: portalUrl(guideHref(lang, 'things-to-do'))
          }
        ]
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mataderos.ar', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: dict.frame.breadcrumbGuideName, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <GuideFrame lang={lang} section="home">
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
              {dict.home.heroEyebrow}
            </p>
            <h1
              className={`mt-2 max-w-[16ch] text-pampa ${displayClass} ${
                meta.isCjk
                  ? 'text-[clamp(2rem,5vw,3.5rem)]'
                  : 'text-[clamp(2.75rem,7.5vw,5.25rem)]'
              }`}
            >
              {dict.home.heroTitle}
            </h1>
            <p
              className={`mt-4 max-w-[54ch] text-pampa/90 ${
                meta.isCjk
                  ? 'text-base leading-relaxed sm:text-xl'
                  : 'font-serif text-xl italic leading-snug sm:text-2xl'
              }`}
            >
              {dict.home.heroDek}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={guideHref(lang, 'fair')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-pampa px-5 font-semibold text-carbon color-field hover:bg-pampa-surface"
              >
                <span>{dict.home.ctaFair}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link
                href={guideHref(lang, 'things-to-do')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-pampa/55 px-5 font-semibold text-pampa color-field hover:bg-pampa hover:text-carbon"
              >
                <span>{dict.home.ctaThings}</span>
              </Link>
            </div>
          </div>

          <figure className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-pampa/30 bg-carbon">
              <Image
                src={FOTOS.baile.src}
                alt="Feria de Mataderos, Buenos Aires"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-xs text-pampa/75">
              {dict.home.photoCreditPrefix}: {FOTOS.baile.author} ({FOTOS.baile.license})
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Quick visitor facts bar */}
      <section aria-label={dict.home.quickFactsAria} className="border-b border-carbon/20 bg-pampa-surface">
        <div className="editorial-container grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                {dict.home.quickFacts.whenLabel}
              </p>
              <p className="mt-0.5 text-base font-semibold">{dict.home.quickFacts.whenTitle}</p>
              <p className="text-sm text-carbon/75">{dict.home.quickFacts.whenSub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Ticket className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                {dict.home.quickFacts.admissionLabel}
              </p>
              <p className="mt-0.5 text-base font-semibold">{dict.home.quickFacts.admissionTitle}</p>
              <p className="text-sm text-carbon/75">{dict.home.quickFacts.admissionSub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CloudRain className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                {dict.home.quickFacts.weatherLabel}
              </p>
              <p className="mt-0.5 text-base font-semibold">{dict.home.quickFacts.weatherTitle}</p>
              <p className="text-sm text-carbon/75">{dict.home.quickFacts.weatherSub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                {dict.home.quickFacts.locationLabel}
              </p>
              <p className="mt-0.5 text-base font-semibold">{dict.home.quickFacts.locationTitle}</p>
              <p className="text-sm text-carbon/75">{dict.home.quickFacts.locationSub}</p>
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
                    {dict.home.nextFairEyebrow}
                  </p>
                  <h2
                    id="next-fair-heading"
                    className={`mt-1.5 ${sectionHeadingClass} ${
                      meta.isCjk
                        ? 'text-[clamp(1.35rem,3vw,2.1rem)]'
                        : 'text-[clamp(1.75rem,3.5vw,2.75rem)]'
                    }`}
                  >
                    {nextFeriaDate} · 11:00–19:00
                  </h2>
                  <p className="mt-2.5 text-base leading-relaxed text-carbon/85 sm:text-lg">
                    {dict.home.nextFairBody}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextFeria.mapsQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
                  >
                    <span>{dict.home.openMaps}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                  <Link
                    href={guideHref(lang, 'agenda')}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-carbon px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
                  >
                    <span>{dict.home.fullWeekendAgenda}</span>
                  </Link>
                </div>
              </div>
            )}

            {weekendHighlights.length > 0 && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h3 className={`text-2xl sm:text-3xl ${sectionHeadingClass}`}>
                    {dict.home.weekendHighlightsTitle}
                  </h3>
                  <Link
                    href={guideHref(lang, 'agenda')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-sm font-semibold text-chicago underline underline-offset-4"
                  >
                    <span>{dict.home.seeAllWeekendEvents}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {weekendHighlights.map((item) => {
                    const { startTs } = agendaTimestamps(item);
                    const localized = localizeAgendaItem(item, lang);
                    return (
                      <li
                        key={item.id}
                        className="flex flex-col border border-carbon/25 bg-pampa-surface p-4"
                      >
                        <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                          {formatShortDay(startTs, meta.intlLocale)} · {formatBaTime(startTs)} hs
                        </p>
                        <p className="mt-1.5 font-serif text-lg font-semibold leading-snug text-carbon">
                          {localized.title}
                        </p>
                        <p className="mt-1 text-sm text-carbon/75">{item.venueName}</p>
                        <p className="mt-auto pt-3 font-mono text-xs font-semibold text-chicago">
                          {localized.priceLabel}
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
            {dict.home.guidesEyebrow}
          </p>
          <h2
            id="guides-heading"
            className={`mt-1 ${sectionHeadingClass} ${
              meta.isCjk ? 'text-[clamp(1.6rem,4vw,2.6rem)]' : 'text-[clamp(2rem,5vw,3.5rem)]'
            }`}
          >
            {dict.home.guidesTitle}
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                <Image
                  src={FOTOS.gauchos.src}
                  alt="Feria de Mataderos, Buenos Aires"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                  {dict.home.fairCardEyebrow}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
                  {dict.home.fairCardTitle}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-carbon/85">
                  {dict.home.fairCardBody}
                </p>
                <div className="mt-auto pt-5">
                  <Link
                    href={guideHref(lang, 'fair')}
                    className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                  >
                    <span>{dict.home.fairCardCta}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                <Image
                  src={FOTOS.frente.src}
                  alt="La Recova, Mataderos, Buenos Aires"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                  {dict.home.thingsCardEyebrow}
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold leading-tight sm:text-3xl">
                  {dict.home.thingsCardTitle}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-carbon/85">
                  {dict.home.thingsCardBody}
                </p>
                <div className="mt-auto pt-5">
                  <Link
                    href={guideHref(lang, 'things-to-do')}
                    className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                  >
                    <span>{dict.home.thingsCardCta}</span>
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
              {dict.home.aboutEyebrow}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">{dict.home.aboutTitle}</h2>
            <p className="mt-2 text-base leading-relaxed text-carbon/85">{dict.home.aboutBody}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/agenda"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon bg-pampa-surface px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              {dict.home.aboutAgendaCta}
            </Link>
            <Link
              href="/"
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon/35 px-5 font-semibold text-carbon color-field hover:border-carbon"
            >
              {dict.home.aboutSpanishCta}
            </Link>
          </div>
        </div>
      </section>
    </GuideFrame>
  );
}
