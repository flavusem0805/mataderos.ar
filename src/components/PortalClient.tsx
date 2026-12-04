'use client';

import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Menu,
  Minus,
  Plus,
  Sparkles,
  X
} from 'lucide-react';
import { ARCHIVE_NOTES, VIVI_TILES } from '@/lib/data';
import { AGENDA_SPOTS, type AgendaItem } from '@/lib/agenda-data';
import { FOTOS, type Foto } from '@/lib/notas/media';
import { mailtoUrl, PORTAL_EMAIL, whatsappUrl } from '@/lib/contact';
import {
  agendaStatus,
  agendaTimestamps,
  baWeekendWindow,
  formatBaDate,
  formatBaDayMonth,
  formatBaShortDate,
  formatBaTime,
  getBaWeekendMode,
  splitRemaining,
  type WeekendModeState
} from '@/lib/agenda';
import { ElPlataInstagramLink } from '@/components/ElPlataInstagramLink';
import { MobileBottomBar } from '@/components/MobileBottomBar';
import { AgendaThumb, resolveAgendaPhoto } from '@/components/agenda/AgendaThumb';
import { LanguageFooterStrip } from '@/components/i18n/LanguageFooterStrip';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';
import { TouristLangBanner } from '@/components/i18n/TouristLangBanner';
import { SITE_LANGUAGES, TOURIST_LANGS, guideHref } from '@/lib/i18n/config';
import {
  WeekendBunting,
  WeekendConfettiCanvas,
  WeekendMarquee,
  WeekendReveal
} from '@/components/WeekendFiesta';

export interface HomeNote {
  slug: string;
  title: string;
  category: string;
  fecha: string;
  imageSrc?: string;
  imageAlt?: string;
  imagePosition?: string;
  credit?: string;
  placeLabel?: string;
}

interface PortalClientProps {
  notes: HomeNote[];
  agendaItems: AgendaItem[];
  serverNow: number;
}

const NEWS_WIDTHS = [
  'w-[84%] sm:w-[58%] lg:w-[42%]',
  'w-[84%] sm:w-[44%] lg:w-[30%]',
  'w-[84%] sm:w-[50%] lg:w-[36%]',
  'w-[84%] sm:w-[40%] lg:w-[28%]',
  'w-[84%] sm:w-[48%] lg:w-[34%]'
];

