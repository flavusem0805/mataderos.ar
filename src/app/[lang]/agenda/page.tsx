import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react';
import { resolveAgendaPhoto } from '@/components/agenda/AgendaThumb';
import { GuideFrame } from '@/components/i18n/GuideFrame';
import {
  agendaStatus,
  agendaTimestamps,
  baWeekendWindow,
  BA_TZ,
  formatBaTime
} from '@/lib/agenda';
import { isTouristAgendaItem, type AgendaItem } from '@/lib/agenda-data';
import { portalUrl } from '@/lib/contact';
import {
  TOURIST_LANGS,
  alternatesForSection,
  getGuideDictionary,
  getLangMeta,
  guideHref,
  isTouristLang,
  localizeAgendaItem,
  ogAlternateLocales,
  type GuideDictionary,
  type TouristLang
} from '@/lib/i18n';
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
  const url = portalUrl(guideHref(lang, 'agenda'));

  return {
    title: dict.agenda.metaTitle,
    description: dict.agenda.metaDescription,
    alternates: {
      canonical: url,
      languages: alternatesForSection('agenda')
    },
    openGraph: {
      title: dict.agenda.ogTitle,
      description: dict.agenda.ogDescription,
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
      title: dict.agenda.ogTitle,
      description: dict.agenda.ogDescription,
      images: ['/notas/baile-feria.jpg']
    }
  };
}

function formatDay(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

function formatShortDate(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

function formatWeekday(ts: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: BA_TZ,
    weekday: 'short'
  }).format(new Date(ts));
}

function formatWeekendRange(startTs: number, endTs: number, locale: string): string {
  const start = formatShortDate(startTs, locale);
  const end = formatShortDate(endTs, locale);
  return start === end ? start : `${start} – ${end}`;
}

interface AgendaCardEntry {
  item: AgendaItem;
  showPhoto: boolean;
  extraDatesNote?: string;
}

