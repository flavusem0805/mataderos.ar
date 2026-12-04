import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { mailtoUrl, PORTAL_EMAIL } from '@/lib/contact';

interface EnFrameProps {
  children: ReactNode;
  activePath: '/en' | '/en/fair' | '/en/things-to-do' | '/en/agenda';
  esHref: string;
}

const EN_NAV = [
  { href: '/en', label: 'Visit' },
  { href: '/en/agenda', label: 'Weekend Agenda' },
  { href: '/en/fair', label: 'Sunday Fair' },
  { href: '/en/things-to-do', label: 'Things to Do' }
] as const;

export function EnFrame({ children, activePath, esHref }: EnFrameProps) {
  return (
    <div lang="en" className="min-h-screen bg-pampa text-carbon">
      <a href="#content" className="skip-link">
        Skip to content
      </a>

      <header
        className="sticky top-0 z-40 border-b border-pampa/20 bg-chicago text-pampa"
        data-surface="dark"
      >
        <div className="editorial-container flex min-h-[64px] items-center justify-between gap-3">
          <Link
            href="/en"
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

          <nav aria-label="English navigation" className="hidden items-center gap-1 lg:flex">
            {EN_NAV.map((item) => {
              const active = item.href === activePath;
              return (
                <Link
                  key={item.href}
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
            <Link
              href={esHref}
              hrefLang="es-AR"
              className="ml-2 inline-flex min-h-[44px] items-center rounded-[4px] border border-pampa/55 px-3.5 font-mono text-sm font-semibold uppercase tracking-wider text-pampa color-field hover:bg-pampa hover:text-chicago"
              title="Ver esta página en español"
            >
              ES · Español
            </Link>
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href={esHref}
              hrefLang="es-AR"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-pampa/55 px-3 font-mono text-xs font-semibold uppercase tracking-wider text-pampa color-field hover:bg-pampa hover:text-chicago"
            >
              ES
            </Link>
            <details className="relative">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center rounded-[4px] border border-pampa/35 px-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                Menu
              </summary>
              <nav
                aria-label="English mobile navigation"
                className="absolute right-0 z-50 mt-1 w-[min(16rem,80vw)] border border-pampa/30 bg-chicago-dark"
              >
                {EN_NAV.map((item) => {
                  const active = item.href === activePath;
                  return (
                    <Link
                      key={item.href}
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
                  Ver en Español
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
              href="/en"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              Visit Mataderos
            </Link>
            <Link
              href="/en/agenda"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              Weekend Agenda
            </Link>
            <Link
              href="/en/fair"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              Feria de Mataderos
            </Link>
            <Link
              href="/en/things-to-do"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              Things to Do
            </Link>
            <Link
              href={esHref}
              hrefLang="es-AR"
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              Portal en Español
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={mailtoUrl('Visitor inquiry · Mataderos.ar')}
              className="inline-flex min-h-[48px] items-center hover:underline hover:underline-offset-4"
            >
              {PORTAL_EMAIL}
            </a>
            <span>Mataderos · Comuna 9 · Buenos Aires</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
