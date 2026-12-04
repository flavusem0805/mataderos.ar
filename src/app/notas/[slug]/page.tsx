import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NotaFrame, RichText } from '@/components/notas/NotaFrame';
import { RedaccionAbiertaBand } from '@/components/RedaccionAbiertaBand';

const ElPlataInstagram = dynamic(() =>
  import('@/components/notas/ElPlataInstagram').then((mod) => mod.ElPlataInstagram)
);
import { portalUrl } from '@/lib/contact';
import { alternatesForSection, ogAlternateLocales, type GuideSection } from '@/lib/i18n/config';
import {
  NOTAS,
  actualidadDe,
  canonicalNota,
  formatFecha,
  getNota,
  hermanos,
  satelitesDe
} from '@/lib/notas';
import type { NotaResuelta } from '@/lib/notas';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';

interface NotaPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return NOTAS.map((nota) => ({ slug: nota.slug }));
}

const GUIDE_SECTION_BY_SLUG: Record<string, GuideSection> = {
  'feria-de-mataderos': 'fair',
  'que-hacer-en-mataderos': 'things-to-do'
};

export async function generateMetadata({ params }: NotaPageProps): Promise<Metadata> {
  const { slug } = await params;
  const nota = getNota(slug);
  if (!nota) return { title: 'Nota no encontrada · Mataderos.ar' };
  const url = canonicalNota(nota.slug);
  const guideSection = GUIDE_SECTION_BY_SLUG[nota.slug];
  const imageSrc = nota.image ? nota.image.src : '/og-image.jpg';
  const ogImages = nota.image
    ? [{ url: nota.image.src, alt: nota.image.alt }]
    : [{ url: '/og-image.jpg', alt: nota.title }];
  const publishedIso = `${nota.publishedAt}T12:00:00-03:00`;
  const metaTitleBase = nota.seoTitle ?? nota.title;
  const documentTitle =
    metaTitleBase.length <= 50 ? `${metaTitleBase} · Mataderos.ar` : metaTitleBase;
  return {
    title: documentTitle,
    description: nota.description,
    alternates: {
      canonical: url,
      ...(guideSection ? { languages: alternatesForSection(guideSection) } : {})
    },
    openGraph: {
      title: nota.title,
      description: nota.description,
      url,
      siteName: PORTAL_SITE_NAME,
      type: 'article',
      publishedTime: publishedIso,
      locale: 'es_AR',
      ...(guideSection ? { alternateLocale: ogAlternateLocales('es') } : {}),
      images: ogImages
    },
    twitter: {
      card: 'summary_large_image',
      title: nota.title,
      description: nota.description,
      images: [imageSrc]
    }
  };
}

function crumbJson(nota: NotaResuelta, pilar?: NotaResuelta) {
  const items = [
    { name: 'Inicio', item: portalUrl() },
    { name: 'Notas', item: portalUrl('/notas') }
  ];
  if (pilar) items.push({ name: pilar.title, item: canonicalNota(pilar.slug) });
  items.push({ name: nota.title, item: canonicalNota(nota.slug) });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.name,
      item: entry.item
    }))
  };
}

function articleJson(nota: NotaResuelta) {
  const publishedIso = `${nota.publishedAt}T12:00:00-03:00`;
  const url = canonicalNota(nota.slug);
  return {
    '@type': nota.type === 'actualidad' ? 'NewsArticle' : 'Article',
    headline: nota.title,
    description: nota.description,
    inLanguage: 'es-AR',
    datePublished: publishedIso,
    dateModified: publishedIso,
    wordCount: nota.words,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url
    },
    image: [nota.image ? portalUrl(nota.image.src) : portalUrl('/og-image.jpg')],
    articleSection: nota.category,
    author: {
      '@type': 'NewsMediaOrganization',
      '@id': portalUrl('/#organization'),
      name: PORTAL_SITE_NAME,
      url: portalUrl()
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      '@id': portalUrl('/#organization'),
      name: PORTAL_SITE_NAME,
      url: portalUrl(),
      logo: PORTAL_LOGO_JSON_LD
    }
  };
}

