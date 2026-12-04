import Link from 'next/link';
import { Globe } from 'lucide-react';
import {
  ALL_SITE_LANGS,
  SITE_LANGUAGES,
  hrefForLangAndSection,
  type AnySiteLang,
  type GuideSection
} from '@/lib/i18n/config';

interface LanguageFooterStripProps {
  currentLang: AnySiteLang;
  section?: GuideSection;
  label?: string;
}

/**
 * Server-rendered crawlable language bar for footers so search engines (Google,
 * Yahoo Japan, Naver, Bing) and users without JS can discover all 8 locales.
 */
export function LanguageFooterStrip({
  currentLang,
  section = 'home',
  label = 'Visitor guides · Guías'
}: LanguageFooterStripProps) {
  return (
    <div className="border-t border-pampa/15 py-3">
      <div className="editorial-container flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs sm:text-sm">
        <span className="inline-flex items-center gap-1.5 text-pampa/70">
          <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>{label}:</span>
        </span>
        {ALL_SITE_LANGS.map((code) => {
          const meta = SITE_LANGUAGES[code];
          const isCurrent = code === currentLang;
          const href = hrefForLangAndSection(code, section);
          if (isCurrent) {
            return (
              <span
                key={code}
                lang={meta.hrefLang}
                aria-current="page"
                className="font-semibold text-pampa underline underline-offset-4"
              >
                {meta.nativeName}
              </span>
            );
          }
          return (
            <Link
              key={code}
              href={href}
              hrefLang={meta.hrefLang}
              lang={meta.hrefLang}
              className="inline-flex min-h-[36px] items-center text-pampa/85 hover:text-pampa hover:underline hover:underline-offset-4"
            >
              {meta.nativeName}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
