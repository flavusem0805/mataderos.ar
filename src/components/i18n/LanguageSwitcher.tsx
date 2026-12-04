'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Check, ChevronDown, Globe, X } from 'lucide-react';
import {
  ALL_SITE_LANGS,
  SITE_LANGUAGES,
  hrefForLangAndSection,
  langFromPathname,
  sectionFromPathname,
  type AnySiteLang,
  type GuideSection
} from '@/lib/i18n/config';

interface LanguageSwitcherProps {
  /** Optional explicit active language; otherwise inferred from pathname. */
  currentLang?: AnySiteLang;
  /** Optional explicit section; otherwise inferred from pathname. */
  section?: GuideSection;
  /** Compact variant for narrow mobile headers. */
  compact?: boolean;
  /** Extra classes on the wrapper. */
  className?: string;
}

export function LanguageSwitcher({
  currentLang,
  section,
  compact = false,
  className = ''
}: LanguageSwitcherProps) {
  const pathname = usePathname() ?? '/';
  const activeLang: AnySiteLang = currentLang ?? langFromPathname(pathname);
  const activeSection: GuideSection = section ?? sectionFromPathname(pathname);
  const activeMeta = SITE_LANGUAGES[activeLang];

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-lang-sheet="true"]')) return;
      if (containerRef.current && !containerRef.current.contains(target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  // Lock background scroll on small screens while bottom sheet is open
  useEffect(() => {
    if (!open) return;
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const langGrid = (
    <div className="grid grid-cols-2 gap-2 p-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-3">
      {ALL_SITE_LANGS.map((code) => {
        const meta = SITE_LANGUAGES[code];
        const isActive = code === activeLang;
        const href = hrefForLangAndSection(code, activeSection);

        return (
          <Link
            key={code}
            href={href}
            hrefLang={meta.hrefLang}
            lang={meta.hrefLang}
            onClick={() => setOpen(false)}
            aria-current={isActive ? 'true' : undefined}
            className={`flex min-h-[54px] items-center justify-between gap-2 rounded-[4px] border px-3 py-2 text-left transition-colors ${
              isActive
                ? 'border-chicago bg-chicago text-pampa'
                : 'border-carbon/20 bg-pampa text-carbon hover:border-chicago hover:bg-pampa-deep'
            }`}
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold leading-tight">
                {meta.nativeName}
              </span>
              <span
                className={`mt-0.5 block truncate font-mono text-[11px] leading-tight ${
                  isActive ? 'text-pampa/85' : 'text-carbon/65'
                }`}
              >
                {meta.guideSubtitle}
              </span>
            </span>
            {isActive && (
              <Check className="h-4 w-4 shrink-0 text-pampa" strokeWidth={2.25} aria-hidden="true" />
            )}
          </Link>
        );
      })}
    </div>
  );

  const panelHeader = (
    <div className="flex items-center justify-between border-b border-carbon/15 px-4 py-3">
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-chicago" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-carbon">
          Idioma · Language · 言語 · 언어
        </span>
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close language selector"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] text-carbon/70 hover:bg-carbon/10 hover:text-carbon"
      >
        <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        aria-label={`Language: ${activeMeta.nativeName}. Change language`}
        title="Idioma / Language / 言語 / 언어"
        className={`inline-flex items-center justify-center gap-1.5 rounded-[4px] border border-pampa/45 font-mono font-semibold text-pampa color-field hover:bg-pampa hover:text-chicago ${
          compact
            ? 'min-h-[44px] px-2.5 text-xs sm:min-h-[48px] sm:px-3'
            : 'min-h-[44px] px-3 text-xs tracking-wider'
        }`}
      >
        <Globe className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        <span>{activeMeta.shortLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {/* Desktop popover (md+) */}
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Select language / Elegir idioma"
          className="hidden md:absolute md:right-0 md:top-full md:z-[70] md:mt-2 md:block md:w-[23rem] md:border-2 md:border-carbon md:bg-pampa-surface md:text-carbon md:shadow-2xl"
        >
          {panelHeader}
          {langGrid}
        </div>
      )}

      {/* Mobile bottom sheet (< md) rendered in portal above fixed header & bottom bar */}
      {open &&
        mounted &&
        createPortal(
          <div className="md:hidden" data-lang-sheet="true">
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[90] bg-carbon/65 backdrop-blur-[1px]"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Select language / Elegir idioma"
              className="fixed inset-x-0 bottom-0 z-[95] border-t-4 border-chicago bg-pampa-surface text-carbon shadow-2xl"
            >
              <div className="flex justify-center pt-2.5" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-carbon/25" />
              </div>
              {panelHeader}
              {langGrid}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
