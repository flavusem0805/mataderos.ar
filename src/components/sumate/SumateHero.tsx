'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Calendar, FileText, MapPin, Newspaper, Phone } from 'lucide-react';
import { FOTOS, type Foto } from '@/lib/notas/media';
import { trackSumateEvent } from '@/lib/sumate-analytics';

export interface SumateBreadcrumbItem {
  label: string;
  href?: string;
}

export type SumateHeroVisualVariant = 'main' | 'comercios' | 'emprendedores' | 'sponsors';

interface VisualPreset {
  mainPhoto: Foto;
  insetPhoto: Foto;
  placeTag: string;
  cardKicker: string;
  cardTitle: string;
  cardLayers: Array<{ label: string; icon: 'vitrina' | 'catalogo' | 'agenda' | 'nota' }>;
}

const VISUAL_PRESETS: Record<SumateHeroVisualVariant, VisualPreset> = {
  main: {
    mainPhoto: FOTOS.elCedron,
    insetPhoto: FOTOS.feriaMazza,
    placeTag: 'Alberdi · La Recova · Barrio Naón',
    cardKicker: 'Identidad digital viva · Gratis Año 1',
    cardTitle: 'Vitrina, catálogo y ofertas, eventos en la Agenda e historias en Notas',
    cardLayers: [
      { label: 'Vitrina', icon: 'vitrina' },
      { label: 'Ofertas', icon: 'catalogo' },
      { label: 'Agenda', icon: 'agenda' },
      { label: 'Notas', icon: 'nota' }
    ]
  },
  comercios: {
    mainPhoto: FOTOS.elCedron,
    insetPhoto: FOTOS.laEsperanzaMataderos,
    placeTag: 'Av. Alberdi · Emilio Castro · Eva Perón',
    cardKicker: 'Comercios del barrio · Primera Ronda',
    cardTitle: 'Horarios claros, promos semanales y eventos de tu local en la cartelera',
    cardLayers: [
      { label: 'Abierto ahora', icon: 'vitrina' },
      { label: 'Ofertas', icon: 'catalogo' },
      { label: 'Eventos', icon: 'agenda' },
      { label: 'Crónica', icon: 'nota' }
    ]
  },
  emprendedores: {
    mainPhoto: FOTOS.feriaMazza,
    insetPhoto: FOTOS.formacionProfesionalTaller,
    placeTag: 'Feria de Mataderos · Oficios y talleres',
    cardKicker: 'Emprendedores y feriantes · Primera Ronda',
    cardTitle: 'QR para el puesto, catálogo para WhatsApp y entrevistas de oficio',
    cardLayers: [
      { label: 'Tu página', icon: 'vitrina' },
      { label: 'QR + PDF', icon: 'catalogo' },
      { label: 'Fechas', icon: 'agenda' },
      { label: 'Entrevista', icon: 'nota' }
    ]
  },
  sponsors: {
    mainPhoto: FOTOS.elPlataSala,
    insetPhoto: FOTOS.torre,
    placeTag: 'Momento de decisión · Comuna 9',
    cardKicker: 'Pauta editorial limpia',
    cardTitle: 'Un solo anunciante en el parte semanal de los jueves y planes por corredor',
    cardLayers: [
      { label: 'Jueves WA', icon: 'vitrina' },
      { label: 'Corredores', icon: 'catalogo' },
      { label: 'Domingo', icon: 'agenda' },
      { label: 'Nota', icon: 'nota' }
    ]
  }
};

function LayerIcon({ kind }: { kind: 'vitrina' | 'catalogo' | 'agenda' | 'nota' }) {
  if (kind === 'catalogo') return <FileText className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />;
  if (kind === 'agenda') return <Calendar className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />;
  if (kind === 'nota') return <Newspaper className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />;
  return <Phone className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />;
}

interface SumateHeroProps {
  breadcrumbs: SumateBreadcrumbItem[];
  eyebrow: string;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  primaryIsExternal?: boolean;
  primaryPlanId?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  secondaryIsExternal?: boolean;
  trustLine?: string;
  visualVariant?: SumateHeroVisualVariant;
}