function mapsHref(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollSnap(container: HTMLDivElement | null, direction: -1 | 1) {
  if (!container) return;
  const card = container.querySelector<HTMLElement>('[data-snap-card]');
  const styles = window.getComputedStyle(container);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0;
  const delta = (card?.getBoundingClientRect().width ?? container.clientWidth * 0.8) + gap;
  container.scrollBy({
    left: direction * delta,
    behavior: prefersReducedMotion() ? 'auto' : 'smooth'
  });
}

function PhotoFill({
  src,
  alt,
  sizes,
  priority = false,
  objectPosition
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  objectPosition?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={70}
      priority={priority}
      className="object-cover"
      style={{ objectPosition: objectPosition ?? 'center' }}
    />
  );
}

function SnapButtons({
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  dark
}: {
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
  dark?: boolean;
}) {
  const buttonClass = dark
    ? 'border-pampa bg-carbon text-pampa hover:bg-pampa hover:text-carbon'
    : 'border-carbon bg-pampa text-carbon hover:bg-carbon hover:text-pampa';
  return (
    <div className={`flex items-center gap-2 ${dark ? '' : ''}`} data-surface={dark ? 'dark' : undefined}>
      <button
        type="button"
        onClick={onPrev}
        aria-label={prevLabel}
        className={`inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[4px] border color-field ${buttonClass}`}
      >
        <ChevronLeft className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label={nextLabel}
        className={`inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-[4px] border color-field ${buttonClass}`}
      >
        <ChevronRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}

function Countdown({ target }: { target: number }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const reduced = prefersReducedMotion();
    const id = window.setInterval(tick, reduced ? 60000 : 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = now === null ? null : splitRemaining(target - now);
  const spoken = parts
    ? `Faltan ${parts.days} días, ${parts.hours} horas y ${parts.minutes} minutos.`
    : 'Calculando la cuenta regresiva.';
  const cells: Array<[string, number | undefined]> = [
    ['Días', parts?.days],
    ['Horas', parts?.hours],
    ['Min', parts?.minutes],
    ['Seg', parts?.seconds]
  ];

  return (
    <div className="mt-4">
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
      <div className="grid grid-cols-4 gap-2" aria-hidden="true">
        {cells.map(([label, value]) => (
          <div key={label} className="border border-carbon/30 px-1 py-2 text-center">
            <p className="font-display text-[clamp(1.5rem,3vw,2.25rem)] leading-none tabular-nums">
              {value === undefined ? '––' : String(value).padStart(2, '0')}
            </p>
            <p className="mt-1 font-mono text-base">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopRail({
  agendaItems,
  serverNow,
  weekendActive = false
}: {
  agendaItems: AgendaItem[];
  serverNow: number;
  weekendActive?: boolean;
}) {
  const [held, setHeld] = useState(false);
  const [now, setNow] = useState<number>(serverNow);

  useEffect(() => {
    setNow(Date.now());
  }, []);

  const items = useMemo(() => {
    const active = agendaItems.filter((item) => agendaStatus(item, now) !== 'past');
    const source = [...(active.length > 0 ? active : agendaItems)].sort((a, b) => {
      const sa = agendaStatus(a, now);
      const sb = agendaStatus(b, now);
      if (sa === 'in-progress' && sb !== 'in-progress') return -1;
      if (sa !== 'in-progress' && sb === 'in-progress') return 1;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    });
    const seen = new Set<string>();
    const picked: AgendaItem[] = [];

    for (const item of source) {
      const dedupeKey = `${item.venueId}-${item.title}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      picked.push(item);
      if (picked.length >= 7) break;
    }

    return picked.map((item) => {
      const status = agendaStatus(item, now);
      const { startTs } = agendaTimestamps(item);
      const when =
        status === 'in-progress'
          ? item.isMultiDay && item.dateBadge
            ? `En curso · ${item.dateBadge}`
            : 'En curso'
          : `${formatBaShortDate(startTs)} · ${formatBaTime(startTs)} hs`;
      return {
        href: `/agenda#${item.id}`,
        label: `${item.title} · ${when}`
      };
    });
  }, [agendaItems, now]);

  const renderSet = (hidden: boolean) => (
    <div className="rail-ticker-set flex" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <Link
          key={`${hidden ? 'copy' : 'live'}-${item.href}`}
          href={item.href}
          tabIndex={hidden ? -1 : undefined}
          className="inline-flex min-h-[48px] items-center whitespace-nowrap px-4 font-mono text-base underline-offset-4 hover:underline"
        >
          {item.label}
          <span className="ml-4" aria-hidden="true">
            {weekendActive ? '✦' : '·'}
          </span>
        </Link>
      ))}
    </div>
  );

  return (
    <div
      className={`bg-carbon text-pampa ${
        weekendActive ? 'border-b-2 border-ladrillo' : 'border-b border-pampa/20'
      }`}
    >
      <div
        className={`rail-ticker w-full ${weekendActive ? 'rail-ticker-fast' : ''} ${held ? 'is-held' : ''}`}
        role="region"
        aria-label="Próximos encuentros"
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        <div className="rail-ticker-track">
          {renderSet(false)}
          {renderSet(true)}
        </div>
      </div>
    </div>
  );
}

const BRAND_CLASS =
  'inline-flex min-h-[48px] items-center gap-3 whitespace-nowrap py-1 font-display text-2xl font-semibold uppercase tracking-tight text-pampa xl:text-3xl';

function BrandLockup() {
  return (
    <>
      <Image
        src="/logo-emblem.png"
        alt=""
        width={40}
        height={40}
        className="h-10 w-10 shrink-0 border border-pampa/40"
      />
      <span>Mataderos.ar</span>
    </>
  );
}

function SiteHeader({
  agendaItems,
  serverNow,
  weekendActive = false
}: {
  agendaItems: AgendaItem[];
  serverNow: number;
  weekendActive?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = weekendActive
    ? [
        { href: '#agenda', label: 'Agenda', weekendTag: true },
        { href: '/notas', label: 'Notas', weekendTag: false },
        { href: '#noticias', label: 'Portada', weekendTag: false },
        { href: '#vivi', label: 'Viví', weekendTag: false },
        { href: '#historia', label: 'Historia', weekendTag: false }
      ]
    : [
        { href: '/notas', label: 'Notas', weekendTag: false },
        { href: '#noticias', label: 'Portada', weekendTag: false },
        { href: '#agenda', label: 'Agenda', weekendTag: false },
        { href: '#vivi', label: 'Viví', weekendTag: false },
        { href: '#historia', label: 'Historia', weekendTag: false }
      ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full max-w-full" data-surface="dark">
      <TopRail agendaItems={agendaItems} serverNow={serverNow} weekendActive={weekendActive} />
      <div className="border-b border-pampa/20 bg-chicago text-pampa">
        <div className="editorial-container flex min-h-[64px] items-center justify-between gap-3">
          <a href="#inicio" data-brand className={BRAND_CLASS}>
            <BrandLockup />
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-5 xl:flex">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[48px] items-center gap-2 text-base font-medium hover:underline hover:underline-offset-4"
              >
                <span>{link.label}</span>
                {link.weekendTag && (
                  <span className="bg-ladrillo-dark px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa">
                    Finde
                  </span>
                )}
              </a>
            ))}
            <Link
              href="/sumate"
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-pampa/50 px-4 font-semibold hover:bg-pampa hover:text-chicago color-field"
            >
              Sumate
            </Link>
            <LanguageSwitcher currentLang="es" section="home" />
          </nav>

          <div className="flex items-center gap-1.5 xl:hidden sm:gap-2">
            <LanguageSwitcher currentLang="es" section="home" compact />
            <Link
              href="/sumate"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-pampa/50 px-3 text-sm font-semibold text-pampa hover:bg-pampa hover:text-chicago color-field sm:min-h-[48px] sm:px-4 sm:text-base"
            >
              Sumate
            </Link>
            <button
              type="button"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] border border-pampa/40 sm:min-h-[48px] sm:min-w-[48px]"
              aria-expanded={open}
              aria-controls={menuId}
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <TouristLangBanner />

        {open && (
          <nav id={menuId} aria-label="Menú móvil" className="border-t border-pampa/20 bg-chicago-dark xl:hidden">
            <div className="editorial-container divide-y divide-pampa/15">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[48px] items-center justify-between text-base font-medium"
                >
                  <span className="inline-flex items-center gap-2">
                    {link.label}
                    {link.weekendTag && (
                      <span className="bg-ladrillo-dark px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-pampa">
                        Finde
                      </span>
                    )}
                  </span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
              ))}
              <Link
                href="/sumate"
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center justify-between text-base font-semibold"
              >
                Sumate
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <div className="py-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-pampa/70">
                  Visitor Guides · Guías turísticas
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {TOURIST_LANGS.map((code) => {
                    const meta = SITE_LANGUAGES[code];
                    return (
                      <Link
                        key={code}
                        href={guideHref(code, 'home')}
                        hrefLang={meta.hrefLang}
                        lang={meta.hrefLang}
                        onClick={() => setOpen(false)}
                        className="inline-flex min-h-[38px] items-center rounded-[4px] border border-pampa/30 px-2.5 font-mono text-xs font-medium text-pampa/95 hover:bg-pampa hover:text-chicago"
                      >
                        {meta.nativeName}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

const HERO_POSTER = '/hero/hero-poster.jpg';
const HERO_LOGO_KEY = 'mataderos.heroLogo';

const WEEKEND_HERO_TITLES: Record<'friday' | 'saturday' | 'sunday', string> = {
  friday: 'Arranca el finde en Mataderos',
  saturday: 'Sábado de peña, teatro y barrio',
  sunday: 'Hoy se baila en la feria'
};

function Hero({
  weekend,
  weekendCount,
  weekendSpotlight,
  onCelebrate
}: {
  weekend: WeekendModeState;
  weekendCount: number;
  weekendSpotlight: AgendaItem | null;
  onCelebrate: () => void;
}) {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const saveData = conn?.saveData === true;
    const slowConn =
      conn?.effectiveType === 'slow-2g' ||
      conn?.effectiveType === '2g' ||
      conn?.effectiveType === '3g';
    if (reduce || saveData || slowConn) return;

    const start = () => {
      const probe = document.createElement('video');
      const supportsWebm = Boolean(
        probe.canPlayType('video/webm; codecs="vp9"') || probe.canPlayType('video/webm')
      );
      const isDesktop = window.innerWidth >= 768;
      if (supportsWebm) {
        setVideoSrc(isDesktop ? '/hero/hero-1080.webm' : '/hero/hero-720.webm');
      } else {
        setVideoSrc('/hero/hero-720.mp4');
      }
    };
    const arm = () => {
      window.requestIdleCallback(start, { timeout: 1200 });
    };
    if (document.readyState === 'complete') arm();
    else window.addEventListener('load', arm, { once: true });
  }, []);

  const isWeekend = weekend.active;
  const heroTitle = isWeekend
    ? WEEKEND_HERO_TITLES[weekend.phase ?? 'sunday']
    : 'El domingo se baila en la feria';
  const heroSubtitle = isWeekend
    ? weekendCount > 0
      ? `${weekendCount} planes verificados hasta el domingo: feria, teatro independiente, música en vivo y cultura del barrio.`
      : 'Feria, peña, teatro independiente, música en vivo y actividades verificadas del barrio.'
    : 'Noticias, comercios, emprendedores, agenda y memoria del barrio.';

  const spotlightStartTs = weekendSpotlight ? agendaTimestamps(weekendSpotlight).startTs : null;

  return (
    <section
      id="inicio"
      data-mode={isWeekend ? 'finde' : 'semana'}
      className="hero-pin relative overflow-hidden bg-carbon"
    >
      <Image
        src={HERO_POSTER}
        alt="Pareja bailando en la Feria de Mataderos, con el público y el edificio de piedra de La Recova."
        fill
        priority
        sizes="100vw"
        quality={70}
        className="object-cover"
      />
      {videoSrc && (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isWeekend
            ? 'linear-gradient(180deg, rgb(28 28 28 / 0.36) 0%, rgb(28 28 28 / 0.06) 36%, rgb(28 28 28 / 0.16) 56%, rgb(28 28 28 / 0.86) 100%)'
            : 'linear-gradient(180deg, rgb(28 28 28 / 0.28) 0%, rgb(28 28 28 / 0.02) 36%, rgb(28 28 28 / 0.08) 58%, rgb(28 28 28 / 0.78) 100%)'
        }}
      />

      {isWeekend && (
        <>
          <div
            aria-hidden="true"
            className="weekend-hero-glow pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 55% at 18% 92%, rgb(181 80 45 / 0.42) 0%, rgb(30 86 49 / 0.22) 48%, transparent 78%)'
            }}
          />
          <WeekendBunting />
        </>
      )}

      <div className="relative z-20 flex h-full flex-col justify-end px-[var(--gutter)] pb-5 pt-28 sm:pb-10">
        <div className="flex w-full flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className={`hero-title text-pampa ${isWeekend ? 'max-w-[20rem] sm:max-w-2xl' : 'max-w-[14rem] sm:max-w-xl'}`}>
            {isWeekend ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCelebrate}
                  title="Tocar para lanzar papel picado"
                  className="weekend-badge-shimmer inline-flex min-h-[44px] items-center gap-2 border border-pampa/45 bg-ladrillo-dark px-3.5 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-pampa transition-transform duration-200 hover:-translate-y-0.5 active:scale-95 sm:text-sm"
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Modo Finde · Mataderos</span>
                </button>
              </div>
            ) : (
              <p className="font-mono text-base">Mataderos · Comuna 9 · CABA</p>
            )}

            <h1 className="mt-2 font-display text-[2.35rem] font-semibold uppercase leading-[0.9] tracking-tight sm:text-[clamp(3.25rem,6vw,5.75rem)]">
              {heroTitle}
            </h1>

            <p className="mt-3 max-w-[34ch] font-serif text-lg italic leading-snug sm:max-w-[46ch] sm:text-2xl">
              {heroSubtitle}
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              {isWeekend ? (
                <>
                  <a
                    href="#agenda"
                    className="inline-flex min-h-[48px] items-center gap-2 bg-pampa px-5 text-base font-semibold text-carbon transition-transform duration-200 hover:-translate-y-0.5 hover:bg-pampa-surface color-field"
                  >
                    <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Ver qué hay este finde</span>
                  </a>
                  <Link
                    href="/agenda"
                    className="inline-flex min-h-[48px] items-center gap-2 border border-pampa/55 bg-chicago/90 px-4 text-base font-semibold text-pampa transition-transform duration-200 hover:-translate-y-0.5 hover:bg-chicago color-field"
                  >
                    <span>Cartelera completa</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </>
              ) : (
                <>
                  <a
                    href="#agenda"
                    className="inline-flex min-h-[48px] items-center border border-pampa px-4 text-base font-semibold text-pampa hover:bg-pampa hover:text-carbon color-field"
                  >
                    Agenda de la semana
                  </a>
                  <Link
                    href="/sumate"
                    className="inline-flex min-h-[48px] items-center bg-pampa px-4 text-base font-semibold text-carbon hover:bg-pampa-surface color-field"
                  >
                    Sumate
                  </Link>
                </>
              )}
            </div>
          </div>

          {isWeekend && weekendSpotlight && spotlightStartTs && (
            <div className="weekend-float-in hidden lg:block lg:max-w-sm lg:shrink-0">
              <Link
                href={`/agenda#${weekendSpotlight.id}`}
                className="weekend-card-bob group block border border-pampa/40 bg-carbon/85 p-4 text-pampa backdrop-blur-[4px] transition-colors duration-200 hover:border-pampa"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-pampa/85">
                  <span className="inline-flex items-center gap-2 font-semibold text-pampa">
                    <span
                      className="weekend-pulse-dot inline-block h-2 w-2 rounded-full bg-ladrillo"
                      aria-hidden="true"
                    />
                    Destacado del finde
                  </span>
                  {weekendSpotlight.isFree && (
                    <span className="bg-chicago px-2 py-0.5 text-[10px] font-semibold text-pampa">
                      Gratis
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-2xl font-semibold uppercase leading-[0.98] text-pampa">
                  {weekendSpotlight.title}
                </p>
                <p className="mt-1.5 font-mono text-xs text-pampa/80">
                  {weekendSpotlight.venueName} · {formatBaShortDate(spotlightStartTs)} · {weekendSpotlight.timeLabel}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-pampa">
                  <span>Ver ficha en agenda</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function HeroLogoFlight() {
  const flyRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.sessionStorage.getItem(HERO_LOGO_KEY) === '1';
    const hero = document.getElementById('inicio');
    if (reduce || seen) {
      hero?.setAttribute('data-settled', 'true');
      return;
    }
    const brand = document.querySelector<HTMLElement>('[data-brand]');
    if (!brand) return;
    brand.style.visibility = 'hidden';
    setActive(true);
  }, []);

  useLayoutEffect(() => {
    if (!active) return;
    const brand = document.querySelector<HTMLElement>('[data-brand]');
    const node = flyRef.current;
    const hero = document.getElementById('inicio');
    if (!brand || !node) return;

    let done = false;
    let anim: Animation | null = null;

    const finish = () => {
      if (done) return;
      done = true;
      anim?.cancel();
      brand.style.visibility = '';
      hero?.setAttribute('data-settled', 'true');
      window.sessionStorage.setItem(HERO_LOGO_KEY, '1');
      setActive(false);
    };

    const flight = (delay: number) => {
      const rect = brand.getBoundingClientRect();
      const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? rect.bottom;
      const mobile = window.innerWidth < 768;
      node.style.left = `${rect.left}px`;
      node.style.top = `${rect.top}px`;
      const focusY = headerBottom + Math.max(96, window.innerHeight - headerBottom) * (mobile ? 0.36 : 0.4);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const desired = Math.min(window.innerWidth * (mobile ? 0.84 : 0.4), mobile ? 320 : 520);
      const scale = Math.min(mobile ? 2.15 : 2.6, Math.max(1.4, desired / Math.max(rect.width, 1)));
      const from = `translate3d(${window.innerWidth / 2 - cx}px, ${focusY - cy}px, 0) scale(${scale})`;
      anim?.cancel();
      anim = node.animate([{ transform: from }, { transform: 'translate3d(0, 0, 0) scale(1)' }], {
        duration: mobile ? 1000 : 1200,
        delay,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'both'
      });
      anim.onfinish = finish;
    };

    flight(800);

    const onResize = () => {
      if (done) return;
      const elapsed = Number(anim?.currentTime ?? 0);
      if (elapsed < 800) {
        flight(800);
        return;
      }
      const visual = node.getBoundingClientRect();
      const rect = brand.getBoundingClientRect();
      node.style.left = `${rect.left}px`;
      node.style.top = `${rect.top}px`;
      const scale = visual.width / Math.max(rect.width, 1);
      const dx = visual.left + visual.width / 2 - (rect.left + rect.width / 2);
      const dy = visual.top + visual.height / 2 - (rect.top + rect.height / 2);
      anim?.cancel();
      anim = node.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})` },
          { transform: 'translate3d(0, 0, 0) scale(1)' }
        ],
        { duration: 420, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
      );
      anim.onfinish = finish;
    };

    const onScroll = () => {
      if (window.scrollY > 8) finish();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      anim?.cancel();
      if (!done) brand.style.visibility = '';
    };
  }, [active]);

  if (!active) return null;

  return createPortal(
    <div
      ref={flyRef}
      aria-hidden="true"
      className={`pointer-events-none fixed z-[60] origin-center ${BRAND_CLASS}`}
    >
      <BrandLockup />
    </div>,
    document.body
  );
}

function NewsCarousel({ notes, weekendMode = false }: { notes: HomeNote[]; weekendMode?: boolean }) {
  const scroller = useRef<HTMLDivElement>(null);
  if (notes.length === 0) return null;

  return (
    <section
      id="noticias"
      aria-labelledby="noticias-titulo"
      className={`relative z-10 bg-pampa text-carbon ${
        weekendMode ? 'border-t border-carbon/20' : 'border-t-8 border-chicago'
      }`}
    >
      <div className="editorial-container pb-10 pt-10 sm:pb-16 sm:pt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-carbon/20 pb-5">
          <div className="min-w-0">
            <p className="font-mono text-base text-chicago">Guías y crónicas</p>
            <h2
              id="noticias-titulo"
              className="mt-2 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold uppercase leading-[0.95]"
            >
              Noticias del barrio
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/notas"
              className="inline-flex min-h-[48px] items-center bg-chicago px-4 font-semibold text-pampa"
            >
              Ver todas
            </Link>
            <SnapButtons
              prevLabel="Notas anteriores"
              nextLabel="Notas siguientes"
              onPrev={() => scrollSnap(scroller.current, -1)}
              onNext={() => scrollSnap(scroller.current, 1)}
            />
          </div>
        </div>

        <div
          ref={scroller}
          role="region"
          aria-label="Notas del barrio"
          tabIndex={0}
          className="snap-row -mx-[var(--gutter)] flex items-stretch gap-2 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {notes.map((note, index) => (
            <article
              key={note.slug}
              data-snap-card
              className={`${NEWS_WIDTHS[index % NEWS_WIDTHS.length]} flex min-w-0 shrink-0 snap-start`}
            >
              <Link href={`/notas/${note.slug}`} className="flex h-full w-full flex-col bg-carbon text-pampa">
                {note.imageSrc ? (
                  <span className="block border-b border-pampa/15">
                    <span className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden">
                      <PhotoFill
                        src={note.imageSrc}
                        alt={note.imageAlt ?? note.title}
                        sizes="(max-width: 640px) 86vw, 40vw"
                        objectPosition={note.imagePosition}
                      />
                    </span>
                    {note.credit && (
                      <span className="block truncate px-3 py-1.5 font-mono text-[11px] leading-tight text-pampa/70">
                        {note.credit}
                      </span>
                    )}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex aspect-[4/3] w-full shrink-0 flex-col justify-between border border-pampa/40 bg-cuero p-4 text-pampa"
                  >
                    <span className="border-b border-pampa/40 pb-3 font-mono text-sm uppercase tracking-wider text-pampa/85">
                      {note.placeLabel ?? note.category}
                    </span>
                    <span className="line-clamp-4 font-display text-3xl font-semibold uppercase leading-[0.95]">
                      {note.title}
                    </span>
                  </span>
                )}
                <span className="flex flex-1 flex-col p-4">
                  <span className="font-mono text-sm text-pampa/80">
                    {note.category} · {note.fecha}
                  </span>
                  <h3 className="mt-2 line-clamp-3 font-serif text-xl font-semibold leading-snug">{note.title}</h3>
                  {!note.imageSrc && note.placeLabel && (
                    <span className="mt-2 font-mono text-xs leading-snug text-pampa/70">{note.placeLabel}</span>
                  )}
                  <span className="mt-auto inline-flex min-h-[48px] items-center gap-2 pt-3 font-semibold">
                    Leer nota
                    <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </article>
          ))}
          <article data-snap-card className="flex w-[84%] min-w-0 shrink-0 snap-start sm:w-[40%] lg:w-[28%]">
            <Link
              href="/notas"
              className="flex h-full min-h-[18rem] w-full flex-col justify-between bg-chicago p-5 text-pampa"
            >
              <span className="font-mono text-base">Archivo</span>
              <span className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold uppercase leading-[0.95]">
                Ver todas las noticias
              </span>
              <span className="inline-flex min-h-[48px] items-center gap-2 font-semibold">
                Ir a /notas
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}

function AgendaStrip({
  agendaItems,
  serverNow,
  weekendMode = false,
  weekendWindow
}: {
  agendaItems: AgendaItem[];
  serverNow: number;
  weekendMode?: boolean;
  weekendWindow?: { startTs: number; endTs: number };
}) {
  const [now, setNow] = useState<number>(serverNow);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [scope, setScope] = useState<'weekend' | 'all'>(weekendMode ? 'weekend' : 'all');

  const mobileSpotlightRef = useRef<HTMLElement>(null);
  const desktopSpotlightRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setNow(Date.now());
  }, []);

  useEffect(() => {
    setScope(weekendMode ? 'weekend' : 'all');
  }, [weekendMode]);

  const effectiveWindow = useMemo(
    () => weekendWindow ?? baWeekendWindow(now),
    [weekendWindow, now]
  );

  const allQuickList = useMemo(() => {
    const active = agendaItems.filter((item) => agendaStatus(item, now) !== 'past');
    const source = active.length > 0 ? active : agendaItems;
    return [...source].sort((a, b) => {
      const aLiveSpot = agendaStatus(a, now) === 'in-progress' && !a.isMultiDay;
      const bLiveSpot = agendaStatus(b, now) === 'in-progress' && !b.isMultiDay;
      if (aLiveSpot && !bLiveSpot) return -1;
      if (!aLiveSpot && bLiveSpot) return 1;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    });
  }, [agendaItems, now]);

  const weekendOnlyList = useMemo(() => {
    return allQuickList
      .filter((item) => {
        const { startTs, endTs } = agendaTimestamps(item);
        return startTs <= effectiveWindow.endTs && endTs >= effectiveWindow.startTs;
      })
      .sort((a, b) => {
        const aSingle = !a.isMultiDay;
        const bSingle = !b.isMultiDay;
        if (aSingle && !bSingle) return -1;
        if (!aSingle && bSingle) return 1;
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
      });
  }, [allQuickList, effectiveWindow]);

  const quickList =
    weekendMode && scope === 'weekend' && weekendOnlyList.length > 0
      ? weekendOnlyList
      : allQuickList;

  if (quickList.length === 0) return null;

  const weekendSpotlight =
    quickList.find(
      (item) =>
        item.featured &&
        item.category === 'Feria' &&
        agendaTimestamps(item).startTs - now <= 4 * 24 * 60 * 60 * 1000
    ) ??
    quickList.find(
      (item) => item.featured && agendaTimestamps(item).startTs - now <= 4 * 24 * 60 * 60 * 1000
    ) ??
    quickList[0];

  const featuredItem =
    (selectedItemId ? quickList.find((item) => item.id === selectedItemId) : undefined) ??
    weekendSpotlight;
  const featuredStatus = agendaStatus(featuredItem, now);
  const featuredStartTs = agendaTimestamps(featuredItem).startTs;
  const featuredPhoto = resolveAgendaPhoto(featuredItem);

  const radarItems = quickList.slice(0, 7);
  const mobileRadarItems = quickList.slice(0, 6);

  const selectEvent = (item: AgendaItem, target: 'desktop' | 'mobile', scrollToSpotlight = false) => {
    setSelectedItemId(item.id);
    const ref = target === 'desktop' ? desktopSpotlightRef.current : mobileSpotlightRef.current;
    if (scrollToSpotlight && ref) {
      ref.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: target === 'mobile' ? 'start' : 'nearest'
      });
    }
  };

  return (
    <section
      id="agenda"
      aria-labelledby="agenda-titulo"
      className={`relative z-10 bg-pampa-deep text-carbon ${
        weekendMode ? '' : 'border-t border-carbon/20'
      }`}
    >
      <div className="editorial-container section-pad">
        <WeekendReveal enabled={weekendMode} delayMs={0}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-carbon/25 pb-5">
            <div className="min-w-0">
              {weekendMode ? (
                <p className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ladrillo-dark sm:text-sm">
                  <span
                    className="weekend-pulse-dot inline-block h-2 w-2 rounded-full bg-ladrillo"
                    aria-hidden="true"
                  />
                  <span>
                    Modo Finde ·{' '}
                    {weekendOnlyList.length > 0
                      ? `${weekendOnlyList.length} actividades entre hoy y el domingo`
                      : `${allQuickList.length} actividades con fuente`}
                  </span>
                </p>
              ) : (
                <p className="font-mono text-base">
                  Diciembre 2026 y verano 2027 · {quickList.length} actividades con fuente
                </p>
              )}
              <h2
                id="agenda-titulo"
                className="mt-2 font-display text-[clamp(2rem,5vw,4rem)] font-semibold uppercase leading-[0.95]"
              >
                {weekendMode ? 'Este finde en Mataderos' : 'Agenda'}
              </h2>

              {weekendMode && weekendOnlyList.length > 0 && (
                <div className="mt-3.5 flex flex-wrap gap-2" role="group" aria-label="Alcance de la agenda">
                  <button
                    type="button"
                    aria-pressed={scope === 'weekend'}
                    onClick={() => {
                      setScope('weekend');
                      setSelectedItemId(null);
                    }}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3.5 text-sm font-semibold color-field ${
                      scope === 'weekend'
                        ? 'border-ladrillo-dark bg-ladrillo-dark text-pampa'
                        : 'border-carbon/35 bg-pampa text-carbon hover:border-carbon'
                    }`}
                  >
                    <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    Este finde ({weekendOnlyList.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={scope === 'all'}
                    onClick={() => {
                      setScope('all');
                      setSelectedItemId(null);
                    }}
                    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] border px-3.5 text-sm font-semibold color-field ${
                      scope === 'all'
                        ? 'border-carbon bg-carbon text-pampa'
                        : 'border-carbon/35 bg-pampa text-carbon hover:border-carbon'
                    }`}
                  >
                    Toda la agenda ({allQuickList.length})
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((value) => !value)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-carbon px-4 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field"
              >
                {expanded ? 'Ver cartelera' : 'Vista rápida'}
              </button>
              <Link
                href="/agenda"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-4 text-base font-semibold text-pampa hover:bg-chicago-dark color-field"
              >
                Ver agenda completa
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </WeekendReveal>

        {!expanded ? (
          <>
            {/* MOBILE (< lg): Ficha compacta del destacado + lista cronológica unificada */}
            <WeekendReveal enabled={weekendMode} delayMs={90} className="space-y-4 lg:hidden">
              <article
                ref={mobileSpotlightRef}
                aria-live="polite"
                className="border border-carbon bg-pampa-surface scroll-mt-32"
              >
                {featuredPhoto ? (
                  <figure className="border-b border-carbon/20">
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
                      <PhotoFill
                        src={featuredPhoto.src}
                        alt={featuredPhoto.alt}
                        sizes="100vw"
                        objectPosition={featuredPhoto.objectPosition}
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-carbon/15 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                        <span className="bg-chicago px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-pampa">
                          {featuredStatus === 'in-progress' ? 'En curso ahora' : 'Destacado'}
                        </span>
                        <span className="border border-pampa/40 bg-carbon/85 px-2 py-0.5 font-mono text-[11px] uppercase text-pampa">
                          {featuredItem.category}
                        </span>
                      </div>
                    </div>
                    <figcaption className="flex items-center justify-between gap-2 border-t border-carbon/15 px-4 py-1.5 font-mono text-[11px] text-carbon/70">
                      <span className="truncate">{featuredItem.place}</span>
                      <a
                        href={featuredPhoto.sourceUrl}
                        className="shrink-0 underline underline-offset-4"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Foto: {featuredPhoto.author}
                      </a>
                    </figcaption>
                  </figure>
                ) : (
                  <div className="border-b border-carbon/20 bg-chicago-dark px-4 py-4 text-pampa">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-pampa/80">
                      <span>
                        {featuredItem.category} · {featuredItem.barrio}
                      </span>
                      <span>{featuredItem.highlightTag}</span>
                    </div>
                    <p className="mt-1.5 font-display text-2xl font-semibold uppercase leading-[0.95]">
                      {featuredItem.venueName}
                    </p>
                    <p className="mt-1 font-mono text-xs text-pampa/85">{featuredItem.place}</p>
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-wide">
                    <span className="font-semibold text-chicago">{featuredItem.highlightTag}</span>
                    <span className="text-carbon/40" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-carbon/75">{featuredItem.venueName}</span>
                  </div>

                  <h3 className="mt-2 font-display text-[1.75rem] font-semibold uppercase leading-[0.96] text-carbon">
                    {featuredItem.title}
                  </h3>

                  <p className="mt-1.5 font-serif text-base font-semibold text-carbon/90">
                    {featuredItem.priceLabel}
                  </p>

                  <div className="mt-3 border-y border-carbon/20 py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-carbon/70">
                          {featuredStatus === 'in-progress' ? 'En curso ahora' : 'Próxima fecha'}
                        </p>
                        <p className="mt-0.5 font-serif text-lg font-semibold">
                          {featuredStatus === 'in-progress'
                            ? featuredItem.isMultiDay && featuredItem.dateBadge
                              ? `${featuredItem.dateBadge} · ${featuredItem.timeLabel}`
                              : `En curso · ${featuredItem.timeLabel}`
                            : `${formatBaDate(featuredStartTs)} · ${featuredItem.timeLabel}`}
                        </p>
                      </div>
                      {featuredStatus === 'in-progress' && (
                        <span className="border border-chicago bg-chicago/10 px-2.5 py-0.5 font-display text-base uppercase text-chicago">
                          En curso
                        </span>
                      )}
                    </div>

                    {featuredStatus === 'upcoming' && <Countdown target={featuredStartTs} />}
                  </div>

                  <p className="mt-3 text-base leading-relaxed text-carbon/90">
                    {featuredItem.description}
                  </p>

                  {featuredItem.source?.note && (
                    <p className="mt-3 flex items-start gap-2 border-l-2 border-ladrillo bg-pampa px-3 py-2 font-mono text-xs text-carbon/85">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ladrillo" strokeWidth={1.75} aria-hidden="true" />
                      <span>{featuredItem.source.note}</span>
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <a
                      href={mapsHref(featuredItem.mapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[4px] bg-chicago px-4 text-sm font-semibold text-pampa color-field hover:bg-chicago-dark"
                    >
                      Cómo llegar
                      <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    {featuredItem.actionLink && (
                      <a
                        href={featuredItem.actionLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-chicago bg-chicago/10 px-3.5 text-sm font-semibold text-chicago hover:bg-chicago hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {featuredItem.actionLink.label}
                      </a>
                    )}
                    {featuredItem.source && (
                      <a
                        href={featuredItem.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[4px] border border-carbon px-3.5 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        Fuente: {featuredItem.source.label}
                      </a>
                    )}
                    {featuredItem.relatedNotaSlug && (
                      <Link
                        href={`/notas/${featuredItem.relatedNotaSlug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-xs font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                      >
                        Leer nota
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    )}
                    {featuredItem.venueId === 'el-plata' && <ElPlataInstagramLink />}
                  </div>
                </div>
              </article>

              <aside
                aria-label="Próximas fechas en Mataderos"
                className="border border-carbon bg-pampa-surface"
              >
                <div className="flex items-center justify-between gap-2 border-b border-carbon bg-carbon px-4 py-2.5 text-pampa">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                    Próximas fechas
                  </span>
                  <span className="font-mono text-[11px] text-pampa/75">
                    Tocá para ver arriba
                  </span>
                </div>

                <ul className="divide-y divide-carbon/15">
                  {mobileRadarItems.map((item) => {
                    const { startTs } = agendaTimestamps(item);
                    const status = agendaStatus(item, now);
                    const dm = formatBaDayMonth(startTs);
                    const active = item.id === featuredItem.id;
                    const isReview = item.highlightTag === 'A revisar';
                    const photo = resolveAgendaPhoto(item);

                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => selectEvent(item, 'mobile', true)}
                          className={`grid w-full grid-cols-[52px_54px_1fr] items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                            active ? 'border-l-4 border-l-chicago bg-pampa' : 'hover:bg-pampa/60'
                          }`}
                        >
                          <AgendaThumb photo={photo} category={item.category} />

                          <div className="pt-0.5">
                            <span className="block font-display text-[1.75rem] font-semibold uppercase leading-none text-carbon">
                              {dm.day}
                            </span>
                            <span className="mt-0.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-carbon/75">
                              {dm.weekdayShort} {dm.month}
                            </span>
                            {status === 'in-progress' ? (
                              <span className="mt-1.5 inline-block bg-chicago px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none text-pampa">
                                En curso
                              </span>
                            ) : !item.isMultiDay ? (
                              <span className="mt-1 block font-mono text-[11px] text-carbon/65">
                                {formatBaTime(startTs)}
                              </span>
                            ) : null}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] uppercase tracking-wide">
                              <span className="font-semibold text-chicago">{item.category}</span>
                              {item.isFree ? (
                                <span className="border border-chicago/50 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-chicago">
                                  Gratis
                                </span>
                              ) : (
                                <span className="border border-carbon/30 px-1.5 py-0.5 text-[10px] leading-none text-carbon/75">
                                  Con entrada
                                </span>
                              )}
                              {item.isMultiDay && item.dateBadge && (
                                <span className="text-carbon/70">{item.dateBadge}</span>
                              )}
                              {isReview && <span className="font-semibold text-ladrillo">· A revisar</span>}
                            </div>

                            <p className="mt-1 font-serif text-[1.05rem] font-semibold leading-snug text-carbon">
                              {item.title}
                            </p>

                            <p className="mt-1 font-mono text-xs leading-relaxed text-carbon/80">
                              <span className="font-semibold text-carbon">{item.venueName}</span>
                              {' · '}
                              <span>{item.timeLabel}</span>
                            </p>

                            <p className="mt-0.5 font-mono text-[11px] text-carbon/65">
                              {item.priceLabel}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex items-center justify-between gap-2 border-t border-carbon/20 bg-pampa px-4 py-3">
                  <span className="font-mono text-xs text-carbon/75">
                    {quickList.length > mobileRadarItems.length
                      ? `+${quickList.length - mobileRadarItems.length} fechas más`
                      : `${quickList.length} actividades`}
                  </span>
                  <Link
                    href="/agenda"
                    className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-chicago underline underline-offset-4"
                  >
                    Filtrar por lugar en /agenda
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </aside>
            </WeekendReveal>

            {/* DESKTOP (lg+): Cartelera 6/6 equilibrada sin pestañas (Spotlight compacto + 7 fechas en agenda) */}
            <div className="hidden lg:block">
              <div className="grid grid-cols-12 items-stretch gap-6">
                {/* Columna izquierda (6 cols): Evento en primer plano compacto */}
                <WeekendReveal enabled={weekendMode} delayMs={60} className="col-span-6 flex">
                  <article
                    ref={desktopSpotlightRef}
                    aria-live="polite"
                    className="flex w-full flex-col justify-between border border-carbon bg-pampa-surface scroll-mt-36 transition-transform duration-300 hover:-translate-y-0.5"
                  >
                  <div>
                    {featuredPhoto ? (
                      <figure className="border-b border-carbon/20">
                        <div className="relative aspect-[24/9] w-full overflow-hidden bg-carbon">
                          <PhotoFill
                            src={featuredPhoto.src}
                            alt={featuredPhoto.alt}
                            sizes="48vw"
                            objectPosition={featuredPhoto.objectPosition}
                          />
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-carbon/15 to-transparent"
                            aria-hidden="true"
                          />
                          <div className="absolute left-4 top-3.5 flex flex-wrap items-center gap-2">
                            <span className="bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-pampa">
                              {featuredStatus === 'in-progress' ? 'En curso ahora' : 'En primer plano'}
                            </span>
                            <span className="border border-pampa/40 bg-carbon/85 px-2.5 py-1 font-mono text-xs uppercase text-pampa">
                              {featuredItem.category} · {featuredItem.highlightTag}
                            </span>
                          </div>
                        </div>
                        <figcaption className="flex items-center justify-between gap-4 border-t border-carbon/15 px-5 py-1.5 font-mono text-xs text-carbon/70">
                          <span className="truncate">{featuredItem.place}</span>
                          <a
                            href={featuredPhoto.sourceUrl}
                            className="shrink-0 underline underline-offset-4 hover:text-chicago"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Foto: {featuredPhoto.author} · {featuredPhoto.license}
                          </a>
                        </figcaption>
                      </figure>
                    ) : (
                      <div className="border-b border-carbon/20 bg-chicago-dark px-6 py-5 text-pampa">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider text-pampa/80">
                          <span>
                            {featuredItem.category} · {featuredItem.barrio}
                          </span>
                          <span>{featuredItem.highlightTag}</span>
                        </div>
                        <p className="mt-2 font-display text-3xl font-semibold uppercase leading-[0.95]">
                          {featuredItem.venueName}
                        </p>
                        <p className="mt-1.5 font-mono text-xs text-pampa/85">{featuredItem.place}</p>
                      </div>
                    )}

                    <div className="p-5">
                      <h3 className="font-display text-[clamp(1.75rem,2.6vw,2.35rem)] font-semibold uppercase leading-[0.96] text-carbon">
                        {featuredItem.title}
                      </h3>

                      <p className="mt-1.5 font-serif text-lg font-semibold text-carbon/90">
                        {featuredItem.venueName} · {featuredItem.priceLabel}
                      </p>

                      <div className="mt-3.5 border-y border-carbon/20 py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            <p className="font-mono text-xs uppercase tracking-wider text-carbon/70">
                              {featuredStatus === 'in-progress' ? 'Estado actual' : 'Fecha y horario'}
                            </p>
                            <p className="mt-0.5 font-serif text-lg font-semibold">
                              {featuredStatus === 'in-progress'
                                ? featuredItem.isMultiDay && featuredItem.dateBadge
                                  ? `${featuredItem.dateBadge} · ${featuredItem.timeLabel}`
                                  : `En curso · ${featuredItem.timeLabel}`
                                : `${formatBaDate(featuredStartTs)} · ${featuredItem.timeLabel}`}
                            </p>
                          </div>
                          {featuredStatus === 'in-progress' && (
                            <span className="border border-chicago bg-chicago/10 px-2.5 py-1 font-display text-base uppercase text-chicago">
                              En curso {featuredItem.dateBadge ? `· ${featuredItem.dateBadge}` : ''}
                            </span>
                          )}
                        </div>
                        {featuredStatus === 'upcoming' && <Countdown target={featuredStartTs} />}
                      </div>

                      <p className="mt-3.5 text-base leading-relaxed text-carbon/90">
                        {featuredItem.description}
                      </p>

                      {featuredItem.source?.note && (
                        <p className="mt-3 flex items-start gap-2 border-l-2 border-ladrillo bg-pampa px-3 py-2 font-mono text-xs text-carbon/85">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-ladrillo" strokeWidth={1.75} aria-hidden="true" />
                          <span>{featuredItem.source.note}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 border-t border-carbon/15 bg-pampa/55 px-5 py-3.5">
                    <a
                      href={mapsHref(featuredItem.mapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] bg-chicago px-4 text-sm font-semibold text-pampa color-field hover:bg-chicago-dark"
                    >
                      Cómo llegar
                      <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    {featuredItem.actionLink && (
                      <a
                        href={featuredItem.actionLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-chicago bg-chicago/10 px-3.5 text-sm font-semibold text-chicago hover:bg-chicago hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {featuredItem.actionLink.label}
                      </a>
                    )}
                    {featuredItem.source && (
                      <a
                        href={featuredItem.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-3.5 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        Fuente: {featuredItem.source.label}
                      </a>
                    )}
                    {featuredItem.relatedNotaSlug && (
                      <Link
                        href={`/notas/${featuredItem.relatedNotaSlug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 px-2 font-mono text-xs font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
                      >
                        Leer nota
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                      </Link>
                    )}
                    {featuredItem.venueId === 'el-plata' && <ElPlataInstagramLink />}
                  </div>
                  </article>
                </WeekendReveal>

                {/* Columna derecha (6 cols): Radar cronológico con 7 actividades proporcionadas */}
                <WeekendReveal enabled={weekendMode} delayMs={180} className="col-span-6 flex">
                  <aside
                    aria-label="Próximas actividades en el barrio"
                    className="flex w-full flex-col justify-between border border-carbon bg-pampa-surface"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-carbon bg-carbon px-5 py-3 text-pampa">
                        <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                          {weekendMode && scope === 'weekend' ? 'Cartelera de este finde' : 'En cartelera y próximos días'}
                        </span>
                      <span className="font-mono text-xs text-pampa/75">
                        Clic para ver ficha
                      </span>
                    </div>

                    <ul className="divide-y divide-carbon/15">
                      {radarItems.map((item) => {
                        const { startTs } = agendaTimestamps(item);
                        const status = agendaStatus(item, now);
                        const dm = formatBaDayMonth(startTs);
                        const active = item.id === featuredItem.id;
                        const isReview = item.highlightTag === 'A revisar';
                        const photo = resolveAgendaPhoto(item);

                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              aria-pressed={active}
                              onClick={() => selectEvent(item, 'desktop')}
                              className={`grid w-full grid-cols-[56px_68px_1fr] items-start gap-3.5 px-5 py-3 text-left transition-colors ${
                                active ? 'border-l-4 border-l-chicago bg-pampa' : 'hover:bg-pampa/60'
                              }`}
                            >
                              <AgendaThumb photo={photo} category={item.category} desktop />

                              <div className="pt-0.5">
                                <span className="block font-display text-2xl font-semibold uppercase leading-none text-carbon">
                                  {dm.day}
                                </span>
                                <span className="mt-0.5 block font-mono text-[11px] font-semibold uppercase tracking-wider text-carbon/75">
                                  {dm.weekdayShort} {dm.month}
                                </span>
                                {status === 'in-progress' ? (
                                  <span className="mt-1.5 inline-block bg-chicago px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none text-pampa">
                                    En curso
                                  </span>
                                ) : !item.isMultiDay ? (
                                  <span className="mt-1 block font-mono text-[11px] text-carbon/65">
                                    {formatBaTime(startTs)}
                                  </span>
                                ) : null}
                              </div>

                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] uppercase tracking-wide">
                                  <span className="font-semibold text-chicago">{item.category}</span>
                                  <span className="text-carbon/35" aria-hidden="true">
                                    ·
                                  </span>
                                  <span className="text-carbon/80">{item.venueName}</span>
                                  {item.isMultiDay && item.dateBadge && (
                                    <>
                                      <span className="text-carbon/35" aria-hidden="true">
                                        ·
                                      </span>
                                      <span className="text-carbon/75">{item.dateBadge}</span>
                                    </>
                                  )}
                                  {isReview && <span className="font-semibold text-ladrillo">· A revisar</span>}
                                </div>

                                <p className="mt-0.5 line-clamp-2 font-serif text-base font-semibold leading-snug text-carbon">
                                  {item.title}
                                </p>

                                <p className="mt-0.5 font-mono text-xs text-carbon/70">
                                  {item.timeLabel} · {item.priceLabel}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-carbon/20 bg-pampa px-5 py-3">
                    <span className="font-mono text-xs text-carbon/80">
                      +{Math.max(0, quickList.length - radarItems.length)} fechas más cargadas
                    </span>
                    <Link
                      href="/agenda"
                      className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wide text-chicago underline underline-offset-4 hover:text-chicago-dark"
                    >
                      Filtrar y ver agenda completa
                      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    </Link>
                  </div>
                  </aside>
                </WeekendReveal>
              </div>
            </div>
          </>
        ) : (
          <div className="divide-y divide-carbon/25 border-y border-carbon/25 bg-pampa-surface lg:grid lg:grid-cols-2 lg:gap-5 lg:divide-y-0 lg:border-0 lg:bg-transparent">
            {quickList.map((item) => {
              const { startTs } = agendaTimestamps(item);
              const status = agendaStatus(item, now);
              const dm = formatBaDayMonth(startTs);

              return (
                <article
                  key={item.id}
                  id={`agenda-${item.id}`}
                  className="grid gap-5 p-5 sm:p-6 lg:flex lg:flex-col lg:justify-between lg:border lg:border-carbon/30 lg:bg-pampa-surface"
                >
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-carbon/15 pb-3">
                      {status === 'in-progress' ? (
                        <>
                          <p className="font-display text-3xl font-semibold uppercase text-chicago">
                            En curso
                          </p>
                          <p className="font-mono text-sm uppercase text-carbon/75">
                            {item.dateBadge ?? item.timeLabel}
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="font-display text-[clamp(2rem,3.5vw,2.75rem)] font-semibold uppercase leading-none">
                            {dm.day} {dm.month}
                          </p>
                          <p className="font-mono text-sm uppercase text-carbon/75">
                            {dm.weekdayShort} · {item.timeLabel}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="mt-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs uppercase tracking-wider">
                        <span className="font-semibold text-chicago">{item.category}</span>
                        <span className="text-carbon/40" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-carbon/75">{item.barrio}</span>
                        <span className="text-carbon/40" aria-hidden="true">
                          ·
                        </span>
                        <span className={item.source?.note ? 'font-semibold text-ladrillo' : 'text-carbon/75'}>
                          {item.priceLabel}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold uppercase leading-tight sm:text-3xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 font-serif text-lg font-semibold">{item.venueName}</p>
                      <p className="mt-1.5 text-base leading-relaxed text-carbon/80">{item.description}</p>
                      {item.source?.note && (
                        <p className="mt-2 font-mono text-xs text-ladrillo">{item.source.note}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={mapsHref(item.mapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] bg-chicago px-4 text-sm font-semibold text-pampa color-field hover:bg-chicago-dark"
                    >
                      Cómo llegar
                      <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                    </a>
                    {item.actionLink && (
                      <a
                        href={item.actionLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-chicago bg-chicago/10 px-4 text-sm font-semibold text-chicago hover:bg-chicago hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        {item.actionLink.label}
                      </a>
                    )}
                    {item.source && (
                      <a
                        href={item.source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-carbon px-4 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field"
                      >
                        <ExternalLink className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                        Fuente: {item.source.label}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function ViviTile({
  tile,
  imageClass
}: {
  tile: (typeof VIVI_TILES)[number];
  imageClass: string;
}) {
  const credit = tile.imageCreditHref ? (
    <a
      href={tile.imageCreditHref}
      target="_blank"
      rel="noopener noreferrer"
      className="block truncate font-mono text-[11px] leading-tight text-pampa/80 underline underline-offset-2 hover:text-pampa"
    >
      {tile.imageCredit}
    </a>
  ) : (
    <span className="block truncate font-mono text-[11px] leading-tight text-pampa/80">
      {tile.imageCredit}
    </span>
  );

  return (
    <article className="flex h-full flex-col border border-pampa/30 bg-carbon">
      <figure className="border-b border-pampa/15">
        <a
          href={tile.href}
          aria-label={`${tile.title}. ${tile.line}`}
          className={`relative block overflow-hidden ${imageClass}`}
        >
          <PhotoFill src={tile.imageUrl} alt={tile.imageAlt} sizes="(max-width: 1024px) 85vw, 25vw" />
        </a>
        <figcaption className="px-3 py-1.5">{credit}</figcaption>
      </figure>

      <a
        href={tile.href}
        aria-label={`${tile.title}. ${tile.line}`}
        className="group block flex-1 p-4"
      >
        <span className="block font-display text-[clamp(1.75rem,2vw,2.25rem)] font-semibold uppercase leading-none group-hover:underline group-hover:underline-offset-4">
          {tile.title}
        </span>
        <span className="mt-2.5 block text-lg leading-snug [hyphens:manual] [overflow-wrap:normal] [word-break:normal]">
          {tile.line}
        </span>
      </a>
    </article>
  );
}

function ViviBand() {
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <section
      id="vivi"
      aria-labelledby="vivi-titulo"
      data-surface="dark"
      className="relative z-10 bg-carbon text-pampa"
    >
      <div className="editorial-container section-pad">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-base">Cuatro maneras de entrar al barrio</p>
            <h2
              id="vivi-titulo"
              className="mt-2 max-w-4xl font-display text-[clamp(2rem,5vw,4rem)] font-semibold uppercase leading-[0.95]"
            >
              Viví Mataderos
            </h2>
          </div>
          <div className="lg:hidden">
            <SnapButtons
              dark
              prevLabel="Lugares anteriores"
              nextLabel="Lugares siguientes"
              onPrev={() => scrollSnap(scroller.current, -1)}
              onNext={() => scrollSnap(scroller.current, 1)}
            />
          </div>
        </div>

        <div
          ref={scroller}
          role="region"
          aria-label="Feria, La Recova, El Plata y corredores"
          tabIndex={0}
          className="snap-row -mx-[var(--gutter)] mt-8 flex gap-3 overflow-x-auto px-[var(--gutter)] lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {VIVI_TILES.map((tile) => (
            <div key={tile.id} data-snap-card className="w-[85vw] max-w-[28rem] shrink-0 snap-start">
              <ViviTile tile={tile} imageClass="aspect-[4/3]" />
            </div>
          ))}
        </div>

        <div className="mt-8 hidden gap-3 lg:grid lg:grid-cols-4">
          {VIVI_TILES.map((tile) => (
            <ViviTile key={tile.id} tile={tile} imageClass="aspect-[3/4]" />
          ))}
        </div>
      </div>
    </section>
  );
}

function ArchiveCarousel() {
  const scroller = useRef<HTMLDivElement>(null);
  const [openIds, setOpenIds] = useState<string[]>([]);
  if (ARCHIVE_NOTES.length === 0) return null;

  const allOpen = openIds.length === ARCHIVE_NOTES.length;
  const togglePiece = (id: string) => {
    setOpenIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };
  const toggleAll = () => {
    setOpenIds(allOpen ? [] : ARCHIVE_NOTES.map((note) => note.id));
  };

  return (
    <section
      id="historia"
      aria-labelledby="historia-titulo"
      data-surface="dark"
      className="relative z-10 bg-cuero text-pampa"
    >
      <div className="editorial-container section-pad">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-pampa/30 pb-5 sm:mb-8 sm:pb-6">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="font-mono text-sm sm:text-base">Archivo del barrio · 1889 → Hoy</p>
              <span
                aria-live="polite"
                className="border border-pampa/35 bg-carbon/25 px-2.5 py-0.5 font-mono text-xs tabular-nums text-pampa sm:text-sm"
              >
                {openIds.length}/{ARCHIVE_NOTES.length} destapadas
              </span>
            </div>
            <h2
              id="historia-titulo"
              className="mt-2 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold uppercase leading-[0.95]"
            >
              De los corrales al Mataderos de hoy
            </h2>
            <p className="mt-2 text-base leading-relaxed text-pampa sm:mt-2.5 sm:text-lg">
              Tocá cada pieza para destapar la foto de época, el dato puntual y cómo sigue viva hoy en el barrio.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAll}
              className="inline-flex min-h-[48px] items-center rounded-[4px] border border-pampa/50 px-4 text-sm font-semibold text-pampa color-field hover:bg-pampa hover:text-carbon sm:text-base"
            >
              {allOpen ? 'Cerrar todas' : 'Destapar todas'}
            </button>
            <Link
              href="/notas/historia-de-mataderos"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-pampa px-4 text-sm font-semibold text-carbon color-field hover:bg-pampa-surface sm:text-base"
            >
              Ver historia completa
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <div className="md:hidden">
              <SnapButtons
                dark
                prevLabel="Pieza histórica anterior"
                nextLabel="Pieza histórica siguiente"
                onPrev={() => scrollSnap(scroller.current, -1)}
                onNext={() => scrollSnap(scroller.current, 1)}
              />
            </div>
          </div>
        </div>

        <div
          ref={scroller}
          role="region"
          aria-label="Línea interactiva de historia de Mataderos"
          tabIndex={0}
          className="snap-row -mx-[var(--gutter)] flex items-stretch gap-3 overflow-x-auto px-[var(--gutter)] md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {ARCHIVE_NOTES.map((note) => {
            const isOpen = openIds.includes(note.id);
            const photo: Foto = FOTOS[note.photoId];

            if (!isOpen) {
              return (
                <article
                  key={note.id}
                  data-snap-card
                  className="flex min-h-[205px] w-[82vw] max-w-[23rem] shrink-0 snap-start border border-pampa/45 bg-carbon/20 color-field hover:border-pampa hover:bg-carbon/35 md:min-h-[240px] md:w-auto md:max-w-none"
                >
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => togglePiece(note.id)}
                    className="group flex h-full w-full flex-col justify-between p-4 text-left sm:p-6"
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-wider text-pampa/95">
                        {note.orderLabel} · {note.category}
                      </span>
                      <span className="inline-flex items-center gap-1 border border-pampa/40 px-2.5 py-1 font-mono text-xs uppercase text-pampa color-field group-hover:border-pampa group-hover:bg-pampa group-hover:text-carbon">
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        Destapar
                      </span>
                    </div>

                    <div className="my-3.5 sm:my-5">
                      <p className="font-display text-[clamp(2.85rem,5vw,4.5rem)] font-semibold uppercase leading-[0.88] tracking-tight text-pampa">
                        {note.dateLabel}
                      </p>
                      <h3 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-pampa sm:mt-3 sm:text-2xl">
                        {note.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-relaxed text-pampa sm:mt-2">{note.hook}</p>
                    </div>

                    <span className="font-mono text-xs uppercase tracking-wider text-pampa/95">
                      Tocá para ver la foto y el dato
                    </span>
                  </button>
                </article>
              );
            }

            return (
              <article
                key={note.id}
                data-snap-card
                className="flex w-[86vw] max-w-[24rem] shrink-0 snap-start flex-col border border-pampa bg-pampa-surface text-carbon color-field md:w-auto md:max-w-none"
              >
                <button
                  type="button"
                  aria-expanded={true}
                  onClick={() => togglePiece(note.id)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 border-b border-carbon/15 bg-pampa px-4 py-3 text-left transition-colors hover:bg-pampa-deep focus-visible:!outline-chicago sm:px-5"
                >
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                    {note.orderLabel} · {note.dateLabel} · {note.category}
                  </span>
                  <span className="inline-flex items-center gap-1 border border-carbon/30 px-2.5 py-1 font-mono text-xs uppercase text-carbon">
                    <Minus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    Cerrar
                  </span>
                </button>

                <figure className="border-b border-carbon/15">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-carbon">
                    <PhotoFill
                      src={photo.src}
                      alt={photo.alt}
                      objectPosition={note.imagePosition ?? photo.objectPosition}
                      sizes="(max-width: 768px) 86vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-2 bg-pampa px-4 py-1.5 font-mono text-[11px] text-carbon/75">
                    <span className="truncate">{photo.taken}</span>
                    <span className="shrink-0 truncate">Foto: {photo.author}</span>
                  </figcaption>
                </figure>

                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="font-serif text-xl font-semibold leading-snug text-carbon">
                    {note.title}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-carbon/85">{note.summary}</p>

                  <dl className="mt-3 divide-y divide-carbon/15 border-y border-carbon/15 text-sm sm:mt-4">
                    {note.facts.map((fact) => (
                      <div key={fact.label} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-3">
                        <dt className="shrink-0 font-mono text-xs uppercase tracking-wide text-carbon/70">
                          {fact.label}
                        </dt>
                        <dd className="font-medium text-carbon sm:text-right">{fact.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-3 border-l-2 border-chicago bg-pampa px-3 py-2 text-sm leading-snug text-carbon/90">
                    <span className="font-mono text-xs font-semibold uppercase text-chicago">Hoy · </span>
                    {note.todayNote}
                  </p>

                  <div className="mt-auto pt-3 sm:pt-4">
                    <Link
                      href={note.href}
                      className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark focus-visible:!outline-chicago"
                    >
                      Leer la crónica completa
                      <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SumateBand() {
  return (
    <section
      id="sumar-comercio"
      aria-labelledby="sumar-comercio-titulo"
      className="relative z-10 border-t border-carbon/15 bg-pampa text-carbon"
    >
      <div className="editorial-container py-10 sm:py-14">
        <div className="border border-carbon bg-pampa-surface p-5 sm:p-7 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="min-w-0 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-wide text-chicago sm:text-sm">
              Primera Ronda · Gratis · Comunidad del barrio
            </p>
            <h2
              id="sumar-comercio-titulo"
              className="mt-1.5 font-display text-[clamp(1.75rem,3.4vw,2.7rem)] font-semibold uppercase leading-[0.94]"
            >
              Emprendedores, feriantes y comercios: sumate gratis
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-carbon/90 sm:text-lg">
              No es solo una ficha estática: armá tu identidad digital en Mataderos.ar para mostrar tu catálogo, ofertas y lanzamientos, comunicar eventos en la Agenda y contar tu historia en Notas.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/sumate?perfil=emprendedores"
                className="inline-flex min-h-[44px] items-center border border-carbon/30 bg-pampa px-3.5 font-mono text-xs font-semibold uppercase tracking-wide text-carbon hover:border-chicago hover:text-chicago"
              >
                Soy emprendedor
              </Link>
              <Link
                href="/sumate?perfil=feriantes"
                className="inline-flex min-h-[44px] items-center border border-carbon/30 bg-pampa px-3.5 font-mono text-xs font-semibold uppercase tracking-wide text-carbon hover:border-chicago hover:text-chicago"
              >
                Soy feriante
              </Link>
              <Link
                href="/sumate?perfil=comercios"
                className="inline-flex min-h-[44px] items-center border border-carbon/30 bg-pampa px-3.5 font-mono text-xs font-semibold uppercase tracking-wide text-carbon hover:border-chicago hover:text-chicago"
              >
                Tengo un comercio
              </Link>
            </div>
          </div>

          <div className="mt-5 flex shrink-0 flex-wrap items-center gap-3 lg:mt-0">
            <Link
              href="/sumate"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-6 font-semibold text-pampa color-field hover:bg-chicago-dark sm:w-auto"
            >
              Quiero sumarme gratis
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <a
              href={whatsappUrl(
                'Hola, quiero sumarme a la Primera Ronda de Mataderos.ar.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon/35 bg-pampa px-5 font-semibold text-carbon color-field hover:border-chicago hover:text-chicago sm:w-auto"
            >
              Escribir por WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function FooterColumn({
  title,
  children,
  panelId
}: {
  title: string;
  children: React.ReactNode;
  panelId: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t border-pampa/20 md:border-t-0">
      <button
        type="button"
        className="flex min-h-[48px] w-full items-center justify-between gap-3 text-left font-mono text-base md:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {title}
        <ChevronDown
          className={`h-5 w-5 shrink-0 motion-safe:transition-transform ${open ? 'rotate-180' : ''}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>
      <p className="mb-3 hidden font-mono text-base text-pampa/80 md:block">{title}</p>
      <div id={panelId} className={`${open ? 'block' : 'hidden'} pb-4 md:block md:pb-0`}>
        {children}
      </div>
    </div>
  );
}

function SiteFooter() {
  return (
    <footer data-surface="dark" className="relative z-10 border-t border-pampa/20 bg-carbon text-pampa">
      <div className="editorial-container py-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="flex items-center gap-3">
              <Image
                src="/logo-emblem.png"
                alt=""
                width={52}
                height={52}
                className="shrink-0 border border-pampa/35"
              />
              <p className="font-display text-3xl font-semibold uppercase">Mataderos.ar</p>
            </div>
            <p className="mt-4 max-w-sm text-lg leading-relaxed text-pampa">
              Portal comunitario y guía de comercios de Mataderos, Comuna 9, Ciudad Autónoma de Buenos Aires.
            </p>
          </div>

          <div className="md:col-span-8 grid md:grid-cols-3 md:gap-8">
            <FooterColumn title="Recorrido" panelId="footer-recorrido">
              <div className="flex flex-col">
                <Link href="/notas" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
                  Notas
                </Link>
                <a href="#noticias" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
                  Noticias
                </a>
                <a href="#agenda" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
                  Agenda
                </a>
                <a href="#vivi" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
                  Viví Mataderos
                </a>
                <a href="#historia" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
                  Historia
                </a>
              </div>
            </FooterColumn>
            <FooterColumn title="Guía" panelId="footer-guia">
              <div className="flex flex-col">
                <Link
                  href="/directorio"
                  className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
                >
                  Directorio completo
                </Link>
                <Link
                  href="/emprendedores"
                  className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
                >
                  Emprendedores verificados
                </Link>
                <Link
                  href="/sumate"
                  className="inline-flex min-h-[48px] items-center gap-2 hover:underline hover:underline-offset-4"
                >
                  Sumate a Mataderos.ar
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <Link
                  href="/sumate/sponsors"
                  className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
                >
                  Pauta y sponsors
                </Link>
              </div>
            </FooterColumn>
            <FooterColumn title="Contacto" panelId="footer-contacto">
              <div className="flex flex-col">
                <Link
                  href="/redaccion"
                  className="inline-flex min-h-[48px] items-center gap-2 hover:underline hover:underline-offset-4"
                >
                  Enviar dato o evento
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <a
                  href={whatsappUrl('Hola, te escribo desde Mataderos.ar')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 hover:underline hover:underline-offset-4"
                >
                  WhatsApp del portal
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </a>
                <a
                  href={mailtoUrl('Consulta desde Mataderos.ar')}
                  className="inline-flex min-h-[48px] items-center font-mono text-base hover:underline hover:underline-offset-4"
                >
                  {PORTAL_EMAIL}
                </a>
              </div>
            </FooterColumn>
          </div>
        </div>
      </div>
      <LanguageFooterStrip currentLang="es" section="home" label="Guías para visitantes · Guides" />
      <div className="border-t border-pampa/20">
        <div className="editorial-container flex min-h-[48px] flex-wrap items-center justify-between gap-3 py-3 font-mono text-base">
          <span>Hecho en Mataderos · Comuna 9</span>
          <div className="flex flex-wrap items-center gap-x-5">
            <Link href="/terminos" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
              Términos
            </Link>
            <Link href="/privacidad" className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4">
              Privacidad
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function PortalClient({
  notes,
  agendaItems,
  serverNow
}: PortalClientProps) {
  const [now, setNow] = useState<number>(serverNow);
  const [weekend, setWeekend] = useState<WeekendModeState>(() => getBaWeekendMode(serverNow));
  const [confettiBurst, setConfettiBurst] = useState(0);

  useEffect(() => {
    const currentNow = Date.now();
    const override = new URLSearchParams(window.location.search).get('modo');
    setNow(currentNow);
    setWeekend(getBaWeekendMode(currentNow, override));
  }, []);

  const weekendWindow = useMemo(() => baWeekendWindow(now), [now]);

  const { weekendCount, weekendFreeCount, weekendSpotlight } = useMemo(() => {
    const active = agendaItems.filter((item) => agendaStatus(item, now) !== 'past');
    const inWeekend = active.filter((item) => {
      const { startTs, endTs } = agendaTimestamps(item);
      return startTs <= weekendWindow.endTs && endTs >= weekendWindow.startTs;
    });
    const sorted = [...inWeekend].sort((a, b) => {
      const aFeria = a.category === 'Feria' ? 1 : 0;
      const bFeria = b.category === 'Feria' ? 1 : 0;
      if (aFeria !== bFeria) return bFeria - aFeria;
      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;
      const aSingle = !a.isMultiDay ? 1 : 0;
      const bSingle = !b.isMultiDay ? 1 : 0;
      if (aSingle !== bSingle) return bSingle - aSingle;
      return agendaTimestamps(a).startTs - agendaTimestamps(b).startTs;
    });
    const fallbackUpcoming = active.find((item) => item.featured) ?? active[0] ?? null;

    return {
      weekendCount: inWeekend.length,
      weekendFreeCount: inWeekend.filter((item) => item.isFree).length,
      weekendSpotlight: sorted[0] ?? fallbackUpcoming
    };
  }, [agendaItems, now, weekendWindow]);

  const marqueeItems = useMemo(() => {
    const dayTag =
      weekend.phase === 'friday'
        ? 'ARRANCA EL FINDE EN MATADEROS'
        : weekend.phase === 'saturday'
          ? 'SÁBADO DE FIESTA EN MATADEROS'
          : 'DOMINGO DE FERIA EN MATADEROS';
    const items = [
      dayTag,
      weekendCount > 0 ? `${weekendCount} PLANES VERIFICADOS ESTE FINDE` : 'CARTELERA VERIFICADA DEL BARRIO',
      weekendFreeCount > 0 ? `${weekendFreeCount} ACTIVIDADES GRATIS` : 'ENTRADA LIBRE Y SALAS DEL BARRIO',
      weekendSpotlight ? `${weekendSpotlight.title.toUpperCase()} · ${weekendSpotlight.venueName.toUpperCase()}` : 'FERIA, TEATRO Y PEÑA',
      'COMUNA 9 EN MOVIMIENTO'
    ];
    return items;
  }, [weekend.phase, weekendCount, weekendFreeCount, weekendSpotlight]);

  return (
    <div
      data-mode={weekend.active ? 'finde' : 'semana'}
      className="relative min-h-screen bg-pampa pb-[64px] text-carbon lg:pb-0"
    >
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <WeekendConfettiCanvas active={weekend.active} burstKey={confettiBurst} />
      <SiteHeader agendaItems={agendaItems} serverNow={serverNow} weekendActive={weekend.active} />
      <HeroLogoFlight />
      <main id="contenido" className="min-w-0">
        <Hero
          weekend={weekend}
          weekendCount={weekendCount}
          weekendSpotlight={weekendSpotlight}
          onCelebrate={() => setConfettiBurst((n) => n + 1)}
        />
        {weekend.active && <WeekendMarquee items={marqueeItems} />}
        <div className="relative z-10">
          {weekend.active ? (
            <>
              <AgendaStrip
                agendaItems={agendaItems}
                serverNow={serverNow}
                weekendMode
                weekendWindow={weekendWindow}
              />
              <NewsCarousel notes={notes} weekendMode />
            </>
          ) : (
            <>
              <NewsCarousel notes={notes} />
              <AgendaStrip agendaItems={agendaItems} serverNow={serverNow} />
            </>
          )}
          <ViviBand />
          <ArchiveCarousel />
          <SumateBand />
        </div>
      </main>
      <SiteFooter />
      <MobileBottomBar />
    </div>
  );
}
