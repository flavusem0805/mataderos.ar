import type { Metadata } from 'next';
import Link from 'next/link';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { RedaccionAbiertaBand } from '@/components/RedaccionAbiertaBand';
import {
  NotasPortada,
  type FiltroItem,
  type GuiaSlug,
  type GuiaSummaryData,
  type NotaCardData
} from '@/components/notas/NotasPortada';
import { portalUrl } from '@/lib/contact';
import {
  ACTUALIDAD_FILTRO,
  GUIAS,
  NOTAS,
  canonicalNota,
  extractoDe,
  formatFecha,
  getNota,
  guiaDe,
  notasDeGuia,
  type NotaResuelta
} from '@/lib/notas';
import type { Foto } from '@/lib/notas/media';
import { PORTAL_SITE_NAME } from '@/lib/seo';

const PRIMERA_FOTO = NOTAS.find((nota) => nota.image)?.image;
const PORTADA_OG = PRIMERA_FOTO
  ? { url: PRIMERA_FOTO.src, alt: PRIMERA_FOTO.alt }
  : { url: '/og-image.jpg', alt: 'Notas de Mataderos · actualidad, historia, feria y cultura' };

export const metadata: Metadata = {
  title: 'Notas de Mataderos · actualidad, historia, feria y cultura',
  description:
    'Actualidad, historia, feria, patrimonio y cultura de Mataderos, Comuna 9. Guías del barrio y notas, de la más reciente a la más antigua.',
  alternates: { canonical: portalUrl('/notas') },
  openGraph: {
    title: 'Notas de Mataderos · actualidad, historia, feria y cultura',
    description:
      'Actualidad, historia, feria, patrimonio y cultura de Mataderos, Comuna 9. Guías del barrio y notas, de la más reciente a la más antigua.',
    url: portalUrl('/notas'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [PORTADA_OG]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Notas de Mataderos · actualidad, historia, feria y cultura',
    description:
      'Actualidad, historia, feria, patrimonio y cultura de Mataderos, Comuna 9. Guías del barrio y notas, de la más reciente a la más antigua.',
    images: [PORTADA_OG.url]
  }
};

function fotoDe(nota: NotaResuelta): Foto | undefined {
  if (nota.image?.src) return nota.image;
  if (nota.type !== 'actualidad' && nota.pillarSlug) {
    const pilar = getNota(nota.pillarSlug);
    if (pilar?.image?.src) return pilar.image;
  }
  return undefined;
}

const FILTROS: FiltroItem[] = [
  { slug: '', label: 'Todas', href: '/notas' },
  { slug: ACTUALIDAD_FILTRO.slug, label: ACTUALIDAD_FILTRO.label, href: '/notas?guia=actualidad' },
  ...GUIAS.map((guia) => ({
    slug: guia.slug,
    label: guia.label,
    href: `/notas?guia=${guia.slug}`
  }))
];

export default function NotasIndexPage() {
  const cards: NotaCardData[] = NOTAS.map((nota) => {
    const guia = guiaDe(nota);
    const filterSlugs: GuiaSlug[] = [];
    if (nota.type === 'actualidad') filterSlugs.push('actualidad');
    if (guia && !filterSlugs.includes(guia.slug)) filterSlugs.push(guia.slug);

    return {
      slug: nota.slug,
      title: nota.title,
      extracto: extractoDe(nota),
      fechaLabel: formatFecha(nota.publishedAt),
      readMinutes: nota.readMinutes,
      type: nota.type,
      category: nota.category,
      guiaSlug: guia?.slug,
      guiaLabel: guia?.label,
      filterSlugs,
      placeLabel: nota.placeLabel,
      foto: fotoDe(nota)
    };
  });

  const guias: GuiaSummaryData[] = GUIAS.flatMap((guia) => {
    const pilar = getNota(guia.pillarSlug);
    if (!pilar) return [];
    const total = notasDeGuia(guia.pillarSlug).length;
    return [
      {
        slug: guia.slug,
        label: guia.label,
        pilarSlug: pilar.slug,
        pilarTitle: pilar.title,
        category: pilar.category,
        totalLabel: total === 1 ? '1 nota' : `${total} notas`,
        foto: fotoDe(pilar),
        placeLabel: pilar.placeLabel
      }
    ];
  });

  const json = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'Notas de Mataderos',
        description: 'Actualidad, historia, feria, patrimonio y cultura de Mataderos.',
        inLanguage: 'es-AR',
        url: portalUrl('/notas'),
        isPartOf: { '@id': portalUrl('/#website') },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: NOTAS.length,
          itemListElement: NOTAS.map((nota, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: nota.title,
            url: canonicalNota(nota.slug)
          }))
        }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'Notas', item: portalUrl('/notas') }
        ]
      }
    ]
  };

  return (
    <NotaFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
      <NotasPortada notas={cards} guias={guias} filtros={FILTROS} />
      <RedaccionAbiertaBand id="enviar-dato" variant="notas" />
      <div className="editorial-container bg-pampa">
        <p className="font-mono text-base">
          <Link
            href="/notas/creditos"
            className="inline-flex min-h-[48px] items-center text-carbon/80 underline decoration-carbon/30 underline-offset-4"
          >
            Fotos y licencias
          </Link>
        </p>
      </div>
    </NotaFrame>
  );
}
