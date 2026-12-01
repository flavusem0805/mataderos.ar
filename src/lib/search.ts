export type SearchKind = 'agenda' | 'comercio' | 'emprendedor' | 'nota';

export interface SearchIndexItem {
  id: string;
  kind: SearchKind;
  title: string;
  subtitle: string;
  category: string;
  place: string;
  href: string;
  keywords: string;
  startsAt?: string;
  endsAt?: string;
  dateBadge?: string;
  featured?: boolean;
  publishedAt?: string;
  isFree?: boolean;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
