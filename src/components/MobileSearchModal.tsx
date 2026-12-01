'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  Newspaper,
  Search,
  Sparkles,
  Store,
  X
} from 'lucide-react';
import { agendaStatus, formatBaShortDate } from '@/lib/agenda';
import {
  normalizeSearchText,
  type SearchIndexItem,
  type SearchKind
} from '@/lib/search';

const QUICK_CHIPS = ['Feria', 'VANTAGE', 'Colonias', 'Veterinaria', 'El Plata', 'Chicago'];

const KIND_TABS: { id: 'todos' | SearchKind; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'comercio', label: 'Comercios' },
  { id: 'emprendedor', label: 'Emprendedores' },
  { id: 'nota', label: 'Notas' }
];

let cachedItems: SearchIndexItem[] | null = null;
let inFlightFetch: Promise<SearchIndexItem[]> | null = null;

export function prefetchSearchIndex(): Promise<SearchIndexItem[]> {
  if (cachedItems) return Promise.resolve(cachedItems);
  if (!inFlightFetch) {
    inFlightFetch = fetch('/api/search')
      .then((res) => {
        if (!res.ok) throw new Error('Error al cargar el buscador');
        return res.json() as Promise<{ items: SearchIndexItem[] }>;
      })
      .then((payload) => {
        cachedItems = Array.isArray(payload.items) ? payload.items : [];
        return cachedItems;
      })
      .finally(() => {
        inFlightFetch = null;
      });
  }
  return inFlightFetch;
}

interface IndexedEntry {
  item: SearchIndexItem;
  normTitle: string;
  normMeta: string;
  normAll: string;
  agendaState: 'in-progress' | 'upcoming' | 'past' | null;
  startTs: number;
}

function getBadgeLabel(entry: IndexedEntry): { text: string; className: string } {
  const { item, agendaState } = entry;
  if (item.kind === 'agenda') {
    if (agendaState === 'in-progress') {
      return { text: 'Agenda · En curso', className: 'bg-chicago text-pampa' };
    }
    if (agendaState === 'upcoming') {
      const dateStr = item.dateBadge ?? formatBaShortDate(entry.startTs);
      return {
        text: `Agenda · ${dateStr}`,
        className: 'border border-chicago/35 bg-pampa-deep text-chicago-dark'
      };
    }
    return { text: 'Agenda · Pasado', className: 'bg-carbon/10 text-carbon/70' };
  }
  if (item.kind === 'comercio') {
    return { text: 'Comercio', className: 'bg-carbon text-pampa' };
  }
  if (item.kind === 'emprendedor') {
    return { text: 'Emprendedor', className: 'bg-cuero text-pampa' };
  }
  return {
    text: 'Nota',
    className: 'border border-carbon/25 bg-pampa-deep text-carbon'
  };
}

function KindIcon({ kind }: { kind: SearchKind }) {
  if (kind === 'agenda') return <Calendar className="h-4 w-4 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />;
  if (kind === 'comercio') return <Store className="h-4 w-4 shrink-0 text-carbon" strokeWidth={1.75} aria-hidden="true" />;
  if (kind === 'emprendedor') return <Sparkles className="h-4 w-4 shrink-0 text-cuero" strokeWidth={1.75} aria-hidden="true" />;
  return <Newspaper className="h-4 w-4 shrink-0 text-carbon/80" strokeWidth={1.75} aria-hidden="true" />;
}