function GuiaIndex({
  pilar,
  includeActualidad = false
}: {
  pilar: NotaResuelta;
  includeActualidad?: boolean;
}) {
  const satelites = satelitesDe(pilar.slug);
  const actualidad = includeActualidad ? actualidadDe(pilar.slug) : [];
  return (
    <nav aria-label="En esta guía" className="my-8 border border-carbon bg-pampa-surface p-5 sm:p-6">
      <p className="font-mono text-base text-chicago">En esta guía</p>
      <ul className="mt-3 space-y-3">
        {satelites.map((nota) => (
          <li key={nota.slug}>
            <Link href={`/notas/${nota.slug}`} className="text-lg leading-snug underline decoration-carbon/25 underline-offset-4">
              {nota.title}
            </Link>
          </li>
        ))}
      </ul>
      {actualidad.length > 0 && (
        <div className="mt-6 border-t border-carbon/20 pt-5">
          <p className="font-mono text-base text-chicago">Actualidad relacionada</p>
          <ul className="mt-3 space-y-3">
            {actualidad.map((nota) => (
              <li key={nota.slug}>
                <Link href={`/notas/${nota.slug}`} className="text-lg leading-snug underline decoration-carbon/25 underline-offset-4">
                  {nota.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}

function ParteDe({ pilar }: { pilar: NotaResuelta }) {
  return (
    <p className="mt-4 font-mono text-base">
      Guía relacionada:{' '}
      <Link href={`/notas/${pilar.slug}`} className="text-chicago underline underline-offset-4">
        {pilar.title}
      </Link>
    </p>
  );
}

export default async function NotaPage({ params }: NotaPageProps) {
  const { slug } = await params;
  const nota = getNota(slug);
  if (!nota) notFound();
  const pilar = nota.pillarSlug ? getNota(nota.pillarSlug) : undefined;
  const siblings = hermanos(nota, 4);
  const typeLabel =
    nota.type === 'pilar' ? 'Guía troncal' : nota.type === 'actualidad' ? 'Actualidad' : 'Nota';
  const faqNode =
    nota.faq && nota.faq.length > 0
      ? {
          '@type': 'FAQPage',
          mainEntity: nota.faq.map((entry) => ({
            '@type': 'Question',
            name: entry.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: entry.answer
            }
          }))
        }
      : null;
  const json = {
    '@context': 'https://schema.org',
    '@graph': [articleJson(nota), crumbJson(nota, pilar), ...(faqNode ? [faqNode] : [])]
  };

  return (
    <NotaFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }} />
      <article className="editorial-container py-8 sm:py-12">
        <nav aria-label="Miga de pan" className="font-mono text-base text-chicago">
          <Link href="/" className="underline underline-offset-4">Inicio</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/notas" className="underline underline-offset-4">Notas</Link>
          {nota.type === 'actualidad' ? (
            <>
              <span aria-hidden="true"> / </span>
              <Link href="/notas?guia=actualidad" className="underline underline-offset-4">
                Actualidad
              </Link>
            </>
          ) : (
            pilar && (
              <>
                <span aria-hidden="true"> / </span>
                <Link href={`/notas/${pilar.slug}`} className="underline underline-offset-4">
                  Guía
                </Link>
              </>
            )
          )}
        </nav>

        <p className="mt-6 font-mono text-base">
          {typeLabel} · {nota.category} · {formatFecha(nota.publishedAt)} · {nota.readMinutes} min
        </p>
        <h1 className="mt-3 max-w-[22ch] font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05]">
          {nota.title}
        </h1>
        <p className="mt-4 max-w-[68ch] font-serif text-xl italic leading-snug sm:text-2xl">{nota.dek}</p>
        {pilar && <ParteDe pilar={pilar} />}

        {nota.image ? (
          <figure className="mt-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={nota.image.src}
                alt={nota.image.alt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 1100px"
                className="object-cover"
                style={{ objectPosition: nota.image.objectPosition ?? 'center' }}
              />
            </div>
            <figcaption className="mt-2 max-w-[75ch] font-mono text-base leading-relaxed">
              Foto: {nota.image.author}, {nota.image.taken}. {nota.image.alt} {nota.image.changes}{' '}
              <a href={nota.image.sourceUrl} className="underline underline-offset-4">
                Fuente
              </a>
            {' · '}
            <a href={nota.image.licenseUrl} className="underline underline-offset-4">
              {nota.image.license}
            </a>
            </figcaption>
          </figure>
        ) : (
          <div className="mt-8 max-w-[68ch] border border-carbon bg-cuero px-6 py-10 text-pampa sm:px-10">
            <p className="font-mono text-base uppercase tracking-wider text-pampa/80">
              {nota.placeLabel ?? nota.category}
            </p>
            <div className="my-4 border-t border-pampa/40" />
            <p className="font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold uppercase leading-[0.95]">
              {nota.title}
            </p>
          </div>
        )}

        {nota.slug === 'cine-teatro-el-plata' && <ElPlataInstagram />}

        {nota.type === 'pilar' && <GuiaIndex pilar={nota} />}

        <div className="mt-8 max-w-[68ch] text-lg leading-relaxed sm:text-xl">
          {nota.blocks.map((block, index) => {
            if (block.kind === 'flyers' && block.flyers?.length) {
              return (
                <section key={index} aria-label="Flyers de artistas invitados" className="my-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {block.flyers.map((flyer) => (
                      <figure key={flyer.src} className="overflow-hidden border border-carbon/20 bg-pampa-surface">
                        <div className="relative aspect-[3/4] w-full bg-chicago-dark">
                          <Image
                            src={flyer.src}
                            alt={flyer.alt}
                            fill
                            sizes="(max-width: 640px) 100vw, 340px"
                            className="object-cover"
                          />
                        </div>
                        <figcaption className="border-t border-carbon/15 px-3 py-2 font-mono text-xs text-carbon/85">
                          <span className="block font-semibold text-chicago">{flyer.title}</span>
                          <span className="text-carbon/70">{flyer.kicker}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <p className="mt-3 border-l-2 border-chicago bg-pampa-surface px-3.5 py-2.5 font-mono text-xs leading-relaxed text-carbon/85">
                    {block.text}{' '}
                    <a
                      href={block.flyers[0].sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-chicago underline underline-offset-4"
                    >
                      Publicación original
                    </a>
                    {' · '}
                    <a
                      href={block.flyers[0].pageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-chicago underline underline-offset-4"
                    >
                      Facebook oficial de la Feria de Mataderos
                    </a>
                    .
                  </p>
                </section>
              );
            }
            if (block.kind === 'figure' && block.image) {
              const foto = FOTOS[block.image];
              return (
                <figure key={index} className="my-8 min-w-0">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
                    <Image
                      src={foto.src}
                      alt={foto.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 720px"
                      className="object-cover"
                      style={{ objectPosition: 'objectPosition' in foto ? foto.objectPosition ?? 'center' : 'center' }}
                    />
                  </div>
                  <figcaption className="mt-2 font-mono text-base leading-relaxed">
                    {block.text ? `${block.text} ` : ''}
                    Foto: {foto.author}, {foto.taken}.{' '}
                    <a href={foto.sourceUrl} className="underline underline-offset-4">
                      Fuente
                    </a>
                    {' · '}
                    <a href={foto.licenseUrl} className="underline underline-offset-4">
                      {foto.license}
                    </a>
                    . {foto.changes}
                  </figcaption>
                </figure>
              );
            }
            if (block.kind === 'h2') {
              return (
                <h2 key={index} className="mb-3 mt-10 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
                  {block.text}
                </h2>
              );
            }
            if (block.kind === 'h3') {
              return (
                <h3 key={index} className="mb-2 mt-8 font-serif text-2xl font-semibold leading-tight">
                  {block.text}
                </h3>
              );
            }
            return (
              <p key={index} className="mb-5">
                <RichText text={block.text} />
              </p>
            );
          })}
        </div>

        {nota.datos && (
          <aside className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6" aria-label={nota.datos.title}>
            <h2 className="font-mono text-base text-chicago">{nota.datos.title}</h2>
            <dl className="mt-4 divide-y divide-carbon/20">
              {nota.datos.rows.map((row) => (
                <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
                  <dt className="font-semibold sm:col-span-4">{row.label}</dt>
                  <dd className="sm:col-span-8">{row.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}

        {nota.type === 'actualidad' && (
          <div className="mt-8 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
            <p className="font-mono text-sm uppercase tracking-wider text-chicago">Agenda actualizada</p>
            <p className="mt-2 text-base leading-relaxed text-carbon/85">
              Todas las fechas, horarios, direcciones, fuentes y descargas al calendario (.ics) están reunidas en la agenda interactiva.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/agenda"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-chicago px-5 text-base font-semibold text-pampa hover:bg-chicago-dark color-field"
              >
                Abrir la agenda completa
              </Link>
            </div>
          </div>
        )}

        {nota.type === 'pilar' && (
          <div className="mt-12">
            <GuiaIndex pilar={nota} includeActualidad />
          </div>
        )}

        {(pilar || siblings.length > 0) && (
          <div className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6">
            {pilar && <ParteDe pilar={pilar} />}
            {siblings.length > 0 && (
              <>
                <h2 className="mt-6 font-serif text-2xl font-semibold">
                  {nota.type === 'actualidad' ? 'Más actualidad del barrio' : 'En la misma guía'}
                </h2>
                <ul className="mt-3 space-y-3">
                  {siblings.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/notas/${item.slug}`} className="text-lg underline decoration-carbon/25 underline-offset-4">
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}

        {nota.faq && nota.faq.length > 0 && (
          <section
            className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
            aria-labelledby="preguntas-frecuentes"
          >
            <h2 id="preguntas-frecuentes" className="font-mono text-base text-chicago">
              Preguntas frecuentes
            </h2>
            <dl className="mt-4 divide-y divide-carbon/20">
              {nota.faq.map((entry) => (
                <div key={entry.question} className="py-4">
                  <dt className="font-serif text-xl font-semibold leading-snug text-carbon">
                    {entry.question}
                  </dt>
                  <dd className="mt-2 text-lg leading-relaxed text-carbon/90">{entry.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6" aria-labelledby="fuentes">
          <h2 id="fuentes" className="font-mono text-base text-chicago">
            Fuentes
          </h2>
          <ul className="mt-4 space-y-3 text-lg leading-snug">
            {nota.fuentes.map((fuente) => (
              <li key={fuente.url}>
                <a href={fuente.url} target="_blank" className="underline underline-offset-4" rel="noopener noreferrer">
                  {fuente.title}
                </a>
                <span className="mt-1 block font-mono text-base">{fuente.publisher}</span>
              </li>
            ))}
          </ul>
        </section>

        <RedaccionAbiertaBand variant="notas" compact contextTitle={nota.title} />
      </article>
    </NotaFrame>
  );
}
