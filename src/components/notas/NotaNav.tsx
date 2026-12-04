'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavItem {
  href: string;
  label: string;
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href.startsWith('/#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function resolveEnHref(pathname: string): string {
  if (pathname === '/agenda' || pathname.startsWith('/agenda/')) return '/en/agenda';
  if (pathname === '/notas/feria-de-mataderos') return '/en/fair';
  if (pathname === '/notas/que-hacer-en-mataderos') return '/en/things-to-do';
  return '/en';
}

export function NotaNav({ links }: { links: NavItem[] }) {
  const pathname = usePathname() ?? '/';
  const enHref = resolveEnHref(pathname);

  return (
    <>
      <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
        {links.map((link) => {
          const active = isActivePath(pathname, link.href);
          if (link.href === '/sumate') {
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`ml-2 inline-flex min-h-[48px] items-center rounded-[4px] border px-4 text-base font-semibold color-field ${
                  active
                    ? 'border-pampa bg-pampa text-chicago'
                    : 'border-pampa/50 hover:bg-pampa hover:text-chicago'
                }`}
              >
                {link.label}
              </Link>
            );
          }
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={`inline-flex min-h-[48px] items-center px-3 text-base font-medium underline-offset-4 hover:underline ${
                active ? 'underline font-semibold' : ''
              }`}
            >
              {link.label}
            </Link>
          );
        })}
        <Link
          href={enHref}
          hrefLang="en"
          title="English visitor guide"
          aria-label="Switch to English"
          className="ml-2 inline-flex min-h-[44px] items-center rounded-[4px] border border-pampa/35 px-3 font-mono text-xs font-semibold uppercase tracking-wider text-pampa/90 color-field hover:bg-pampa hover:text-chicago"
        >
          EN
        </Link>
      </nav>

      <div className="flex items-center gap-1.5 lg:hidden sm:gap-2">
        <Link
          href={enHref}
          hrefLang="en"
          title="English visitor guide"
          aria-label="Switch to English"
          className="inline-flex min-h-[44px] items-center rounded-[4px] border border-pampa/40 px-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-pampa color-field hover:bg-pampa hover:text-chicago sm:min-h-[48px] sm:px-3"
        >
          EN
        </Link>

        <Link
          href="/sumate"
          aria-current={isActivePath(pathname, '/sumate') ? 'page' : undefined}
          className={`inline-flex min-h-[44px] items-center rounded-[4px] border px-3 text-sm font-semibold color-field sm:min-h-[48px] sm:px-4 sm:text-base ${
            isActivePath(pathname, '/sumate')
              ? 'border-pampa bg-pampa text-chicago'
              : 'border-pampa/50 text-pampa hover:bg-pampa hover:text-chicago'
          }`}
        >
          Sumate
        </Link>

        <details className="relative">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center rounded-[4px] border border-pampa/35 px-3 text-sm font-semibold sm:min-h-[48px] sm:text-base [&::-webkit-details-marker]:hidden">
            Menú
          </summary>
          <nav
            aria-label="Secciones"
            className="absolute right-0 z-50 mt-1 w-[min(18rem,80vw)] border border-pampa/30 bg-chicago-dark"
          >
            {links.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center border-t border-pampa/15 px-4 ${
                    active ? 'bg-pampa/15 font-semibold' : ''
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </details>
      </div>
    </>
  );
}
