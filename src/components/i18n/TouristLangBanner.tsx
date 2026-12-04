'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Globe, X } from 'lucide-react';
import {
  SITE_LANGUAGES,
  guideHref,
  isTouristLang,
  sectionFromPathname,
  type TouristLang
} from '@/lib/i18n/config';

const DISMISS_KEY = 'mataderos.langBannerDismissed';

/**
 * Non-intrusive, dismissible banner shown on Spanish pages ONLY when the visitor's
 * primary browser language matches one of our 7 tourist guides (never auto-redirects).
 */
export function TouristLangBanner() {
  const pathname = usePathname() ?? '/';
  const [suggestedLang, setSuggestedLang] = useState<TouristLang | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DISMISS_KEY) === '1') return;
      const primary = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase();
      if (!primary || primary.startsWith('es')) return;
      const base = primary.split('-')[0];
      if (isTouristLang(base)) {
        setSuggestedLang(base);
      }
    } catch {
      // Ignore storage/navigator errors in restricted environments
    }
  }, []);

  if (!suggestedLang) return null;

  const meta = SITE_LANGUAGES[suggestedLang];
  const section = sectionFromPathname(pathname);
  const targetHref = guideHref(suggestedLang, section);

  const dismiss = () => {
    setSuggestedLang(null);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      lang={meta.hrefLang}
      role="region"
      aria-label="Language suggestion"
      className="border-b border-pampa/20 bg-carbon text-pampa"
      data-surface="dark"
    >
      <div className="editorial-container flex flex-wrap items-center justify-between gap-2 py-2 text-xs sm:text-sm">
        <div className="flex min-w-0 items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-pampa/80" strokeWidth={1.75} aria-hidden="true" />
          <p className="truncate sm:whitespace-normal">{meta.bannerPrompt}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={targetHref}
            hrefLang={meta.hrefLang}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-[4px] bg-pampa px-3 font-semibold text-carbon color-field hover:bg-pampa-surface"
          >
            <span>{meta.bannerCta}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss language suggestion"
            className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[4px] text-pampa/75 hover:bg-pampa/15 hover:text-pampa"
          >
            <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
