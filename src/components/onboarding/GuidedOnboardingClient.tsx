'use client';

import { type FormEvent, useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  MapPin,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { whatsappUrl } from '@/lib/contact';
import type { OnboardingRecord } from '@/lib/onboarding';
import {
  normalizeSlugByMode,
  publicAddressLabel,
  type SlugCheckResult,
  type SumateMode
} from '@/lib/slugs';

interface GuidedOnboardingClientProps {
  initialRecord: OnboardingRecord;
}

type SlugStatusState =
  | { state: 'idle' }
  | { state: 'checking' }
  | ({ state: 'done' } & SlugCheckResult & {
      publicAddress: string;
      reservedBySelf?: boolean;
    });

function formatReserveDate(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(parsed);
}

export function GuidedOnboardingClient({ initialRecord }: GuidedOnboardingClientProps) {
  const uid = useId();
  const [token, setToken] = useState(initialRecord.token);
  const [mode, setMode] = useState<SumateMode>(initialRecord.mode);
  const [displayName, setDisplayName] = useState(initialRecord.displayName);
  const [slugInput, setSlugInput] = useState(initialRecord.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(initialRecord.slug));
  const [category, setCategory] = useState(initialRecord.category);
  const [zoneOrFeria, setZoneOrFeria] = useState(initialRecord.zoneOrFeria);
  const [addressOrPuesto, setAddressOrPuesto] = useState(initialRecord.addressOrPuesto);
  const [hoursSummary, setHoursSummary] = useState(
    initialRecord.hoursSummary === 'A coordinar por WhatsApp' ? '' : initialRecord.hoursSummary
  );
  const [tagline, setTagline] = useState(
    initialRecord.tagline === 'Solicitud Primera Ronda desde /sumate' ? '' : initialRecord.tagline
  );
  const [whatsapp, setWhatsapp] = useState(initialRecord.whatsapp);
  const [instagram, setInstagram] = useState(initialRecord.instagram ?? '');
  const [clientNotes, setClientNotes] = useState(initialRecord.clientNotes ?? '');

  const [slugStatus, setSlugStatus] = useState<SlugStatusState>({ state: 'idle' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [savedAt, setSavedAt] = useState<string | null>(initialRecord.onboardingCompletedAt ?? null);
  const [reservedUntil, setReservedUntil] = useState<string | null>(
    initialRecord.domainReservedUntil ?? null
  );

  // Auto-sugerir slug mientras el usuario no lo haya editado manualmente
  useEffect(() => {
    if (slugTouched) return;
    const derived = normalizeSlugByMode(displayName, mode);
    if (derived) setSlugInput(derived);
  }, [displayName, mode, slugTouched]);

  // Validación en línea en tiempo real contra /api/slugs/check
  useEffect(() => {
    const candidate = normalizeSlugByMode(slugInput || displayName, mode);
    if (!candidate) {
      setSlugStatus({ state: 'idle' });
      return;
    }

    let cancelled = false;
    setSlugStatus({ state: 'checking' });

    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          slug: candidate,
          mode,
          excludeToken: token
        });
        const res = await fetch(`/api/slugs/check?${params.toString()}`, {
          cache: 'no-store'
        });
        const data = (await res.json()) as {
          ok?: boolean;
          slug: string;
          isPlaceholder: boolean;
          available: boolean;
          reason: SlugCheckResult['reason'];
          suggestions: string[];
          publicAddress: string;
          reservedBySelf?: boolean;
        };
        if (!cancelled && data.ok) {
          setSlugStatus({
            state: 'done',
            slug: data.slug,
            isPlaceholder: data.isPlaceholder,
            available: data.available,
            reason: data.reason,
            suggestions: data.suggestions ?? [],
            publicAddress: data.publicAddress,
            reservedBySelf: data.reservedBySelf
          });
        }
      } catch {
        if (!cancelled) setSlugStatus({ state: 'idle' });
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [slugInput, displayName, mode, token]);

  const effectiveSlug = useMemo(() => {
    const clean = normalizeSlugByMode(slugInput || displayName, mode);
    return clean || (mode === 'comercio' ? 'tulocal' : 'tu-emprendimiento');
  }, [slugInput, displayName, mode]);

  const previewAddress = publicAddressLabel(effectiveSlug, mode);

  const continueWhatsappHref = useMemo(() => {
    const lines = [
      `Hola Mataderos.ar! Completé mi onboarding para ${displayName || 'mi proyecto'}:`,
      `• Dirección elegida / reservada: https://${previewAddress}`,
      `• Rubro: ${category || 'A definir'}`,
      `• Lugar / zona: ${addressOrPuesto || zoneOrFeria || 'Mataderos'}`,
      `• Horarios: ${hoursSummary || 'A coordinar'}`
    ];
    if (clientNotes.trim()) {
      lines.push(`• Comentarios de diseño: ${clientNotes.trim()}`);
    }
    lines.push('Quiero continuar con el diseño y la verificación de mi cuenta.');
    return whatsappUrl(lines.join('\n'));
  }, [displayName, previewAddress, category, addressOrPuesto, zoneOrFeria, hoursSummary, clientNotes]);

  const handleModeSwitch = (nextMode: SumateMode) => {
    setMode(nextMode);
    setSlugInput((prev) => normalizeSlugByMode(prev || displayName, nextMode));
    setSaveError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);
    setFieldErrors({});
    setSaving(true);

    try {
      const res = await fetch(`/api/onboarding/${encodeURIComponent(token)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          displayName,
          slug: effectiveSlug,
          category,
          zoneOrFeria,
          addressOrPuesto,
          hoursSummary: hoursSummary || 'A coordinar por WhatsApp',
          tagline,
          whatsapp,
          instagram,
          clientNotes
        })
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        record?: OnboardingRecord;
        nextToken?: string;
      };

      if (!res.ok || !data.ok || !data.record) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSaveError(data.error ?? 'No pudimos guardar los cambios. Revisá los campos marcados.');
        return;
      }

      if (data.nextToken && data.nextToken !== token) {
        setToken(data.nextToken);
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `/onboarding/${encodeURIComponent(data.nextToken)}`);
        }
      }

      setSlugInput(data.record.slug);
      setReservedUntil(data.record.domainReservedUntil ?? null);
      setSavedAt(data.record.onboardingCompletedAt ?? new Date().toISOString());
    } catch {
      setSaveError('No pudimos conectar con el servidor. Probá de nuevo en unos segundos.');
    } finally {
      setSaving(false);
    }
  };

  const reservedUntilLabel = formatReserveDate(reservedUntil);

  return (
    <div className="bg-pampa pb-14">
      {/* Cabecera dark editorial */}
      <section
        data-surface="dark"
        className="grain-surface border-b-4 border-chicago bg-carbon text-pampa"
      >
        <div className="editorial-container py-8 sm:py-11">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/80 sm:text-sm">
            Acceso directo · Reserva de dirección y armado inicial
          </p>
          <h1 className="mt-2 max-w-[18ch] font-display text-[clamp(2.3rem,6vw,4.1rem)] font-semibold uppercase leading-[0.92] text-pampa">
            Definí tu lugar en Mataderos.ar
          </h1>
          <p className="mt-3 max-w-[60ch] font-serif text-lg italic leading-snug text-pampa/90 sm:text-xl">
            En menos de 3 minutos elegís y reservás tu dirección en línea, revisás los datos mínimos para tu página y nos dejás indicaciones para continuar el diseño juntos.
          </p>

          {reservedUntilLabel && (
            <div className="mt-5 inline-flex items-center gap-2 border border-pampa/30 bg-pampa/10 px-4 py-2 font-mono text-xs uppercase tracking-wide text-pampa sm:text-sm">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-celeste" strokeWidth={2} aria-hidden="true" />
              <span>
                Dirección reservada preventivamente ({previewAddress}) hasta el {reservedUntilLabel}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="editorial-container mt-8 grid gap-8 lg:grid-cols-12">
        {/* Columna principal interactiva */}
        <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-7">
          {/* Paso 1: Reserva en línea del subdominio / URL */}
          <section
            aria-labelledby={`${uid}-step1`}
            className="border border-carbon bg-pampa-surface p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-carbon/15 pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                Paso 01 · Validación en línea
              </span>
              <span className="font-mono text-xs text-carbon/70">
                Reserva preventiva gratuita
              </span>
            </div>

            <h2
              id={`${uid}-step1`}
              className="mt-3 font-display text-3xl font-semibold uppercase leading-tight text-carbon"
            >
              Elegí cómo querés que quede tu dominio
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-carbon/80 sm:text-base">
              Validamos disponibilidad en tiempo real. Al guardar, reservamos esa dirección a tu nombre hasta completar la verificación de la cuenta.
            </p>

            {/* Tipo de perfil */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleModeSwitch('comercio')}
                className={`min-h-[48px] border p-3 text-left transition-colors ${
                  mode === 'comercio'
                    ? 'border-chicago bg-chicago text-pampa'
                    : 'border-carbon/30 bg-pampa text-carbon hover:border-carbon'
                }`}
              >
                <p className="font-mono text-xs font-semibold uppercase">
                  Comercio / Local a la calle
                </p>
                <p
                  className={`mt-1 font-mono text-xs ${
                    mode === 'comercio' ? 'text-pampa/90' : 'text-carbon/75'
                  }`}
                >
                  Subdominio propio: tunombre.mataderos.ar + /directorio
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('emprendedor')}
                className={`min-h-[48px] border p-3 text-left transition-colors ${
                  mode === 'emprendedor'
                    ? 'border-chicago bg-chicago text-pampa'
                    : 'border-carbon/30 bg-pampa text-carbon hover:border-carbon'
                }`}
              >
                <p className="font-mono text-xs font-semibold uppercase">
                  Emprendedor / Feriante / Oficio
                </p>
                <p
                  className={`mt-1 font-mono text-xs ${
                    mode === 'emprendedor' ? 'text-pampa/90' : 'text-carbon/75'
                  }`}
                >
                  Subdominio propio: tunombre.mataderos.ar + /emprendedores
                </p>
              </button>
            </div>

            {/* Input interactivo de dominio */}
            <div className="mt-5">
              <label htmlFor={`${uid}-slug`} className="block text-base font-semibold text-carbon">
                Subdominio deseado en Mataderos.ar
              </label>

              <div className="mt-1.5 flex flex-col border border-carbon bg-pampa sm:flex-row sm:items-stretch">
                <input
                  id={`${uid}-slug`}
                  type="text"
                  value={slugInput}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlugInput(normalizeSlugByMode(e.target.value, mode));
                  }}
                  placeholder={mode === 'comercio' ? 'ej: panaderiaelgaucho' : 'ej: taller-naon'}
                  className="min-h-[48px] flex-1 bg-transparent px-4 font-mono text-base text-carbon placeholder:text-carbon/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-chicago"
                />
                <span className="flex items-center border-t border-carbon/20 bg-pampa-surface px-3 py-2 font-mono text-sm font-semibold text-chicago sm:border-l sm:border-t-0">
                  .mataderos.ar
                </span>
              </div>

              {/* Estado en línea */}
              <div className="mt-2.5 min-h-[28px]" aria-live="polite">
                {slugStatus.state === 'checking' && (
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-carbon/75">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Verificando disponibilidad en línea...</span>
                  </p>
                )}

                {slugStatus.state === 'done' && slugStatus.available && (
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-chicago sm:text-sm">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {slugStatus.reservedBySelf
                        ? `Ya reservado para vos: https://${slugStatus.publicAddress}`
                        : `Disponible para reservar: https://${slugStatus.publicAddress}`}
                    </span>
                  </div>
                )}

                {slugStatus.state === 'done' && !slugStatus.available && (
                  <div className="space-y-2 border border-ladrillo bg-pampa p-3">
                    <p className="flex items-center gap-2 font-mono text-xs font-semibold text-ladrillo-dark sm:text-sm">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {slugStatus.reason === 'reserved'
                          ? 'Ese nombre está reservado por el portal. Elegí otro.'
                          : slugStatus.reason === 'too_short'
                            ? 'Escribí al menos 3 letras o números.'
                            : 'Esa dirección ya está tomada por otro proyecto del barrio.'}
                      </span>
                    </p>
                    {slugStatus.suggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-carbon/75">Alternativas libres:</span>
                        {slugStatus.suggestions.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => {
                              setSlugTouched(true);
                              setSlugInput(suggestion);
                            }}
                            className="min-h-[36px] rounded-[4px] border border-carbon/40 bg-pampa-surface px-2.5 font-mono text-xs font-semibold text-carbon hover:border-chicago hover:text-chicago"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {fieldErrors.slug && (
                  <p role="alert" className="mt-1 text-sm font-medium text-ladrillo-dark">
                    {fieldErrors.slug}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Paso 2: Datos mínimos */}
          <section
            aria-labelledby={`${uid}-step2`}
            className="border border-carbon bg-pampa-surface p-5 sm:p-7"
          >
            <div className="border-b border-carbon/15 pb-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                Paso 02 · Datos mínimos para tu página
              </span>
              <h2
                id={`${uid}-step2`}
                className="mt-1 font-display text-3xl font-semibold uppercase leading-tight text-carbon"
              >
                Completá lo esencial
              </h2>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-name`} className="block text-sm font-semibold text-carbon">
                  Nombre público
                </label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ej: Pastelería Naón"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.displayName && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.displayName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-cat`} className="block text-sm font-semibold text-carbon">
                  Rubro o especialidad
                </label>
                <input
                  id={`${uid}-cat`}
                  type="text"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ej: Gastronomía / Artesanías / Veterinaria"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.category && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.category}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-zone`} className="block text-sm font-semibold text-carbon">
                  Zona o feria
                </label>
                <input
                  id={`${uid}-zone`}
                  type="text"
                  value={zoneOrFeria}
                  onChange={(e) => setZoneOrFeria(e.target.value)}
                  placeholder="Ej: Av. Alberdi / Feria de Mataderos / Barrio Naón"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
              </div>

              <div>
                <label htmlFor={`${uid}-addr`} className="block text-sm font-semibold text-carbon">
                  {mode === 'comercio' ? 'Dirección exacta del local' : 'Puesto, esquina o modalidad'}
                </label>
                <input
                  id={`${uid}-addr`}
                  type="text"
                  required
                  value={addressOrPuesto}
                  onChange={(e) => setAddressOrPuesto(e.target.value)}
                  placeholder={
                    mode === 'comercio'
                      ? 'Ej: Av. Juan B. Alberdi 5920'
                      : 'Ej: Pasillo central / Entregas en Comuna 9'
                  }
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.addressOrPuesto && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.addressOrPuesto}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-hours`} className="block text-sm font-semibold text-carbon">
                  Días y horarios
                </label>
                <input
                  id={`${uid}-hours`}
                  type="text"
                  required
                  value={hoursSummary}
                  onChange={(e) => setHoursSummary(e.target.value)}
                  placeholder="Ej: Lun a sáb de 9 a 19 hs / Domingos de feria"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.hoursSummary && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.hoursSummary}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-wa`} className="block text-sm font-semibold text-carbon">
                  WhatsApp para recibir consultas
                </label>
                <input
                  id={`${uid}-wa`}
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Ej: 11 5555-1234"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.whatsapp && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.whatsapp}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-tagline`} className="block text-sm font-semibold text-carbon">
                  ¿Qué ofrecés al barrio? (descripción breve para tu portada)
                </label>
                <textarea
                  id={`${uid}-tagline`}
                  rows={3}
                  required
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Ej: Facturas de masa madre, chipá caliente y café de especialidad para llevar en la esquina del barrio."
                  className="mt-1.5 w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 py-3 text-base text-carbon"
                />
                {fieldErrors.tagline && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.tagline}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor={`${uid}-ig`} className="block text-sm font-semibold text-carbon">
                  Instagram o web actual (opcional)
                </label>
                <input
                  id={`${uid}-ig`}
                  type="text"
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  placeholder="Ej: @tulocal.mataderos"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
              </div>
            </div>
          </section>

          {/* Paso 3: Comentarios para el diseño y guardado */}
          <section
            aria-labelledby={`${uid}-step3`}
            className="border border-carbon bg-pampa-surface p-5 sm:p-7"
          >
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              Paso 03 · Diseño y contacto directo
            </span>
            <h2
              id={`${uid}-step3`}
              className="mt-1 font-display text-3xl font-semibold uppercase leading-tight text-carbon"
            >
              Comentarios para continuar el armado
            </h2>
            <p className="mt-1.5 text-sm text-carbon/80 sm:text-base">
              Si querés sumar fotos, paleta de colores, catálogo PDF o contar promociones del mes, anotalo acá o seguimos por WhatsApp apenas guardes.
            </p>

            <div className="mt-4">
              <label htmlFor={`${uid}-notes`} className="block text-sm font-semibold text-carbon">
                Comentarios adicionales (opcional)
              </label>
              <textarea
                id={`${uid}-notes`}
                rows={3}
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                placeholder="Ej: Tengo fotos de mis productos para mandar por WhatsApp y me gustaría destacar los combos de fin de semana."
                className="mt-1.5 w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 py-3 text-base text-carbon"
              />
            </div>

            {saveError && (
              <div role="alert" className="mt-4 border border-ladrillo bg-pampa p-4 text-sm text-ladrillo-dark">
                {saveError}
              </div>
            )}

            {savedAt && !saveError && (
              <div
                role="status"
                className="mt-4 border border-chicago bg-pampa p-4 text-sm text-carbon"
              >
                <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-chicago sm:text-sm">
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Datos guardados y dirección reservada ({previewAddress})</span>
                </p>
                <p className="mt-1 text-carbon/85">
                  Mantenemos la reserva preventiva hasta completar la verificación de tu cuenta. Si querés continuar el diseño ahora, escribinos directo por WhatsApp.
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-chicago px-6 text-base font-semibold text-pampa hover:bg-chicago-dark disabled:opacity-60 color-field"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Guardando reserva...</span>
                  </>
                ) : (
                  <span>Guardar y reservar mi dirección</span>
                )}
              </button>

              <a
                href={continueWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa px-5 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Continuar diseño por WhatsApp</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </section>
        </form>

        {/* Columna derecha: Vista previa viva */}
        <aside className="lg:col-span-5">
          <div className="sticky top-[84px] space-y-5">
            <div className="border border-carbon bg-pampa-surface p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-carbon/15 pb-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Vista previa en vivo</span>
                </span>
                <span className="font-mono text-xs text-carbon/70">
                  {mode === 'comercio' ? 'Subdominio comercio' : 'Ficha emprendedor'}
                </span>
              </div>

              <div className="mt-4 border border-carbon/25 bg-pampa p-4">
                <div className="flex items-center gap-2 font-mono text-xs text-chicago">
                  <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate font-semibold">https://{previewAddress}</span>
                </div>

                <p className="mt-3 font-mono text-xs uppercase tracking-wider text-carbon/70">
                  {category || 'Rubro del barrio'}
                </p>
                <h3 className="mt-1 font-display text-3xl font-semibold uppercase leading-none text-carbon">
                  {displayName || 'Tu nombre en Mataderos'}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-carbon/85 sm:text-base">
                  {tagline ||
                    'Acá aparece la descripción de qué ofrecés al barrio, con tu contacto directo y horarios.'}
                </p>

                <dl className="mt-4 space-y-2 border-t border-carbon/15 pt-3 text-sm text-carbon/85">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-chicago" aria-hidden="true" />
                    <dd>{addressOrPuesto || zoneOrFeria || 'Mataderos, Comuna 9'}</dd>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-chicago" aria-hidden="true" />
                    <dd>{hoursSummary || 'Horarios a confirmar'}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-carbon/15 pt-3 font-mono text-xs">
                  <span className="text-chicago">
                    {reservedUntilLabel ? 'Reserva preventiva activa' : 'En revisión editorial'}
                  </span>
                  {instagram && <span className="text-carbon/75">{instagram}</span>}
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-carbon/75">
                Recordá: la validación es en línea y tu nombre web queda apartado mientras revisamos la ficha. No pedimos tarjeta ni cobramos el alta en Primera Ronda.
              </p>
            </div>

            <div className="border border-carbon/25 bg-pampa-surface p-4 text-sm text-carbon/85">
              <p className="font-semibold text-carbon">¿Necesitás ayuda con fotos o diseño?</p>
              <p className="mt-1">
                Este enlace es tuyo y podés volver cuando quieras. También podés escribirnos directo y lo armamos juntos desde el chat.
              </p>
              <Link
                href="/sumate"
                className="mt-3 inline-flex min-h-[44px] items-center font-mono text-xs font-semibold uppercase text-chicago underline underline-offset-4"
              >
                Volver a Primera Ronda
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
