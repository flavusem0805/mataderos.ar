import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { HtmlLangSync } from '@/components/i18n/HtmlLangSync';
import { LanguageFooterStrip } from '@/components/i18n/LanguageFooterStrip';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';
import { mailtoUrl, PORTAL_EMAIL } from '@/lib/contact';
import {
  esHrefForSection,
  getGuideDictionary,
  getLangMeta,
  guideHref,
  type GuideSection,
  type TouristLang
} from '@/lib/i18n';

interface GuideFrameProps {
  lang: TouristLang;
  section: GuideSection;
  children: ReactNode;
}

export function GuideFrame({ lang, section, children }: GuideFrameProps) {
  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
  const esHref = esHrefForSection(section);

  const navItems: Array<{ section: GuideSection; href: string; label: string }> = [
    { section: 'home', href: guideHref(lang, 'home'), label: dict.frame.nav.visit },
    { section: 'agenda', href: guideHref(lang, 'agenda'), label: dict.frame.nav.agenda },
    { section: 'fair', href: guideHref(lang, 'fair'), label: dict.frame.nav.fair },
    { section: 'things-to-do', href: guideHref(lang, 'things-to-do'), label: dict.frame.nav.thingsToDo }
  ];

  return (
    <div lang={meta.hrefLang} className="min-h-screen bg-pampa text-carbon">
      <HtmlLangSync lang={meta.hrefLang} />
      <a href="#content" className="skip-link">
        {dict.frame.skipToContent}
      </a>

      <header
        className="sticky top-0 z-40 border-b border-pampa/20 bg-chicago text-pampa"
        data-surface="dark"
      >
        <div className="editorial-container flex min-h-[64px] items-center justify-between gap-3">
          <Link
            href={guideHref(lang, 'home')}
            className="inline-flex min-h-[48px] items-center gap-3 font-display text-2xl font-semibold uppercase tracking-tight"
          >
            <Image
              src="/logo-emblem.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 border border-pampa/40"
            />
            <span>Mataderos.ar</span>
          </Link>

          <nav aria-label={dict.frame.navAriaLabel} className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = item.section === section;
              return (
                <Link
                  key={item.section}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[48px] items-center px-3 text-base font-medium underline-offset-4 hover:underline ${
                    active ? 'font-semibold underline' : ''
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <LanguageSwitcher currentLang={lang} section={section} className="ml-2" />
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <LanguageSwitcher currentLang={lang} section={section} compact />
            <details className="relative">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center rounded-[4px] border border-pampa/35 px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                {dict.frame.menuLabel}
              </summary>
              <nav
                aria-label={dict.frame.mobileNavAriaLabel}
                className="absolute right-0 z-50 mt-1 w-[min(16rem,80vw)] border border-pampa/30 bg-chicago-dark"
              >
                {navItems.map((item) => {
                  const active = item.section === section;
                  return (
                    <Link
                      key={item.section}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[48px] items-center border-t border-pampa/15 px-4 ${
                        active ? 'bg-pampa/15 font-semibold' : ''
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href={esHref}
                  hrefLang="es-AR"
                  className="flex min-h-[48px] items-center border-t border-pampa/25 px-4 font-mono text-sm text-pampa/90"
                >
                  {dict.frame.footer.spanishPortal}
                </Link>
              </nav>
            </details>
          </div>
        </div>
      </header>

      <main id="content" className="min-w-0">
        {children}
      </main>

      <footer className="border-t border-carbon/20 bg-carbon text-pampa" data-surface="dark">
        <div className="editorial-container flex min-h-[48px] flex-wrap items-center justify-between gap-4 py-5 font-mono text-sm sm:text-base">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link
              href={guideHref(lang, 'home')}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {dict.frame.footer.visit}
            </Link>
            <Link
              href={guideHref(lang, 'agenda')}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {dict.frame.footer.agenda}
            </Link>
            <Link
              href={guideHref(lang, 'fair')}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {dict.frame.footer.fair}
            </Link>
            <Link
              href={guideHref(lang, 'things-to-do')}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {dict.frame.footer.thingsToDo}
            </Link>
            <Link
              href={esHref}
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {dict.frame.footer.spanishPortal}
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={mailtoUrl(dict.frame.footer.contactSubject)}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {PORTAL_EMAIL}
            </a>
            <span>Mataderos · Comuna 9 · Buenos Aires</span>
          </div>
        </div>

        <LanguageFooterStrip
          currentLang={lang}
          section={section}
          label={dict.frame.footer.languagesHeading}
        />
      </footer>
    </div>
  );
}