export function MobileSearchModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'todos' | SearchKind>('todos');
  const [items, setItems] = useState<SearchIndexItem[] | null>(cachedItems);
  const [loading, setLoading] = useState(cachedItems === null);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadIndex = useCallback(() => {
    setError(false);
    setLoading(cachedItems === null);
    prefetchSearchIndex()
      .then((loaded) => {
        setItems(loaded);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!open) return;
    loadIndex();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, loadIndex, onClose]);

  const indexed = useMemo<IndexedEntry[]>(() => {
    if (!items) return [];
    const now = Date.now();
    return items.map((item) => {
      const normTitle = normalizeSearchText(item.title);
      const normMeta = normalizeSearchText(`${item.subtitle} ${item.category} ${item.place}`);
      const normAll = `${normTitle} ${normMeta} ${normalizeSearchText(item.keywords)}`;
      const agendaState =
        item.kind === 'agenda' && item.startsAt && item.endsAt
          ? agendaStatus({ startsAt: item.startsAt, endsAt: item.endsAt }, now)
          : null;
      const startTs = item.startsAt ? Date.parse(item.startsAt) : 0;
      return { item, normTitle, normMeta, normAll, agendaState, startTs };
    });
  }, [items]);

  const normalizedQuery = useMemo(() => normalizeSearchText(query), [query]);

  const featuredEntries = useMemo<IndexedEntry[]>(() => {
    const agendaLiveOrNext = indexed
      .filter(
        (e) =>
          e.item.kind === 'agenda' &&
          (e.agendaState === 'in-progress' || e.agendaState === 'upcoming')
      )
      .sort((a, b) => a.startTs - b.startTs)
      .slice(0, 3);
    const comerciosFeatured = indexed
      .filter((e) => e.item.kind === 'comercio' && e.item.featured)
      .slice(0, 2);
    const latestNotas = indexed
      .filter((e) => e.item.kind === 'nota')
      .slice(0, 2);

    const combined = [...agendaLiveOrNext, ...comerciosFeatured, ...latestNotas];
    if (kindFilter === 'todos') return combined;
    return indexed
      .filter((e) => e.item.kind === kindFilter)
      .slice(0, 8);
  }, [indexed, kindFilter]);

  const { results, totalMatches } = useMemo(() => {
    if (!normalizedQuery) return { results: [] as IndexedEntry[], totalMatches: 0 };
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return { results: [] as IndexedEntry[], totalMatches: 0 };

    const scored: { entry: IndexedEntry; score: number }[] = [];

    for (const entry of indexed) {
      if (kindFilter !== 'todos' && entry.item.kind !== kindFilter) continue;
      if (!tokens.every((token) => entry.normAll.includes(token))) continue;

      let score = 0;
      if (entry.normTitle.startsWith(normalizedQuery)) score += 120;
      else if (entry.normTitle.includes(normalizedQuery)) score += 70;

      for (const token of tokens) {
        if (entry.normTitle.includes(token)) score += 30;
        if (entry.normMeta.includes(token)) score += 15;
        score += 5;
      }

      if (entry.item.kind === 'agenda') {
        if (entry.agendaState === 'in-progress') score += 25;
        else if (entry.agendaState === 'upcoming') score += 20;
        else if (entry.agendaState === 'past') score -= 25;
      }
      if (entry.item.featured) score += 10;

      scored.push({ entry, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return {
      results: scored.slice(0, 30).map((s) => s.entry),
      totalMatches: scored.length
    };
  }, [indexed, kindFilter, normalizedQuery]);

  if (!open) return null;

  const showingResults = normalizedQuery.length > 0;
  const displayedEntries = showingResults ? results : featuredEntries;

  return (
    <div
      id="mobile-search-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-search-title"
      className="fixed inset-0 z-[100] flex flex-col bg-pampa text-carbon lg:hidden"
    >
      {/* Top header */}
      <div
        data-surface="dark"
        className="flex min-h-[56px] shrink-0 items-center justify-between border-b border-pampa/20 bg-chicago px-4 text-pampa"
      >
        <div className="flex items-center gap-2.5">
          <Search className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <h2
            id="mobile-search-title"
            className="font-display text-xl font-semibold uppercase tracking-tight"
          >
            Buscar en Mataderos.ar
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar buscador"
          className="-mr-2 inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 px-2 font-mono text-xs uppercase tracking-wider text-pampa hover:bg-chicago-dark"
        >
          <span>Cerrar</span>
          <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Search input & filter bar */}
      <div className="shrink-0 border-b border-carbon/20 bg-pampa-surface px-4 pb-3 pt-3">
        <div className="relative flex items-center">
          <Search
            className="pointer-events-none absolute left-3.5 h-5 w-5 text-chicago"
            strokeWidth={2}
            aria-hidden="true"
          />
          <label htmlFor="mobile-search-input" className="sr-only">
            Buscar eventos, comercios, emprendedores o notas en Mataderos
          </label>
          <input
            ref={inputRef}
            id="mobile-search-input"
            type="text"
            role="searchbox"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Evento, comercio, rubro, calle o tema..."
            className="min-h-[48px] w-full rounded-[2px] border border-carbon/40 bg-pampa py-2.5 pl-11 pr-11 text-base text-carbon placeholder:text-carbon/55 focus:border-chicago focus:outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Limpiar búsqueda"
              className="absolute right-1 inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-carbon/70 hover:text-carbon"
            >
              <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Category filter chips */}
        <div
          className="mt-2.5 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filtrar por sección"
        >
          {KIND_TABS.map((tab) => {
            const active = kindFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setKindFilter(tab.id)}
                className={`inline-flex min-h-[34px] shrink-0 items-center rounded-[2px] border px-2.5 font-mono text-[11px] uppercase tracking-wide transition-colors ${
                  active
                    ? 'border-carbon bg-carbon text-pampa'
                    : 'border-carbon/25 bg-pampa text-carbon/85 hover:border-carbon/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-10">
        {!showingResults && (
          <div className="mb-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-carbon/70">
              Búsquedas rápidas
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    inputRef.current?.focus();
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-[2px] border border-chicago/35 bg-pampa-surface px-3 font-mono text-xs font-medium uppercase tracking-wide text-chicago-dark hover:bg-chicago hover:text-pampa"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="border border-carbon/20 bg-pampa-surface p-4 font-mono text-xs uppercase tracking-wider text-carbon/75">
            Cargando guía de Mataderos...
          </div>
        ) : error ? (
          <div className="border border-ladrillo/40 bg-pampa-surface p-4">
            <p className="text-base text-carbon">No pudimos cargar el buscador en este momento.</p>
            <button
              type="button"
              onClick={loadIndex}
              className="mt-3 inline-flex min-h-[44px] items-center rounded-[2px] bg-chicago px-4 font-mono text-xs uppercase tracking-wider text-pampa"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            <div className="mb-2.5 flex items-baseline justify-between gap-2">
              <p className="font-mono text-[11px] uppercase tracking-wider text-carbon/70" role="status">
                {showingResults
                  ? totalMatches === 0
                    ? `Sin coincidencias para "${query.trim()}"`
                    : `${totalMatches} ${totalMatches === 1 ? 'resultado' : 'resultados'}${
                        totalMatches > results.length ? ` (mostrando ${results.length})` : ''
                      }`
                  : 'Sugeridos en el barrio'}
              </p>
            </div>

            {showingResults && totalMatches === 0 ? (
              <div className="border border-carbon/20 bg-pampa-surface p-5">
                <p className="font-serif text-lg leading-snug text-carbon">
                  No encontramos eventos, comercios ni notas con &ldquo;{query.trim()}&rdquo;.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setKindFilter('todos');
                      inputRef.current?.focus();
                    }}
                    className="inline-flex min-h-[44px] items-center rounded-[2px] bg-chicago px-4 font-mono text-xs uppercase tracking-wider text-pampa"
                  >
                    Limpiar búsqueda
                  </button>
                  <Link
                    href="/directorio"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center rounded-[2px] border border-carbon/35 bg-pampa px-4 font-mono text-xs uppercase tracking-wider text-carbon"
                  >
                    Ir al Directorio
                  </Link>
                  <Link
                    href="/agenda"
                    onClick={onClose}
                    className="inline-flex min-h-[44px] items-center rounded-[2px] border border-carbon/35 bg-pampa px-4 font-mono text-xs uppercase tracking-wider text-carbon"
                  >
                    Ver Agenda
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-carbon/15 border border-carbon/20 bg-pampa-surface">
                {displayedEntries.map((entry) => {
                  const badge = getBadgeLabel(entry);
                  return (
                    <li key={entry.item.id}>
                      <Link
                        href={entry.item.href}
                        onClick={onClose}
                        className="flex min-h-[60px] items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-pampa-deep active:bg-pampa-deep"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <KindIcon kind={entry.item.kind} />
                            <span
                              className={`inline-block px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none tracking-wider ${badge.className}`}
                            >
                              {badge.text}
                            </span>
                          </div>
                          <p className="mt-1.5 font-display text-lg font-semibold uppercase leading-tight text-carbon">
                            {entry.item.title}
                          </p>
                          <p className="mt-0.5 text-sm leading-snug text-carbon/75">
                            {entry.item.subtitle}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-chicago"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
