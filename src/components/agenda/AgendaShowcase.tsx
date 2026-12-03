'use client';

import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  Ticket
} from 'lucide-react';
import type { AgendaItem } from '@/lib/agenda-data';
import { formatBaDayMonth, formatBaTime, type AgendaStatus } from '@/lib/agenda';
import { resolveAgendaPhoto } from '@/components/agenda/AgendaThumb';

export interface ShowcaseAgendaEntry {
  item: AgendaItem;
  startTs: number;
  endTs: number;
  status: AgendaStatus;
}

/**
 * Selecciona 1 destacado protagonista para el Hero y hasta 3 destacados
 * diversos por venir (sin repetir sede). Prioriza eventos `featured: true`
 * y completa automáticamente en orden cronológico cuando esas fechas pasan.
 */
export function pickAgendaHighlights(resolvedAll: ShowcaseAgendaEntry[]): {
  lead: ShowcaseAgendaEntry | null;
  secondary: ShowcaseAgendaEntry[];
} {
  const upcoming = resolvedAll
    .filter((entry) => entry.status === 'upcoming')
    .sort((a, b) => a.startTs - b.startTs);
  const pool =
    upcoming.length > 0
      ? upcoming
      : resolvedAll
          .filter((entry) => entry.status !== 'past')
          .sort((a, b) => a.startTs - b.startTs);

  if (pool.length === 0) return { lead: null, secondary: [] };

  const featuredPool = pool.filter((entry) => entry.item.featured);

  const upcomingFeria = featuredPool.find(
    (entry) =>
      entry.item.category === 'Feria' &&
      entry.startTs - pool[0].startTs <= 10 * 24 * 60 * 60 * 1000
  );

  // Dejamos la Feria destacada para el primer lugar de "Destacados por venir"
  // y elegimos otro evento destacado para la tarjeta protagonista del Hero sin repetir sede.
  const lead =
    (upcomingFeria
      ? featuredPool.find((entry) => entry.item.venueId !== upcomingFeria.item.venueId)
      : undefined) ??
    featuredPool[0] ??
    pool.find((entry) => !entry.item.isMultiDay) ??
    pool[0];

  const picked: ShowcaseAgendaEntry[] = [];
  const usedVenues = new Set<string>([lead.item.venueId]);
  const usedIds = new Set<string>([lead.item.id]);

  const tryAdd = (candidates: ShowcaseAgendaEntry[], distinctVenue: boolean) => {
    for (const entry of candidates) {
      if (picked.length >= 3) break;
      if (usedIds.has(entry.item.id)) continue;
      if (distinctVenue && usedVenues.has(entry.item.venueId)) continue;
      usedIds.add(entry.item.id);
      usedVenues.add(entry.item.venueId);
      picked.push(entry);
    }
  };

  if (upcomingFeria) tryAdd([upcomingFeria], true);
  tryAdd(featuredPool, true);
  tryAdd(
    pool.filter((entry) => !entry.item.isMultiDay),
    true
  );
  tryAdd(pool, true);
  tryAdd(pool, false);

  return { lead, secondary: picked };
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollRail(container: HTMLDivElement | null, direction: -1 | 1) {
  if (!container) return;
  const card = container.querySelector<HTMLElement>('[data-highlight-card]');
  const styles = window.getComputedStyle(container);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0;
  const delta = (card?.getBoundingClientRect().width ?? container.clientWidth * 0.8) + gap;
  container.scrollBy({
    left: direction * delta,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
  });
}

export function AgendaHero({
  lead,
  activeCount,
  weekendCount,
  freeCount,
  inProgressCount,
  weekendMode = false,
  weekendOnly,
  freeOnly,
  onOpenEvent,
  onExploreAll,
  onFilterWeekend,
  onFilterFree
}: {
  lead: ShowcaseAgendaEntry | null;
  activeCount: number;
  weekendCount: number;
  freeCount: number;
  inProgressCount: number;
  weekendMode?: boolean;
  weekendOnly: boolean;
  freeOnly: boolean;
  onOpenEvent: (id: string) => void;
  onExploreAll: () => void;
  onFilterWeekend: () => void;
  onFilterFree: () => void;
}) {
  const leadPhoto = lead ? resolveAgendaPhoto(lead.item) : undefined;
  const leadDm = lead ? formatBaDayMonth(lead.startTs) : null;

  return (
    <section
      aria-labelledby="agenda-hero-titulo"
      data-surface="dark"
      data-mode={weekendMode ? 'finde' : 'semana'}
      className={`grain-surface relative overflow-hidden border-b-4 bg-carbon text-pampa ${
        weekendMode ? 'border-ladrillo' : 'border-chicago'
      }`}
    >
      {/* Fondo fotográfico atmosférico con movimiento ambiental suave (GPU) */}
      {leadPhoto && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="agenda-hero-ambient relative h-full w-full opacity-[0.22]">
            <Image
              src={leadPhoto.src}
              alt=""
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 520px"
              quality={70}
              className="object-cover blur-[3px]"
              style={{ objectPosition: leadPhoto.objectPosition ?? 'center' }}
            />
          </div>
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgb(28 28 28 / 0.94) 0%, rgb(28 28 28 / 0.82) 52%, rgb(28 28 28 / 0.72) 100%)'
            }}
          />
          {weekendMode && (
            <div
              className="weekend-hero-glow absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 65% 65% at 15% 85%, rgb(181 80 45 / 0.32) 0%, transparent 72%)'
              }}
            />
          )}
        </div>
      )}

      <div className="editorial-container relative z-10 py-6 sm:py-10 lg:py-12">
        <nav aria-label="Miga de pan" className="hidden font-mono text-sm text-pampa/80 sm:block">
          <Link href="/" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-pampa">
            Inicio
          </Link>
          <span className="mx-2 text-pampa/45" aria-hidden="true">
            /
          </span>
          <span className="text-pampa">Agenda</span>
        </nav>

        <div className="mt-1 grid items-end gap-7 lg:mt-3 lg:grid-cols-12 lg:gap-10">
          {/* Columna editorial izquierda */}
          <div className="min-w-0 lg:col-span-7">
            {weekendMode ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="weekend-badge-shimmer inline-flex items-center gap-1.5 border border-pampa/40 bg-ladrillo-dark px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-pampa">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  Modo Finde activo
                </span>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/85 sm:text-sm">
                  Cartelera verificada
                </p>
              </div>
            ) : (
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/85 sm:text-sm">
                Cartelera verificada · Diciembre 2026 y verano 2027
              </p>
            )}
            <h1
              id="agenda-hero-titulo"
              className="mt-2 font-display text-[clamp(2.75rem,7.2vw,4.85rem)] font-semibold uppercase leading-[0.89] tracking-[-0.015em] text-pampa"
            >
              Agenda de Mataderos
            </h1>
            <p className="mt-3 max-w-[54ch] font-serif text-lg italic leading-snug text-pampa/90 sm:mt-4 sm:text-2xl">
              Feria, teatro independiente, clubes, música en vivo y operativos gratuitos — todo con fecha, dirección y fuente.
            </p>

            {/* Libro editorial de cifras vivas */}
            <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-pampa/20 py-3.5 sm:mt-6 sm:max-w-lg">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-pampa/80 sm:text-xs">
                  Próximas
                </dt>
                <dd className="mt-0.5 font-display text-3xl font-semibold leading-none tabular-nums text-pampa sm:text-4xl">
                  {activeCount}
                </dd>
              </div>
              <div className="border-l border-pampa/20 pl-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-pampa/80 sm:text-xs">
                  Este finde
                </dt>
                <dd className="mt-0.5 font-display text-3xl font-semibold leading-none tabular-nums text-pampa sm:text-4xl">
                  {weekendCount}
                </dd>
              </div>
              <div className="border-l border-pampa/20 pl-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-pampa/80 sm:text-xs">
                  Gratis
                </dt>
                <dd className="mt-0.5 font-display text-3xl font-semibold leading-none tabular-nums text-pampa sm:text-4xl">
                  {freeCount}
                </dd>
              </div>
            </dl>

            {/* Acciones directas */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-6">
              <button
                type="button"
                onClick={onExploreAll}
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-pampa px-4 text-sm font-semibold text-carbon color-field hover:bg-pampa-surface sm:px-5 sm:text-base"
              >
                {inProgressCount > 0 ? 'Ver hoy y cartelera' : 'Ver cartelera completa'}
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>
              {weekendCount > 0 && (
                <button
                  type="button"
                  onClick={onFilterWeekend}
                  aria-pressed={weekendOnly}
                  className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-[4px] border px-4 text-sm font-semibold color-field sm:text-base ${
                    weekendOnly
                      ? 'border-pampa bg-chicago text-pampa'
                      : weekendMode
                        ? 'border-pampa/55 bg-ladrillo-dark text-pampa hover:bg-ladrillo'
                        : 'border-pampa/50 text-pampa hover:border-pampa hover:bg-pampa/10'
                  }`}
                >
                  <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  Este finde ({weekendCount})
                </button>
              )}
              {freeCount > 0 && (
                <button
                  type="button"
                  onClick={onFilterFree}
                  aria-pressed={freeOnly}
                  className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-[4px] border px-4 text-sm font-semibold color-field sm:text-base ${
                    freeOnly
                      ? 'border-pampa bg-chicago text-pampa'
                      : 'border-pampa/35 text-pampa/90 hover:border-pampa hover:bg-pampa/10'
                  }`}
                >
                  Solo gratis
                </button>
              )}
            </div>
          </div>

          {/* Columna derecha: tarjeta protagonista con LCP priority */}
          {lead && leadDm && (
            <div className="min-w-0 lg:col-span-5">
              <button
                type="button"
                onClick={() => onOpenEvent(lead.item.id)}
                aria-haspopup="dialog"
                className="group block w-full overflow-hidden border border-pampa/30 bg-carbon/90 text-left transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-pampa/70"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                  {leadPhoto && (
                    <Image
                      src={leadPhoto.src}
                      alt={leadPhoto.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 520px"
                      quality={70}
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      style={{ objectPosition: leadPhoto.objectPosition ?? 'center' }}
                    />
                  )}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/90 via-carbon/20 to-transparent"
                    aria-hidden="true"
                  />

                  {/* Sello de fecha tipo afiche */}
                  <div className="absolute left-3.5 top-3.5 border border-pampa/40 bg-carbon/90 px-2.5 py-1.5 text-center backdrop-blur-[2px]">
                    <span className="block font-display text-2xl font-semibold leading-none text-pampa">
                      {leadDm.day}
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa/85">
                      {leadDm.weekdayShort} {leadDm.month}
                    </span>
                  </div>

                  {/* Etiquetas superiores derechas */}
                  <div className="absolute right-3.5 top-3.5 flex flex-wrap justify-end gap-1.5">
                    <span className="bg-chicago px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-pampa">
                      Destacado
                    </span>
                    {lead.item.isFree && (
                      <span className="border border-pampa/50 bg-carbon/85 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-pampa">
                        Gratis
                      </span>
                    )}
                  </div>

                  {/* Pie fotográfico */}
                  <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-pampa/90">
                    <span>{lead.item.category}</span>
                    <span>{lead.item.isMultiDay ? lead.item.dateBadge : formatBaTime(lead.startTs) + ' hs'}</span>
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-pampa/80">
                    {lead.item.venueName}
                  </p>
                  <h2 className="mt-1.5 font-display text-[1.7rem] font-semibold uppercase leading-[0.98] text-pampa sm:text-[1.95rem]">
                    {lead.item.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-pampa/85">
                    {lead.item.description}
                  </p>
                  <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-pampa/15 pt-3 font-mono text-xs">
                    <span className="truncate text-pampa/80">{lead.item.priceLabel}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold uppercase tracking-wide text-pampa">
                      Ver ficha
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AgendaHighlights({
  entries,
  onOpenEvent
}: {
  entries: ShowcaseAgendaEntry[];
  onOpenEvent: (id: string) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  if (entries.length === 0) return null;

  return (
    <section
      aria-labelledby="agenda-destacados-titulo"
      className="border-b border-carbon/20 bg-pampa py-7 text-carbon sm:py-10"
    >
      <div className="editorial-container">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-carbon/20 pb-4">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
              <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              Selección del barrio
            </p>
            <h2
              id="agenda-destacados-titulo"
              className="mt-1 font-display text-[clamp(1.75rem,3.6vw,2.65rem)] font-semibold uppercase leading-[0.95] text-carbon"
            >
              Destacados por venir
            </h2>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => scrollRail(scroller.current, -1)}
              aria-label="Destacado anterior"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-carbon bg-pampa-surface text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(scroller.current, 1)}
              aria-label="Destacado siguiente"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-carbon bg-pampa-surface text-carbon color-field hover:bg-carbon hover:text-pampa"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={scroller}
          role="region"
          aria-label="Eventos destacados por venir en Mataderos"
          tabIndex={0}
          className="snap-row -mx-[var(--gutter)] flex items-stretch gap-4 overflow-x-auto px-[var(--gutter)] pb-1 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {entries.map((entry, idx) => {
            const { item, startTs } = entry;
            const photo = resolveAgendaPhoto(item);
            const dm = formatBaDayMonth(startTs);

            return (
              <article
                key={item.id}
                data-highlight-card
                style={{ '--stagger': `${idx * 75}ms` } as CSSProperties}
                className="agenda-card-reveal flex w-[82vw] max-w-[21.5rem] shrink-0 snap-start lg:w-auto lg:max-w-none"
              >
                <button
                  type="button"
                  onClick={() => onOpenEvent(item.id)}
                  aria-haspopup="dialog"
                  className="group flex h-full w-full flex-col overflow-hidden border border-carbon/30 bg-pampa-surface text-left transition-[transform,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-carbon"
                >
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-carbon">
                    {photo && (
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 440px) 82vw, (max-width: 1024px) 344px, 420px"
                        quality={70}
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        style={{ objectPosition: photo.objectPosition ?? 'center' }}
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/75 via-transparent to-carbon/15"
                      aria-hidden="true"
                    />

                    {/* Fecha en sello compacto */}
                    <div className="absolute left-3 top-3 border border-pampa/35 bg-carbon/90 px-2 py-1 text-center">
                      <span className="block font-display text-xl font-semibold leading-none text-pampa">
                        {dm.day}
                      </span>
                      <span className="mt-0.5 block font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa/85">
                        {dm.weekdayShort} {dm.month}
                      </span>
                    </div>

                    <div className="absolute right-3 top-3 flex gap-1.5">
                      <span className="bg-carbon/85 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa">
                        {item.category}
                      </span>
                      {item.isFree && (
                        <span className="bg-chicago px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa">
                          Gratis
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-[1.45rem] font-semibold uppercase leading-[1.02] text-carbon group-hover:text-chicago color-field">
                      {item.title}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 font-mono text-xs text-carbon/80">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
                      <span className="truncate font-semibold text-carbon">{item.venueName}</span>
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-carbon/75">
                      <Ticket className="h-3.5 w-3.5 shrink-0 text-carbon/60" strokeWidth={1.75} aria-hidden="true" />
                      <span className="truncate">{item.priceLabel}</span>
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-carbon/15 pt-3 font-mono text-xs">
                      <span className="text-carbon/75">
                        {item.isMultiDay ? item.dateBadge : `${formatBaTime(startTs)} hs`}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-chicago">
                        Ver ficha
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
