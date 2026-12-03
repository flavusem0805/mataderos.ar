'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Calendar, FileText, Newspaper, Store } from 'lucide-react';
import { SUMATE_IDENTITY_LAYERS, type IdentityLayerKey } from '@/content/sumate';
import { RevealOnScroll } from '@/components/sumate/RevealOnScroll';

function LayerBadgeIcon({ id }: { id: IdentityLayerKey }) {
  switch (id) {
    case 'vitrina':
      return <Store className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case 'catalogo':
      return <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case 'agenda':
      return <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case 'nota':
      return <Newspaper className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
  }
}

export function IdentityLayers() {
  return (
    <section
      id="identidad-viva"
      aria-labelledby="identidad-viva-heading"
      className="section-pad border-b border-carbon/15 bg-pampa"
    >
      <div className="editorial-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[66ch]">
            <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
              {SUMATE_IDENTITY_LAYERS.eyebrow}
            </p>
            <h2
              id="identidad-viva-heading"
              className="mt-2 font-display text-[clamp(2rem,5vw,3.35rem)] font-semibold uppercase leading-[0.94] text-carbon"
            >
              {SUMATE_IDENTITY_LAYERS.title}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-carbon/85 sm:text-lg">
              {SUMATE_IDENTITY_LAYERS.subtitle}
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-wider text-chicago md:hidden">
            Deslizá las 4 capas →
          </p>
        </div>

        {/* Mobile: carrusel horizontal compacto (.snap-row) para no alargar el scroll */}
        <div className="snap-row -mx-[var(--gutter)] mt-6 flex gap-4 overflow-x-auto px-[var(--gutter)] pb-2 md:hidden">
          {SUMATE_IDENTITY_LAYERS.items.map((item) => (
            <article
              key={item.id}
              className="flex w-[84%] shrink-0 flex-col border border-carbon bg-pampa-surface"
            >
              <div className="relative aspect-[16/9] w-full border-b border-carbon bg-carbon">
                <Image
                  src={item.photo.src}
                  alt={item.photo.alt}
                  fill
                  loading="lazy"
                  sizes="84vw"
                  className="object-cover"
                  style={{ objectPosition: item.photo.objectPosition ?? 'center' }}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-transparent to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 bg-chicago px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-pampa">
                  <LayerBadgeIcon id={item.id} />
                  <span>{item.number}</span>
                </span>
                <span className="absolute bottom-2.5 left-3 border border-pampa/40 bg-carbon/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-pampa">
                  {item.exampleTag}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="font-serif text-xl font-semibold leading-snug text-carbon">
                  {item.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-chicago">{item.subtitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-carbon/85">{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        {/* Tablet / Desktop: grilla editorial de 4 tarjetas visuales */}
        <div className="mt-8 hidden gap-5 md:grid md:grid-cols-2 xl:grid-cols-4">
          {SUMATE_IDENTITY_LAYERS.items.map((item, idx) => (
            <RevealOnScroll key={item.id} delayMs={idx * 80} className="h-full">
              <article className="sumate-card-lift flex h-full flex-col border border-carbon bg-pampa-surface">
                <div className="sumate-photo-zoom relative aspect-[16/10] w-full border-b border-carbon bg-carbon">
                  <Image
                    src={item.photo.src}
                    alt={item.photo.alt}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1280px) 23vw, 46vw"
                    className="object-cover"
                    style={{ objectPosition: item.photo.objectPosition ?? 'center' }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase text-pampa">
                    <LayerBadgeIcon id={item.id} />
                    <span>Capa {item.number}</span>
                  </span>
                  <span className="absolute bottom-2.5 left-3 border border-pampa/40 bg-carbon/85 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-pampa">
                    {item.exampleTag}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                    {item.subtitle}
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-carbon">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-carbon/85 sm:text-base">
                    {item.description}
                  </p>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>

        <p className="mt-4 font-mono text-[11px] text-carbon/65">
          Fotografías del barrio (La Esperanza, Feria de Mataderos, Cine Teatro El Plata y Bar Oviedo) ·{' '}
          <Link href="/notas/creditos" className="underline underline-offset-2 hover:text-chicago">
            Ver autores y licencias
          </Link>
        </p>
      </div>
    </section>
  );
}