export function SumateHero({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  primaryCtaLabel,
  primaryCtaHref,
  primaryIsExternal = false,
  primaryPlanId,
  secondaryCtaLabel,
  secondaryCtaHref,
  secondaryIsExternal = false,
  trustLine,
  visualVariant = 'main'
}: SumateHeroProps) {
  const preset = VISUAL_PRESETS[visualVariant];
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return; // Abordaje liviano en mobile: sin intervalos en segundo plano

    const id = window.setInterval(() => {
      setActiveLayerIdx((prev) => (prev + 1) % preset.cardLayers.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [preset.cardLayers.length]);

  const handlePrimaryClick = () => {
    trackSumateEvent('sumate_cta_click', { location: 'hero', plan: primaryPlanId });
    if (primaryIsExternal && primaryCtaHref.includes('wa.me')) {
      trackSumateEvent('sumate_whatsapp_click', { location: 'hero', plan: primaryPlanId });
    }
  };

  const handleSecondaryClick = () => {
    trackSumateEvent('sumate_cta_click', { location: 'hero', plan: primaryPlanId });
    if (secondaryIsExternal && secondaryCtaHref?.includes('wa.me')) {
      trackSumateEvent('sumate_whatsapp_click', { location: 'hero', plan: primaryPlanId });
    }
  };

  return (
    <section className="grain-surface border-b border-carbon/15 bg-pampa py-5 sm:py-9 lg:py-12">
      <div className="editorial-container relative z-10">
        <nav
          aria-label="Miga de pan"
          className="flex flex-wrap items-center font-mono text-xs text-chicago sm:text-sm"
        >
          {breadcrumbs.map((crumb, index) => (
            <span key={crumb.label} className="inline-flex items-center">
              {index > 0 && (
                <span className="mx-2 text-carbon/40" aria-hidden="true">
                  /
                </span>
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-chicago-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicago"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-carbon">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>

        <div className="mt-1 grid gap-6 lg:mt-3 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Columna editorial + CTAs primero para prioridad inmediata en mobile */}
          <div className="lg:col-span-7">
            <p className="sumate-enter inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
              <span className="sumate-live-dot h-2 w-2 bg-chicago" aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>

            <h1 className="sumate-enter-d1 mt-2 max-w-[16ch] font-display text-[clamp(2.3rem,7.2vw,4.9rem)] font-semibold uppercase leading-[0.9] text-carbon">
              {title}
            </h1>

            <p className="sumate-enter-d2 mt-3 max-w-[54ch] font-serif text-lg leading-snug text-carbon/90 sm:mt-4 sm:text-2xl sm:leading-relaxed">
              {subtitle}
            </p>

            <div className="sumate-enter-d2 mt-5 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-4">
              {primaryIsExternal ? (
                <a
                  href={primaryCtaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handlePrimaryClick}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-6 text-base font-semibold text-pampa hover:bg-chicago-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon sm:w-auto color-field"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
              ) : (
                <a
                  href={primaryCtaHref}
                  onClick={handlePrimaryClick}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-6 text-base font-semibold text-pampa hover:bg-chicago-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon sm:w-auto color-field"
                >
                  <span>{primaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}

              {secondaryCtaLabel && secondaryCtaHref && (
                secondaryIsExternal || secondaryCtaHref.startsWith('http') ? (
                  <a
                    href={secondaryCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleSecondaryClick}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-6 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicago sm:w-auto color-field"
                  >
                    <span>{secondaryCtaLabel}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href={secondaryCtaHref}
                    onClick={handleSecondaryClick}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-6 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicago sm:w-auto color-field"
                  >
                    <span>{secondaryCtaLabel}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                )
              )}
            </div>

            {trustLine && (
              <p className="sumate-enter-d2 mt-3.5 font-mono text-xs text-carbon/75 sm:text-sm">
                {trustLine}
              </p>
            )}
          </div>

          {/* Visual del barrio: versión compacta en mobile, postal editorial con capas en tablet/desktop */}
          <div className="lg:col-span-5">
            <figure className="relative">
              <div className="sumate-photo-zoom relative aspect-[16/9] w-full border-2 border-carbon bg-carbon md:aspect-[4/3]">
                <Image
                  src={preset.mainPhoto.src}
                  alt={preset.mainPhoto.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                  style={{ objectPosition: preset.mainPhoto.objectPosition ?? 'center' }}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/70 via-carbon/10 to-transparent"
                  aria-hidden="true"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-pampa/40 bg-carbon/85 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-pampa">
                  <MapPin className="h-3.5 w-3.5 text-pampa" strokeWidth={1.75} aria-hidden="true" />
                  <span>{preset.placeTag}</span>
                </span>
              </div>

              {/* Segunda postal superpuesta solo en md+ para mantener mobile limpio */}
              <div className="sumate-photo-zoom hidden border-2 border-carbon bg-carbon shadow-sm md:absolute md:-right-3 md:-top-5 md:block md:h-28 md:w-40">
                <Image
                  src={preset.insetPhoto.src}
                  alt={preset.insetPhoto.alt}
                  fill
                  loading="lazy"
                  sizes="160px"
                  className="object-cover"
                  style={{ objectPosition: preset.insetPhoto.objectPosition ?? 'center' }}
                />
              </div>

              {/* Tarjeta flotante interactiva (en mobile se apoya debajo sin solapar la foto en exceso) */}
              <div className="sumate-float-card relative border-x-2 border-b-2 border-carbon bg-pampa-surface p-3.5 md:-mt-10 md:ml-5 md:mr-5 md:border-2 md:p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-chicago">
                  {preset.cardKicker}
                </p>
                <p className="mt-1 font-serif text-base font-semibold leading-snug text-carbon sm:text-lg">
                  {preset.cardTitle}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                  {preset.cardLayers.map((layer, idx) => {
                    const active = idx === activeLayerIdx;
                    return (
                      <button
                        key={layer.label}
                        type="button"
                        onClick={() => setActiveLayerIdx(idx)}
                        className={`inline-flex min-h-[36px] items-center justify-center gap-1 border px-2 py-1 font-mono text-[11px] uppercase tracking-wide color-field ${
                          active
                            ? 'border-chicago bg-chicago font-semibold text-pampa'
                            : 'border-carbon/25 bg-pampa text-carbon/85 hover:border-carbon'
                        }`}
                      >
                        <LayerIcon kind={layer.icon} />
                        <span className="truncate">{layer.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] text-carbon/65">
                <span>
                  Foto: {preset.mainPhoto.author} ({preset.mainPhoto.license})
                </span>
                <Link href="/notas/creditos" className="underline underline-offset-2 hover:text-chicago">
                  Créditos fotográficos
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
