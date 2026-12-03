'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  FileText,
  MapPin,
  Newspaper,
  Phone,
  QrCode,
  Sparkles,
  Store
} from 'lucide-react';
import {
  SUMATE_PROFILES,
  SUMATE_PROFILE_ORDER,
  type IdentityLayerKey,
  type SumateProfileKey
} from '@/content/sumate';
import { trackSumateEvent } from '@/lib/sumate-analytics';

const LAYER_ORDER: IdentityLayerKey[] = ['vitrina', 'catalogo', 'agenda', 'nota'];

function LayerIcon({ layer }: { layer: IdentityLayerKey }) {
  switch (layer) {
    case 'vitrina':
      return <Store className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'catalogo':
      return <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'agenda':
      return <Calendar className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
    case 'nota':
      return <Newspaper className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
}

interface ProfileIdentityShowcaseProps {
  initialProfile?: SumateProfileKey;
}

export function ProfileIdentityShowcase({
  initialProfile = 'emprendedor'
}: ProfileIdentityShowcaseProps) {
  const [selectedProfile, setSelectedProfile] = useState<SumateProfileKey>(initialProfile);
  const [activeLayer, setActiveLayer] = useState<IdentityLayerKey>('vitrina');
  const [autoPlayPaused, setAutoPlayPaused] = useState(false);

  useEffect(() => {
    setSelectedProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    if (typeof window === 'undefined' || autoPlayPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return; // En mobile no corre rotación automática

    const id = window.setInterval(() => {
      setActiveLayer((prev) => {
        const idx = LAYER_ORDER.indexOf(prev);
        return LAYER_ORDER[(idx + 1) % LAYER_ORDER.length];
      });
    }, 4200);

    return () => window.clearInterval(id);
  }, [autoPlayPaused, selectedProfile]);

  const profile = SUMATE_PROFILES[selectedProfile];
  const layerData = profile.layers[activeLayer];

  const handleSelectProfile = (next: SumateProfileKey) => {
    setSelectedProfile(next);
    setActiveLayer('vitrina');
    setAutoPlayPaused(true);
    trackSumateEvent('sumate_cta_click', { location: 'plans', plan: next });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mataderos:select-profile', { detail: { profileKey: next } })
      );
    }
  };

  const handleGoToForm = () => {
    trackSumateEvent('sumate_cta_click', { location: 'plans', plan: selectedProfile });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mataderos:select-profile', { detail: { profileKey: selectedProfile } })
      );
      const el = document.getElementById('contacto');
      if (el) {
        el.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'auto'
            : 'smooth'
        });
      }
    }
  };

  return (
    <section
      id="perfil-selector"
      aria-labelledby="perfil-selector-heading"
      className="section-pad border-b border-carbon/15 bg-pampa-surface"
    >
      <div className="editorial-container">
        <div className="max-w-[68ch]">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago sm:text-sm">
            El mismo barrio · Tres maneras de estar
          </p>
          <h2
            id="perfil-selector-heading"
            className="mt-2 font-display text-[clamp(2rem,5vw,3.35rem)] font-semibold uppercase leading-[0.94] text-carbon"
          >
            Elegí cómo participás de Mataderos
          </h2>
          <p className="mt-3 text-base leading-relaxed text-carbon/85 sm:text-lg">
            Emprendedores sin local, feriantes de domingo y comercios de toda la vida conviven en el mismo portal. Tocá un perfil para ver cómo cobra vida su identidad digital.
          </p>
        </div>

        {/* ============================================================
            ABORDAJE LIVIANO PARA MOBILE (< 768 px)
           ============================================================ */}
        <div className="mt-6 md:hidden">
          <div
            role="tablist"
            aria-label="Elegí tu perfil en Mataderos"
            className="grid grid-cols-3 gap-1.5 border border-carbon bg-pampa p-1"
          >
            {SUMATE_PROFILE_ORDER.map((key) => {
              const item = SUMATE_PROFILES[key];
              const active = key === selectedProfile;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectProfile(key)}
                  className={`min-h-[48px] px-2 text-center font-mono text-xs font-semibold uppercase tracking-tight color-field ${
                    active
                      ? 'bg-chicago text-pampa'
                      : 'bg-transparent text-carbon hover:bg-pampa-surface'
                  }`}
                >
                  {item.mobileTabLabel}
                </button>
              );
            })}
          </div>

          <div key={profile.key} className="sumate-tab-panel mt-4 border border-carbon bg-pampa">
            <div className="relative aspect-[16/9] w-full border-b border-carbon bg-carbon">
              <Image
                src={profile.mainPhoto.src}
                alt={profile.mainPhoto.alt}
                fill
                loading="lazy"
                sizes="100vw"
                className="object-cover"
                style={{ objectPosition: profile.mainPhoto.objectPosition ?? 'center' }}
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/80 via-carbon/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-3 bottom-3 text-pampa">
                <p className="font-mono text-[11px] uppercase tracking-wider text-pampa/85">
                  {profile.audienceTag}
                </p>
                <p className="mt-0.5 font-serif text-lg font-semibold leading-tight">
                  {profile.sampleName}
                </p>
              </div>
            </div>

            <div className="p-4">
              <h3 className="font-serif text-xl font-semibold leading-snug text-carbon">
                {profile.headline}
              </h3>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-carbon/90">
                {profile.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-chicago"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              {/* Peek compacto de las 4 capas en mobile */}
              <div className="mt-4 border-t border-carbon/15 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-chicago">
                  Qué podés mostrar en tu espacio
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {LAYER_ORDER.map((layerKey) => {
                    const active = layerKey === activeLayer;
                    return (
                      <button
                        key={layerKey}
                        type="button"
                        onClick={() => {
                          setActiveLayer(layerKey);
                          setAutoPlayPaused(true);
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 border px-2 font-mono text-xs font-semibold uppercase color-field ${
                          active
                            ? 'border-carbon bg-carbon text-pampa'
                            : 'border-carbon/25 bg-pampa-surface text-carbon'
                        }`}
                      >
                        <LayerIcon layer={layerKey} />
                        <span>{profile.layers[layerKey].shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 border border-carbon/20 bg-pampa-surface p-3.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-chicago">
                    {layerData.kicker}
                  </p>
                  <p className="mt-1 font-serif text-base font-semibold text-carbon">
                    {layerData.title}
                  </p>
                  <p className="mt-1 text-sm text-carbon/80">{layerData.body}</p>
                  <div className="mt-2.5 space-y-1.5">
                    {layerData.items.map((entry) => (
                      <div
                        key={entry.title}
                        className="flex items-start justify-between gap-2 border-t border-carbon/10 pt-1.5 text-xs"
                      >
                        <span className="font-medium text-carbon">{entry.title}</span>
                        <span className="shrink-0 bg-chicago/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-chicago">
                          {entry.tag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoToForm}
                className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-5 text-base font-semibold text-pampa hover:bg-chicago-dark color-field"
              >
                <span>{profile.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================
            EXPERIENCIA INTERACTIVA COMPLETA EN TABLET / DESKTOP (md+)
           ============================================================ */}
        <div className="mt-8 hidden gap-8 md:grid lg:grid-cols-12 lg:items-start">
          {/* Columna izquierda: selector de los 3 perfiles */}
          <div
            role="tablist"
            aria-label="Perfiles del barrio en Mataderos.ar"
            className="space-y-3 lg:col-span-5"
          >
            {SUMATE_PROFILE_ORDER.map((key, index) => {
              const item = SUMATE_PROFILES[key];
              const active = key === selectedProfile;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectProfile(key)}
                  className={`sumate-card-lift w-full border text-left color-field ${
                    active
                      ? 'border-2 border-chicago bg-pampa'
                      : 'border-carbon/25 bg-pampa hover:border-carbon'
                  }`}
                >
                  <div className="flex items-stretch gap-4 p-4 sm:p-5">
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-carbon bg-carbon">
                      <Image
                        src={item.mainPhoto.src}
                        alt={item.mainPhoto.alt}
                        fill
                        loading="lazy"
                        sizes="96px"
                        className="object-cover"
                        style={{ objectPosition: item.mainPhoto.objectPosition ?? 'center' }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs uppercase tracking-wider text-chicago">
                          0{index + 1} · {item.audienceTag}
                        </span>
                        {active && (
                          <span className="bg-chicago px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-pampa">
                            Activo
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-semibold uppercase leading-none text-carbon">
                        {item.tabLabel}
                      </h3>
                      <p className="mt-2 text-sm leading-snug text-carbon/80">{item.headline}</p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {item.corridors.map((corridor) => (
                          <span
                            key={corridor}
                            className="border border-carbon/20 bg-pampa-surface px-2 py-0.5 font-mono text-[11px] text-carbon/80"
                          >
                            {corridor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="border-l-2 border-chicago bg-pampa p-4 text-sm leading-relaxed text-carbon/85">
              <p className="font-semibold text-carbon">
                ¿Hacés un poco de todo? (ej: tenés local y también vas a ferias)
              </p>
              <p className="mt-1">
                Tu ficha puede combinar dirección en el barrio + puesto de feria + entregas a pedido sin duplicar perfiles.
              </p>
            </div>
          </div>

          {/* Columna derecha: maqueta interactiva y animada de la identidad digital */}
          <div className="lg:col-span-7">
            <div
              key={profile.key}
              className="sumate-tab-panel overflow-hidden border-2 border-carbon bg-pampa"
            >
              {/* Barra superior de navegador editorial */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-carbon bg-carbon px-4 py-2.5 text-pampa">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-pampa" strokeWidth={1.75} aria-hidden="true" />
                  <span className="uppercase tracking-wider text-pampa/80">
                    Identidad viva · Ejemplo
                  </span>
                </div>
                <span className="break-all font-mono text-xs font-semibold text-pampa">
                  https://{profile.sampleUrl}
                </span>
              </div>

              {/* Cabecera visual con foto real del barrio */}
              <div className="grid border-b border-carbon/20 sm:grid-cols-12">
                <div className="sumate-photo-zoom relative min-h-[210px] border-b border-carbon/20 bg-carbon sm:col-span-5 sm:border-b-0 sm:border-r">
                  <Image
                    src={profile.mainPhoto.src}
                    alt={profile.mainPhoto.alt}
                    fill
                    loading="lazy"
                    sizes="(min-width: 1024px) 25vw, 45vw"
                    className="object-cover"
                    style={{ objectPosition: profile.mainPhoto.objectPosition ?? 'center' }}
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-carbon/75 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 border border-pampa/40 bg-carbon/85 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-pampa">
                    <MapPin className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                    <span>{profile.sampleZone}</span>
                  </span>
                </div>

                <div className="flex flex-col justify-between bg-pampa-surface p-5 sm:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wide text-chicago">
                      <span className="font-semibold">Verificado por Mataderos.ar</span>
                      <span aria-hidden="true">·</span>
                      <span>Primera Ronda</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-3xl font-semibold uppercase leading-[0.95] text-carbon">
                      {profile.sampleName}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-carbon/75">{profile.sampleCategory}</p>
                    <p className="mt-2.5 text-sm leading-relaxed text-carbon/85">
                      {profile.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-carbon/15 pt-3 font-mono text-xs text-carbon/80">
                    <span>{profile.sampleHours}</span>
                    {profile.key === 'feriante' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-chicago">
                        <QrCode className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                        <span>QR de puesto incluido</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Pestañas interactivas de las 4 capas dentro del mismo perfil */}
              <div className="border-b border-carbon/15 bg-pampa-deep/60 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-carbon/75">
                    Tocá cada capa para ver qué podés comunicar
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoPlayPaused((prev) => !prev)}
                    className="font-mono text-[11px] text-chicago underline underline-offset-4 hover:text-chicago-dark"
                  >
                    {autoPlayPaused ? 'Reanudar recorrido' : 'Pausar recorrido'}
                  </button>
                </div>

                <div
                  className="mt-2.5 grid grid-cols-4 gap-2"
                  role="tablist"
                  aria-label="Capas de la identidad digital"
                >
                  {LAYER_ORDER.map((layerKey, idx) => {
                    const active = layerKey === activeLayer;
                    return (
                      <button
                        key={layerKey}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setActiveLayer(layerKey);
                          setAutoPlayPaused(true);
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 border px-2.5 font-mono text-xs font-semibold uppercase color-field ${
                          active
                            ? 'border-chicago bg-chicago text-pampa'
                            : 'border-carbon/25 bg-pampa-surface text-carbon hover:border-carbon'
                        }`}
                      >
                        <LayerIcon layer={layerKey} />
                        <span>
                          0{idx + 1} · {profile.layers[layerKey].shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Contenido vivo de la capa activa */}
              <div key={`${profile.key}-${activeLayer}`} className="sumate-tab-panel bg-pampa-surface p-5 sm:p-6">
                <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                  {layerData.kicker}
                </p>
                <h4 className="mt-1 font-serif text-2xl font-semibold leading-snug text-carbon">
                  {layerData.title}
                </h4>
                <p className="mt-2 text-base leading-relaxed text-carbon/85">{layerData.body}</p>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {layerData.items.map((item) => (
                    <div
                      key={item.title}
                      className="border border-carbon/25 bg-pampa p-3.5"
                    >
                      <span className="inline-block bg-chicago/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-chicago">
                        {item.tag}
                      </span>
                      <p className="mt-2 font-serif text-base font-semibold leading-snug text-carbon">
                        {item.title}
                      </p>
                      <p className="mt-1 font-mono text-xs text-carbon/75">{item.meta}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-carbon/15 pt-4">
                  <div className="flex items-center gap-2 font-mono text-xs text-carbon/75">
                    <Phone className="h-4 w-4 text-chicago" strokeWidth={1.75} aria-hidden="true" />
                    <span>{profile.sampleAddressLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGoToForm}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] bg-chicago px-5 text-sm font-semibold text-pampa hover:bg-chicago-dark color-field"
                  >
                    <span>{profile.ctaLabel}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
