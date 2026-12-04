import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Ticket } from 'lucide-react';
import { EnFrame } from '@/components/en/EnFrame';
import {
  agendaStatus,
  agendaTimestamps,
  baWeekendWindow,
  BA_TZ,
  formatBaTime
} from '@/lib/agenda';
import {
  isTouristAgendaItem,
  type AgendaItem,
  type EventCategory
} from '@/lib/agenda-data';
import { resolveAgendaPhoto } from '@/components/agenda/AgendaThumb';
import { portalUrl } from '@/lib/contact';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

const CATEGORY_EN: Record<EventCategory, string> = {
  Feria: 'Sunday Fair',
  Cultura: 'Culture & Music',
  Comercio: 'Local Markets',
  Comunidad: 'Community'
};

export const metadata: Metadata = {
  title: 'Mataderos Weekend Agenda: Fair, Music & Events · Mataderos.ar',
  description:
    'Verified weekend events in Mataderos, Buenos Aires: Feria de Mataderos, live music, folk shows, theater at Cine Teatro El Plata and free local activities.',
  alternates: {
    canonical: portalUrl('/en/agenda'),
    languages: {
      'es-AR': portalUrl('/agenda'),
      en: portalUrl('/en/agenda'),
      'x-default': portalUrl('/agenda')
    }
  },
  openGraph: {
    title: 'Mataderos Weekend Agenda · Buenos Aires Events',
    description:
      'Verified weekend highlights in Mataderos: Feria de Mataderos, live music, theater and free cultural activities with dates and Google Maps links.',
    url: portalUrl('/en/agenda'),
    siteName: PORTAL_SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/notas/baile-feria.jpg',
        width: 1200,
        height: 800,
        alt: 'Weekend events and Feria de Mataderos in Buenos Aires'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mataderos Weekend Agenda: Fair, Music & Events',
    description:
      'Verified weekend events in Mataderos, Buenos Aires: Feria de Mataderos, live music, theater and free local activities.',
    images: ['/notas/baile-feria.jpg']
  }
};

function formatEnDay(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

function formatEnShortDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    month: 'short',
    day: 'numeric'
  }).format(new Date(ts));
}

function formatEnWeekday(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'short'
  }).format(new Date(ts));
}

