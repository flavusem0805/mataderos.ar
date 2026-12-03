'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { SUMATE_HOW_IT_WORKS } from '@/content/sumate';
import { FOTOS, type Foto } from '@/lib/notas/media';
import { trackSumateEvent } from '@/lib/sumate-analytics';
import { RevealOnScroll } from '@/components/sumate/RevealOnScroll';

const STEP_VISUALS: Array<{ photo: Foto; badge: string }> = [
  {
    photo: FOTOS.frente,
    badge: '2 min · WhatsApp'
  },
  {
    photo: FOTOS.corrales,
    badge: 'Fotos reales + QR'
  },
  {
    photo: FOTOS.glorias,
    badge: 'Ofertas, agenda y notas'
  }
];

export function HowItWorks() {
  const handleCtaClick = () => {
    trackSumateEvent('sumate_cta_click', { location: 'how' });
    trackSumateEvent('sumate_whatsapp_click', { location: 'how' });
  };

  return (
    <section
      id="como-funciona"
      aria-labelledby="como-funciona-heading"
      className="section-pad border-b border-carbon/15 bg-pampa"
    >
      <div className="editorial-container">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[60ch]">
            <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
              {SUMATE_HOW_IT_WORKS.eyebrow}
            </p>
            <h2
              id="como-funciona-heading"
              className="mt-2 font-display text-[clamp(2rem,5vw,3.25rem)] font-semibold uppercase leading-[0.95] text-carbon"
            >
              {SUMATE_HOW_IT_WORKS.title}
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-carbon/85 sm:text-lg">
              {SUMATE_HOW_IT_WORKS.subtitle}
            </p>
          </div>

          <a
            href={SUMATE_HOW_IT_WORKS.ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCtaClick}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-5 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicago sm:w-auto color-field"
          >
            <span>{SUMATE_HOW_IT_WORKS.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>

        {/* Mobile: tarjetas livianas compactas sin imágenes duplicadas pesadas; Desktop: 3 columnas visuales */}
        <ol className="mt-6 space-y-3 md:mt-8 md:grid md:grid-cols-3 md:gap-6 md:space-y-0">
          {SUMATE_HOW_IT_WORKS.steps.map((step, idx) => {
            const visual = STEP_VISUALS[idx] ?? STEP_VISUALS[0];
            return (
              <li key={step.number}>
                <RevealOnScroll delayMs={idx * 90} className="h-full">
                  <article className="sumate-card-lift flex h-full flex-col border border-carbon bg-pampa-surface">
                    {/* Foto visible en tablet/desktop; en mobile se prioriza lectura rápida */}
                    <div className="sumate-photo-zoom relative hidden aspect-[16/10] w-full border-b border-carbon bg-carbon md:block">
                      <Image
                        src={visual.photo.src}
                        alt={visual.photo.alt}
                        fill
                        loading="lazy"
                        sizes="32vw"
                        className="object-cover"
                        style={{ objectPosition: visual.photo.objectPosition ?? 'center' }}
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/60 via-transparent to-transparent"
                        aria-hidden="true"
                      />
                      <span className="absolute left-3 top-3 bg-chicago px-2.5 py-1 font-mono text-xs font-semibold uppercase text-pampa">
                        Paso {step.number}
                      </span>
                      <span className="absolute bottom-3 left-3 border border-pampa/40 bg-carbon/85 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-pampa">
                        {visual.badge}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2 md:hidden">
                          <span className="bg-chicago px-2 py-0.5 font-mono text-xs font-semibold uppercase text-pampa">
                            Paso {step.number}
                          </span>
                          <span className="font-mono text-xs text-carbon/70">{visual.badge}</span>
                        </div>
                        <h3 className="font-serif text-xl font-semibold leading-snug text-carbon">
                          {step.title}
                        </h3>
                        <p className="mt-2 text-base leading-relaxed text-carbon/85">
                          {step.body}
                        </p>
                      </div>
                    </div>
                  </article>
                </RevealOnScroll>
              </li>
            );
          })}
        </ol>

        <p className="mt-3 hidden font-mono text-[11px] text-carbon/65 md:block">
          Fotografías del barrio: Camila Mazza, Ch nch y Dubstar ·{' '}
          <Link href="/notas/creditos" className="underline underline-offset-2 hover:text-chicago">
            Ver licencias completas
          </Link>
        </p>
      </div>
    </section>
  );
}