function EventCard({
  item,
  now,
  lang,
  dict,
  intlLocale,
  showPhoto,
  extraDatesNote
}: {
  item: AgendaItem;
  now: number;
  lang: TouristLang;
  dict: GuideDictionary;
  intlLocale: string;
  showPhoto: boolean;
  extraDatesNote?: string;
}) {
  const status = agendaStatus(item, now);
  const { startTs } = agendaTimestamps(item);
  const photo = showPhoto ? resolveAgendaPhoto(item) : undefined;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.mapsQuery)}`;
  const whenLabel =
    status === 'in-progress'
      ? `${dict.agenda.inProgressPrefix} · ${formatDay(startTs, intlLocale)}`
      : `${formatDay(startTs, intlLocale)} · ${formatBaTime(startTs)} hs`;

  const localized = localizeAgendaItem(item, lang);

  return (
    <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
      {photo ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
          <Image
            src={photo.src}
            alt={localized.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 48vw, 32vw"
            className="object-cover"
            style={{ objectPosition: photo.objectPosition ?? 'center' }}
          />
          <span className="absolute left-0 top-0 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
            {dict.agenda.categories[item.category]}
          </span>
          {item.isFree && (
            <span className="absolute right-0 top-0 bg-carbon/90 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
              {dict.agenda.freeEntryBadge}
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex aspect-[16/9] w-full flex-col justify-end overflow-hidden border-b border-carbon/20 bg-carbon p-5 text-pampa">
          <span className="absolute left-0 top-0 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
            {dict.agenda.categories[item.category]}
          </span>
          {item.isFree && (
            <span className="absolute right-0 top-0 border-b border-l border-pampa/25 bg-carbon px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
              {dict.agenda.freeEntryBadge}
            </span>
          )}
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/75">
            {formatWeekday(startTs, intlLocale)} · {formatBaTime(startTs)} hs
          </p>
          <p className="mt-1 font-display text-4xl font-semibold uppercase leading-none tracking-tight text-pampa">
            {formatShortDate(startTs, intlLocale)}
          </p>
          <p className="mt-2 truncate font-serif text-sm italic text-pampa/85">
            {item.venueName}
          </p>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-wider text-chicago">
          <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{whenLabel}</span>
        </div>

        <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-carbon">
          {localized.title}
        </h3>

        {localized.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-carbon/85">
            {localized.description}
          </p>
        )}

        {extraDatesNote && (
          <p className="mt-2.5 border-l-2 border-chicago pl-2.5 font-mono text-xs text-carbon/80">
            {extraDatesNote}
          </p>
        )}

        <p className="mt-2.5 flex items-start gap-1.5 text-sm font-medium text-carbon/90">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
          <span>
            {item.venueName} · {item.place}
          </span>
        </p>

        <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-carbon/75">
          <Ticket className="h-3.5 w-3.5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
          <span>{localized.priceLabel}</span>
        </p>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-chicago px-3.5 text-sm font-semibold text-pampa color-field hover:bg-chicago-dark"
          >
            <span>{dict.agenda.mapsBtn}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <Link
            href={`/agenda#${item.id}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-carbon/40 px-3.5 text-sm font-semibold text-carbon color-field hover:border-carbon hover:bg-carbon hover:text-pampa"
          >
            <span>{dict.agenda.detailsBtn}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function LocalizedAgendaPage({ params }: LangPageProps) {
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
    .sort((a, b) => {
      const aFeria = a.category === 'Feria' ? 1 : 0;
      const bFeria = b.category === 'Feria' ? 1 : 0;
      if (aFeria !== bFeria) return bFeria - aFeria;
      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    });

  const weekendItems = confirmedActive.filter((item) => {
    const { startTs, endTs } = agendaTimestamps(item);
    return startTs <= weekendWindow.endTs && endTs >= weekendWindow.startTs;
  });

  const weekendIds = new Set(weekendItems.map((i) => i.id));
  const upcomingPool = confirmedActive.filter((item) => !weekendIds.has(item.id));

  // Group recurring series (fairs and multi-day showcases) into one card listing
  // their extra dates, while keeping distinct concerts/artists separate.
  const RECURRING_SERIES_VENUES = new Set(['feria', 'parque-alberdi', 'macedonio']);
  const upcomingGroups = new Map<string, AgendaItem[]>();
  for (const item of upcomingPool) {
    const key = RECURRING_SERIES_VENUES.has(item.venueId) ? item.venueId : item.id;
    const group = upcomingGroups.get(key) ?? [];
    group.push(item);
    upcomingGroups.set(key, group);
  }

  // Strict no-duplicate-photo rule across the entire localized agenda page.
  const usedPhotoSrcs = new Set<string>();
  const claimPhoto = (item: AgendaItem): boolean => {
    const src = resolveAgendaPhoto(item)?.src;
    if (!src || usedPhotoSrcs.has(src)) return false;
    usedPhotoSrcs.add(src);
    return true;
  };

  const weekendCards: AgendaCardEntry[] = weekendItems.map((item) => ({
    item,
    showPhoto: claimPhoto(item)
  }));

  const upcomingCards: AgendaCardEntry[] = Array.from(upcomingGroups.values())
    .slice(0, 9)
    .map((group) => {
      const [primary, ...rest] = group;
      let extraDatesNote: string | undefined;
      if (rest.length > 0) {
        if (rest.length <= 3) {
          const formatted = rest
            .map((e) => formatDay(agendaTimestamps(e).startTs, meta.intlLocale))
            .join(' · ');
          extraDatesNote = `${dict.agenda.alsoOnPrefix} ${formatted}`;
        } else {
          extraDatesNote = dict.agenda.moreDatesAtVenue(rest.length);
        }
      }
      return {
        item: primary,
        showPhoto: claimPhoto(primary),
        extraDatesNote
      };
    });

  const rangeLabel = formatWeekendRange(weekendWindow.startTs, weekendWindow.endTs, meta.intlLocale);
  const pageUrl = portalUrl(guideHref(lang, 'agenda'));
  const displayClass = meta.isCjk
    ? 'font-sans font-bold leading-[1.15] tracking-tight'
    : 'font-display font-semibold uppercase leading-[0.9]';
  const sectionHeadingClass = meta.isCjk
    ? 'font-sans font-bold leading-[1.2] tracking-tight'
    : 'font-display font-semibold uppercase leading-[0.95]';

  const eventSchemas = weekendCards.slice(0, 8).map(({ item }) => {
    const loc = localizeAgendaItem(item, lang);
    const photo = resolveAgendaPhoto(item);
    return {
      '@type': 'Event',
      name: loc.title,
      description: loc.description ?? item.description,
      startDate: item.startsAt,
      endDate: item.endsAt,
      inLanguage: meta.hrefLang,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      isAccessibleForFree: item.isFree,
      image: [photo ? portalUrl(photo.src) : portalUrl('/notas/baile-feria.jpg')],
      location: {
        '@type': 'Place',
        name: item.venueName,
        address: {
          '@type': 'PostalAddress',
          streetAddress: item.place,
          addressLocality: item.barrio,
          addressRegion: 'Ciudad Autónoma de Buenos Aires',
          addressCountry: 'AR'
        }
      },
      organizer: {
        '@type': 'Organization',
        name: item.source?.label || item.venueName,
        ...(item.source?.url ? { url: item.source.url } : {})
      },
      ...(item.isFree
        ? {
            offers: {
              '@type': 'Offer',
              price: 0,
              priceCurrency: 'ARS',
              availability: 'https://schema.org/InStock',
              url: pageUrl
            }
          }
        : {}),
      url: portalUrl(`/agenda#${item.id}`)
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: dict.agenda.ogTitle,
        description: dict.agenda.metaDescription,
        url: pageUrl,
        inLanguage: meta.hrefLang,
        isPartOf: { '@id': portalUrl('/#website') }
      },
      ...eventSchemas,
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
          { '@type': 'ListItem', position: 3, name: dict.agenda.breadcrumbCurrent, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <GuideFrame lang={lang} section="agenda">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section data-surface="dark" className="border-b-4 border-chicago bg-carbon text-pampa">
        <div className="editorial-container py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="font-mono text-sm text-pampa/80">
            <Link
              href={guideHref(lang, 'home')}
              className="underline underline-offset-4 hover:text-pampa"
            >
              {dict.frame.footer.visit}
            </Link>
            <span className="mx-2 text-pampa/45" aria-hidden="true">
              /
            </span>
            <span className="text-pampa">{dict.agenda.breadcrumbCurrent}</span>
          </nav>

          <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-pampa/80 sm:text-sm">
            {dict.agenda.eyebrow}
          </p>
          <h1
            className={`mt-2 max-w-[18ch] text-pampa ${displayClass} ${
              meta.isCjk
                ? 'text-[clamp(2rem,5vw,3.4rem)]'
                : 'text-[clamp(2.5rem,7vw,4.75rem)]'
            }`}
          >
            {dict.agenda.title}
          </h1>
          <p
            className={`mt-4 max-w-[58ch] text-pampa/90 ${
              meta.isCjk
                ? 'text-base leading-relaxed sm:text-xl'
                : 'font-serif text-lg italic leading-snug sm:text-2xl'
            }`}
          >
            {dict.agenda.dekPrefix} ({rangeLabel}): {dict.agenda.dekSuffix}
          </p>
          <p className="mt-3 max-w-[64ch] font-mono text-xs text-pampa/75 sm:text-sm">
            {dict.agenda.subNote}
          </p>
        </div>
      </section>

      {/* This weekend highlights */}
      <section aria-labelledby="weekend-heading" className="border-b border-carbon/20 bg-pampa py-10 sm:py-14">
        <div className="editorial-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
                {dict.agenda.friSunPrefix} · {rangeLabel}
              </p>
              <h2
                id="weekend-heading"
                className={`mt-1 ${sectionHeadingClass} ${
                  meta.isCjk
                    ? 'text-[clamp(1.5rem,3.5vw,2.4rem)]'
                    : 'text-[clamp(1.85rem,4.5vw,3.25rem)]'
                }`}
              >
                {dict.agenda.weekendHeading} ({weekendCards.length})
              </h2>
            </div>
            <Link
              href={guideHref(lang, 'fair')}
              className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-chicago underline underline-offset-4"
            >
              <span>{dict.agenda.fairTipsLink}</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {weekendCards.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {weekendCards.map(({ item, showPhoto }) => (
                <EventCard
                  key={item.id}
                  item={item}
                  now={now}
                  lang={lang}
                  dict={dict}
                  intlLocale={meta.intlLocale}
                  showPhoto={showPhoto}
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 border border-carbon/25 bg-pampa-surface p-6">
              <p className="text-lg text-carbon/90">
                {dict.agenda.emptyWeekendBeforeLink}
                <Link href="/agenda" className="text-chicago underline underline-offset-4">
                  {dict.agenda.emptyWeekendLinkText}
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Coming up next */}
      {upcomingCards.length > 0 && (
        <section
          aria-labelledby="upcoming-heading"
          className="border-b border-carbon/20 bg-pampa-deep py-10 sm:py-14"
        >
          <div className="editorial-container">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
              {dict.agenda.upcomingEyebrow}
            </p>
            <h2
              id="upcoming-heading"
              className={`mt-1 ${sectionHeadingClass} ${
                meta.isCjk
                  ? 'text-[clamp(1.4rem,3vw,2.15rem)]'
                  : 'text-[clamp(1.75rem,4vw,2.75rem)]'
              }`}
            >
              {dict.agenda.upcomingHeading}
            </h2>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingCards.map(({ item, showPhoto, extraDatesNote }) => (
                <EventCard
                  key={item.id}
                  item={item}
                  now={now}
                  lang={lang}
                  dict={dict}
                  intlLocale={meta.intlLocale}
                  showPhoto={showPhoto}
                  extraDatesNote={extraDatesNote}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Spanish Agenda CTA */}
      <section className="bg-pampa py-10 sm:py-12">
        <div className="editorial-container flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-wider text-chicago">
              {dict.agenda.fullCalendarEyebrow}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">
              {dict.agenda.fullCalendarTitle}
            </h2>
            <p className="mt-2 text-base text-carbon/85">{dict.agenda.fullCalendarBody}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/agenda"
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>{dict.agenda.openFullAgendaBtn}</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href={guideHref(lang, 'things-to-do')}
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              {dict.agenda.sundayItineraryBtn}
            </Link>
          </div>
        </div>
      </section>
    </GuideFrame>
  );
}
