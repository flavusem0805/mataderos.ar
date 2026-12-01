'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Home, Newspaper, Search, Store } from 'lucide-react';

const MobileSearchModal = dynamic(
  () => import('./MobileSearchModal').then((mod) => mod.MobileSearchModal),
  { ssr: false }
);

interface BottomNavItem {
  id: string;
  href: string;
  label: string;
  icon: typeof Home;
  match: (pathname: string) => boolean;
}

const LEFT_ITEMS: BottomNavItem[] = [
  {
    id: 'nav-inicio',
    href: '/',
    label: 'Inicio',
    icon: Home,
    match: (pathname) => pathname === '/'
  },
  {
    id: 'nav-directorio',
    href: '/directorio',
    label: 'Directorio',
    icon: Store,
    match: (pathname) =>
      pathname === '/directorio' ||
      pathname.startsWith('/directorio/') ||
      pathname === '/emprendedores' ||
      pathname.startsWith('/emprendedores/')
  }
];

const RIGHT_ITEMS: BottomNavItem[] = [
  {
    id: 'nav-agenda',
    href: '/agenda',
    label: 'Agenda',
    icon: Calendar,
    match: (pathname) => pathname === '/agenda' || pathname.startsWith('/agenda/')
  },
  {
    id: 'nav-notas',
    href: '/notas',
    label: 'Notas',
    icon: Newspaper,
    match: (pathname) => pathname === '/notas' || pathname.startsWith('/notas/')
  }
];

function warmSearch() {
  void import('./MobileSearchModal').then((mod) => mod.prefetchSearchIndex());
}

export function MobileBottomBar() {
  const pathname = usePathname() ?? '/';
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const buscarBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setPendingHref(null);
    setSearchOpen(false);
  }, [pathname]);

  const handleCloseSearch = useCallback(() => {
    setSearchOpen(false);
    window.requestAnimationFrame(() => {
      buscarBtnRef.current?.focus();
    });
  }, []);

  const effectivePath = pendingHref ?? pathname;

  const renderNavLink = (item: BottomNavItem) => {
    const active = !searchOpen && item.match(effectivePath);
    const Icon = item.icon;
    return (
      <Link
        key={item.id}
        id={item.id}
        href={item.href}
        prefetch={true}
        aria-current={active ? 'page' : undefined}
        onClick={() => {
          setSearchOpen(false);
          if (!item.match(pathname)) {
            setPendingHref(item.href);
          }
        }}
        className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-0.5 py-2 text-center transition-colors duration-100 active:bg-pampa/20 ${
          active
            ? 'bg-pampa/15 font-semibold text-pampa before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-pampa'
            : 'bg-carbon text-pampa/75 hover:bg-pampa/10 hover:text-pampa'
        }`}
      >
        <Icon
          className="h-5 w-5 shrink-0"
          strokeWidth={active ? 2 : 1.5}
          aria-hidden="true"
        />
        <span className="whitespace-nowrap font-mono text-[9.5px] uppercase leading-none tracking-[-0.02em] min-[390px]:text-[10.5px] min-[390px]:tracking-normal">
          {item.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Navegación rápida móvil"
        data-surface="dark"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-pampa/25 bg-carbon text-pampa pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-5 divide-x divide-pampa/15">
          {LEFT_ITEMS.map(renderNavLink)}

          <button
            ref={buscarBtnRef}
            id="nav-buscar"
            type="button"
            aria-label="Buscar en Mataderos.ar"
            aria-expanded={searchOpen}
            aria-controls="mobile-search-dialog"
            onPointerDown={warmSearch}
            onFocus={warmSearch}
            onClick={() => setSearchOpen(true)}
            className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-0.5 py-2 text-center font-semibold text-pampa transition-colors duration-100 ${
              searchOpen
                ? 'bg-chicago-dark before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-pampa'
                : 'bg-chicago hover:bg-chicago-dark active:bg-chicago-dark'
            }`}
          >
            <Search className="h-5 w-5 shrink-0" strokeWidth={2.1} aria-hidden="true" />
            <span className="whitespace-nowrap font-mono text-[9.5px] uppercase leading-none tracking-[0.02em] min-[390px]:text-[10.5px]">
              Buscar
            </span>
          </button>

          {RIGHT_ITEMS.map(renderNavLink)}
        </div>
      </nav>

      {searchOpen && <MobileSearchModal open={searchOpen} onClose={handleCloseSearch} />}
    </>
  );
}