function formatEnWeekendRange(startTs: number, endTs: number): string {
  const start = formatEnShortDate(startTs);
  const end = formatEnShortDate(endTs);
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
  showPhoto,
  extraDatesNote
}: {
  item: AgendaItem;
  now: number;
  showPhoto: boolean;
  extraDatesNote?: string;
}) {
  const status = agendaStatus(item, now);
  const { startTs } = agendaTimestamps(item);
  const photo = showPhoto ? resolveAgendaPhoto(item) : undefined;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.mapsQuery)}`;
  const whenLabel =
    status === 'in-progress'
      ? `In progress · ${formatEnDay(startTs)}`
      : `${formatEnDay(startTs)} · ${formatBaTime(startTs)} hs`;
  const displayTitle = item.titleEn ?? item.title;
  const displayPrice = item.priceLabelEn ?? (item.isFree ? 'Free admission' : item.priceLabel);

  return (
    <article className="flex flex-col border border-carbon/30 bg-pampa-surface">
      {photo ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
          <Image
            src={photo.src}
            alt={displayTitle}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 48vw, 32vw"
            className="object-cover"
            style={{ objectPosition: photo.objectPosition ?? 'center' }}
          />
          <span className="absolute left-0 top-0 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
            {CATEGORY_EN[item.category]}
          </span>
          {item.isFree && (
            <span className="absolute right-0 top-0 bg-carbon/90 px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
              Free entry
            </span>
          )}
        </div>
      ) : (
        <div className="relative flex aspect-[16/9] w-full flex-col justify-end overflow-hidden border-b border-carbon/20 bg-carbon p-5 text-pampa">
          <span className="absolute left-0 top-0 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
            {CATEGORY_EN[item.category]}
          </span>
          {item.isFree && (
            <span className="absolute right-0 top-0 border-b border-l border-pampa/25 bg-carbon px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
              Free entry
            </span>
          )}
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/75">
            {formatEnWeekday(startTs)} · {formatBaTime(startTs)} hs
          </p>
          <p className="mt-1 font-display text-4xl font-semibold uppercase leading-none tracking-tight text-pampa">
            {formatEnShortDate(startTs)}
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
          {displayTitle}
        </h3>

        {item.descriptionEn && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-carbon/85">
            {item.descriptionEn}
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
          <span>{displayPrice}</span>
        </p>

        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[4px] bg-chicago px-3.5 text-sm font-semibold text-pampa color-field hover:bg-chicago-dark"
          >
            <span>Maps</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <Link
            href={`/agenda#${item.id}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-[4px] border border-carbon/40 px-3.5 text-sm font-semibold text-carbon color-field hover:border-carbon hover:bg-carbon hover:text-pampa"
          >
            <span>Details &amp; .ics</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function EnglishAgendaPage() {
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

  // Group recurring series (fairs and multi-day venue showcases) into one card
  // listing their extra dates, while keeping distinct concerts/artists separate.
  const RECURRING_SERIES_VENUES = new Set(['feria', 'parque-alberdi', 'macedonio']);
  const upcomingGroups = new Map<string, AgendaItem[]>();
  for (const item of upcomingPool) {
    const key = RECURRING_SERIES_VENUES.has(item.venueId) ? item.venueId : item.id;
    const group = upcomingGroups.get(key) ?? [];
    group.push(item);
    upcomingGroups.set(key, group);
  }

  // Enforce a strict no-duplicate-photo rule across the entire /en/agenda page:
  // each photo URL is shown at most once; any fallback without a unique photo
  // uses the typographic editorial date-poster header.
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
            .map((e) => formatEnDay(agendaTimestamps(e).startTs))
            .join(' · ');
          extraDatesNote = `Also on: ${formatted}`;
        } else {
          extraDatesNote = `+${rest.length} more upcoming dates at this venue`;
        }
      }
      return {
        item: primary,
        showPhoto: claimPhoto(primary),
        extraDatesNote
      };
    });

  const rangeLabel = formatEnWeekendRange(weekendWindow.startTs, weekendWindow.endTs);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Mataderos Weekend Agenda · Buenos Aires Events',
        description:
          'Verified weekend events in Mataderos, Buenos Aires: Feria de Mataderos, live music, folk shows, theater and free local activities.',
        url: portalUrl('/en/agenda'),
        inLanguage: 'en',
        isPartOf: { '@id': portalUrl('/#website') }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mataderos.ar', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'English Guide', item: portalUrl('/en') },
          { '@type': 'ListItem', position: 3, name: 'Weekend Agenda', item: portalUrl('/en/agenda') }
        ]
      }
    ]
  };

  return (
    <EnFrame activePath="/en/agenda" esHref="/agenda">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section
        data-surface="dark"
        className="border-b-4 border-chicago bg-carbon text-pampa"
      >
        <div className="editorial-container py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="font-mono text-sm text-pampa/80">
            <Link href="/en" className="underline underline-offset-4 hover:text-pampa">
              Visit Mataderos
            </Link>
            <span className="mx-2 text-pampa/45" aria-hidden="true">
              /
            </span>
            <span className="text-pampa">Weekend Agenda</span>
          </nav>

          <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em] text-pampa/80 sm:text-sm">
            Verified Local Calendar · Buenos Aires (ART, UTC-3)
          </p>
          <h1 className="mt-2 max-w-[16ch] font-display text-[clamp(2.5rem,7vw,4.75rem)] font-semibold uppercase leading-[0.9] text-pampa">
            This Weekend in Mataderos
          </h1>
          <p className="mt-4 max-w-[58ch] font-serif text-lg italic leading-snug text-pampa/90 sm:text-2xl">
            Curated weekend highlights ({rangeLabel}): Feria de Mataderos, live music, theater and
            neighborhood events — each checked against primary local sources.
          </p>
          <p className="mt-3 max-w-[64ch] font-mono text-xs text-pampa/75 sm:text-sm">
            All times in Argentina Time (ART, UTC-3). Tap Maps for directions or Details &amp; .ics
            to save any event to your calendar.
          </p>
        </div>
      </section>

      {/* This weekend highlights */}
      <section aria-labelledby="weekend-heading" className="border-b border-carbon/20 bg-pampa py-10 sm:py-14">
        <div className="editorial-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
                Fri–Sun · {rangeLabel}
              </p>
              <h2
                id="weekend-heading"
                className="mt-1 font-display text-[clamp(1.85rem,4.5vw,3.25rem)] font-semibold uppercase leading-[0.95]"
              >
                Weekend Highlights ({weekendCards.length})
              </h2>
            </div>
            <Link
              href="/en/fair"
              className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-chicago underline underline-offset-4"
            >
              <span>Feria de Mataderos visitor tips</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          {weekendCards.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {weekendCards.map(({ item, showPhoto }) => (
                <EventCard key={item.id} item={item} now={now} showPhoto={showPhoto} />
              ))}
            </div>
          ) : (
            <div className="mt-6 border border-carbon/25 bg-pampa-surface p-6">
              <p className="text-lg text-carbon/90">
                No specific weekend events are scheduled yet for this window. Check upcoming dates
                below or browse the{' '}
                <Link href="/agenda" className="text-chicago underline underline-offset-4">
                  full Spanish agenda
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
              Coming up next
            </p>
            <h2
              id="upcoming-heading"
              className="mt-1 font-display text-[clamp(1.75rem,4vw,2.75rem)] font-semibold uppercase leading-[0.95]"
            >
              Upcoming highlights in Mataderos
            </h2>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingCards.map(({ item, showPhoto, extraDatesNote }) => (
                <EventCard
                  key={item.id}
                  item={item}
                  now={now}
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
              Full interactive calendar
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold">
              Need filters by venue, free entry or .ics downloads?
            </h2>
            <p className="mt-2 text-base text-carbon/85">
              Our complete Spanish agenda includes all 50+ verified dates, venue filters and direct
              calendar downloads.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/agenda"
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>Open Full Agenda (ES)</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href="/en/things-to-do"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-carbon px-5 font-semibold text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              Sunday Itinerary
            </Link>
          </div>
        </div>
      </section>
    </EnFrame>
  );
}
