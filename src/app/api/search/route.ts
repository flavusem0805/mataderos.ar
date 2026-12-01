import { NextResponse } from 'next/server';
import { NOTAS } from '@/lib/notas';
import type { SearchIndexItem } from '@/lib/search';
import { fetchAgendaItems, fetchBusinesses, fetchEmprendedores } from '@/lib/supabase';

export const revalidate = 300;

export async function GET() {
  const [agendaItems, businesses, emprendedores] = await Promise.all([
    fetchAgendaItems(),
    fetchBusinesses(),
    fetchEmprendedores()
  ]);

  const items: SearchIndexItem[] = [
    ...agendaItems.map((item): SearchIndexItem => ({
      id: `agenda:${item.id}`,
      kind: 'agenda',
      title: item.title,
      subtitle: `${item.venueName} · ${item.timeLabel}`,
      category: item.category,
      place: item.place,
      href: `/agenda#${encodeURIComponent(item.id)}`,
      keywords: [
        item.description,
        item.venueName,
        item.place,
        item.highlightTag,
        item.priceLabel,
        item.category
      ]
        .filter(Boolean)
        .join(' '),
      startsAt: item.startsAt,
      endsAt: item.endsAt,
      dateBadge: item.dateBadge,
      isFree: item.isFree
    })),
    ...businesses.map((business): SearchIndexItem => ({
      id: `comercio:${business.slug}`,
      kind: 'comercio',
      title: business.name,
      subtitle: `${business.category} · ${business.address}`,
      category: business.category,
      place: business.zone,
      href: `/comercio/${business.slug}`,
      keywords: [
        business.tagline,
        business.description,
        business.address,
        business.nearCorner,
        business.zone,
        business.category
      ]
        .filter(Boolean)
        .join(' '),
      featured: Boolean(business.featured)
    })),
    ...emprendedores.map((emp): SearchIndexItem => ({
      id: `emprendedor:${emp.slug}`,
      kind: 'emprendedor',
      title: emp.displayName,
      subtitle: `${emp.category} · ${emp.feriaName ?? emp.zone}`,
      category: emp.category,
      place: emp.zone,
      href: `/emprendedores/${emp.slug}`,
      keywords: [
        emp.tagline,
        emp.offerText,
        emp.feriaName,
        emp.puestoLabel,
        emp.address,
        emp.zone,
        emp.category
      ]
        .filter(Boolean)
        .join(' '),
      featured: emp.isFounder
    })),
    ...NOTAS.map((nota): SearchIndexItem => ({
      id: `nota:${nota.slug}`,
      kind: 'nota',
      title: nota.title,
      subtitle: `${nota.category}${nota.placeLabel ? ` · ${nota.placeLabel}` : ''}`,
      category: nota.category,
      place: nota.placeLabel ?? 'Mataderos',
      href: `/notas/${nota.slug}`,
      keywords: [nota.dek, nota.description, nota.category, nota.placeLabel]
        .filter(Boolean)
        .join(' '),
      publishedAt: nota.publishedAt
    }))
  ];

  return NextResponse.json(
    { items },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600'
      }
    }
  );
}
