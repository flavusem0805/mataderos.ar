'use client';

import { type FormEvent, useId, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  CalendarPlus,
  Camera,
  Check,
  Loader2,
  MessageCircle,
  Newspaper
} from 'lucide-react';
import { PORTAL_WHATSAPP_DISPLAY, whatsappUrl } from '@/lib/contact';

type SubmissionKind = 'evento' | 'noticia';

interface OutcomeState {
  mode: 'db' | 'whatsapp_only';
  whatsappHref: string;
  hasMedia: boolean;
  kind: SubmissionKind;
}

export function RedaccionForm() {
  const uid = useId();
  const [kind, setKind] = useState<SubmissionKind>('evento');
  const [title, setTitle] = useState('');
  const [eventDateLabel, setEventDateLabel] = useState('');
  const [locationOrZone, setLocationOrZone] = useState('');
  const [accessOrPrice, setAccessOrPrice] = useState('');
  const [summary, setSummary] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactWhatsapp, setContactWhatsapp] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [hasMediaToShare, setHasMediaToShare] = useState(false);
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<OutcomeState | null>(null);

  const resetForm = () => {
    setTitle('');
    setEventDateLabel('');
    setLocationOrZone('');
    setAccessOrPrice('');
    setSummary('');
    setSourceUrl('');
    setHasMediaToShare(false);
    setFieldErrors({});
    setFormError(null);
    setOutcome(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/redaccion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          title,
          eventDateLabel,
          locationOrZone,
          accessOrPrice,
          summary,
          sourceUrl,
          contactName,
          contactWhatsapp,
          contactEmail,
          hasMediaToShare,
          website: websiteHoneypot
        })
      });

      const data = (await response.json()) as {
        ok?: boolean;
        mode?: 'db' | 'whatsapp_only';
        error?: string;
        fieldErrors?: Record<string, string>;
        whatsappHref?: string;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError(data.error ?? 'No pudimos registrar el envío.');
        return;
      }

      setOutcome({
        mode: data.mode === 'db' ? 'db' : 'whatsapp_only',
        whatsappHref:
          data.whatsappHref ??
          whatsappUrl(`Hola Redacción Mataderos.ar! Envié un ${kind}: ${title}`),
        hasMedia: hasMediaToShare,
        kind
      });
    } catch {
      setFormError(
        `No pudimos conectar con el servidor. Escribinos directo por WhatsApp (${PORTAL_WHATSAPP_DISPLAY}).`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-carbon bg-pampa-surface p-5 sm:p-8">
      {outcome ? (
        <div role="status" aria-live="polite" className="space-y-4">
          <div className="inline-flex items-center gap-2 font-mono text-sm font-semibold uppercase text-chicago">
            <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            <span>
              {outcome.mode === 'db'
                ? 'Ingresado a la mesa de redacción'
                : 'Resumen listo para la redacción'}
            </span>
          </div>

          <h3 className="font-display text-3xl font-semibold uppercase leading-tight text-carbon">
            Gracias por acercar tu {outcome.kind === 'evento' ? 'evento' : 'dato'}
          </h3>

          <p className="text-base leading-relaxed text-carbon/85">
            {outcome.mode === 'db'
              ? 'Ya quedó registrado en nuestro panel editorial para revisar fecha, dirección y fuente antes de publicar.'
              : 'Armamos el resumen ordenado para que lo mandes directo al WhatsApp editorial.'}
            {outcome.hasMedia &&
              ' Como marcaste que tenés fotos o flyers propios, podés mandarlos ahora mismo por WhatsApp o esperar nuestro mensaje.'}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href={outcome.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] bg-chicago px-5 text-sm font-semibold text-pampa hover:bg-chicago-dark color-field sm:text-base"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {outcome.hasMedia
                  ? 'Pasar fotos / flyer por WhatsApp'
                  : 'Avisar o ampliar por WhatsApp'}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-carbon/35 bg-pampa px-5 text-sm font-semibold text-carbon hover:border-carbon sm:text-base"
            >
              Cargar otro dato o evento
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor={`${uid}-website`}>Sitio</label>
            <input
              id={`${uid}-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHoneypot}
              onChange={(e) => setWebsiteHoneypot(e.target.value)}
            />
          </div>

          {/* Selector Evento vs Noticia */}
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-carbon/80">
              ¿Qué querés enviar a la redacción?
            </p>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de envío">
              <button
                type="button"
                role="radio"
                aria-checked={kind === 'evento'}
                onClick={() => setKind('evento')}
                className={`flex min-h-[48px] items-center justify-center gap-2 border px-4 font-mono text-xs font-semibold uppercase sm:text-sm color-field ${
                  kind === 'evento'
                    ? 'border-chicago bg-chicago text-pampa'
                    : 'border-carbon/35 bg-pampa text-carbon hover:border-carbon'
                }`}
              >
                <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Evento para la Agenda</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={kind === 'noticia'}
                onClick={() => setKind('noticia')}
                className={`flex min-h-[48px] items-center justify-center gap-2 border px-4 font-mono text-xs font-semibold uppercase sm:text-sm color-field ${
                  kind === 'noticia'
                    ? 'border-chicago bg-chicago text-pampa'
                    : 'border-carbon/35 bg-pampa text-carbon hover:border-carbon'
                }`}
              >
                <Newspaper className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dato, obra o noticia barrial</span>
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-title`} className="block text-sm font-semibold text-carbon">
                {kind === 'evento'
                  ? 'Nombre del evento o actividad'
                  : 'Título o resumen en una línea'}
              </label>
              <input
                id={`${uid}-title`}
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  kind === 'evento'
                    ? 'Ej: Peña solidaria en el Club Cárdenas'
                    : 'Ej: Nuevo horario del operativo veterinario en Plaza Salaberry'
                }
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
              />
              {fieldErrors.title && (
                <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                  {fieldErrors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${uid}-date`} className="block text-sm font-semibold text-carbon">
                {kind === 'evento' ? 'Fecha y horario' : 'Cuándo ocurrió o fecha clave (opcional)'}
              </label>
              <input
                id={`${uid}-date`}
                type="text"
                required={kind === 'evento'}
                value={eventDateLabel}
                onChange={(e) => setEventDateLabel(e.target.value)}
                placeholder={
                  kind === 'evento'
                    ? 'Ej: Sábado 13/12 de 18 a 22 hs'
                    : 'Ej: Desde esta semana / Viernes 5/12'
                }
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
              />
              {fieldErrors.eventDateLabel && (
                <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                  {fieldErrors.eventDateLabel}
                </p>
              )}
            </div>

            <div>
              <label htmlFor={`${uid}-loc`} className="block text-sm font-semibold text-carbon">
                Lugar, esquina o dirección en Mataderos / Comuna 9
              </label>
              <input
                id={`${uid}-loc`}
                type="text"
                required
                value={locationOrZone}
                onChange={(e) => setLocationOrZone(e.target.value)}
                placeholder="Ej: Av. Cárdenas 2900 / Plaza Salaberry"
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
              />
              {fieldErrors.locationOrZone && (
                <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                  {fieldErrors.locationOrZone}
                </p>
              )}
            </div>

            {kind === 'evento' && (
              <div>
                <label htmlFor={`${uid}-price`} className="block text-sm font-semibold text-carbon">
                  Entrada o modalidad (opcional)
                </label>
                <input
                  id={`${uid}-price`}
                  type="text"
                  value={accessOrPrice}
                  onChange={(e) => setAccessOrPrice(e.target.value)}
                  placeholder="Ej: Entrada libre / A la gorra / $8.000"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
              </div>
            )}

            <div className={kind === 'evento' ? '' : 'sm:col-span-2'}>
              <label htmlFor={`${uid}-source`} className="block text-sm font-semibold text-carbon">
                Link o fuente verificable (opcional)
              </label>
              <input
                id={`${uid}-source`}
                type="text"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="Ej: https://instagram.com/... o boletín / web oficial"
                className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor={`${uid}-summary`} className="block text-sm font-semibold text-carbon">
                Detalle completo (qué pasa, quién organiza, datos útiles)
              </label>
              <textarea
                id={`${uid}-summary`}
                rows={4}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Contanos todos los detalles verificables: organizador, si requiere inscripción previa, público al que apunta o qué documentación respalda el dato."
                className="mt-1.5 w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 py-3 text-base text-carbon"
              />
              {fieldErrors.summary && (
                <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                  {fieldErrors.summary}
                </p>
              )}
            </div>
          </div>

          {/* Datos de quien envía */}
          <div className="border-t border-carbon/15 pt-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              Tus datos de contacto (no se publican sin tu permiso)
            </p>
            <div className="mt-3 grid gap-5 sm:grid-cols-3">
              <div>
                <label htmlFor={`${uid}-cname`} className="block text-sm font-semibold text-carbon">
                  Nombre o institución
                </label>
                <input
                  id={`${uid}-cname`}
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Ej: Laura / Club Cárdenas"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.contactName && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.contactName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-cwa`} className="block text-sm font-semibold text-carbon">
                  WhatsApp
                </label>
                <input
                  id={`${uid}-cwa`}
                  type="tel"
                  required
                  value={contactWhatsapp}
                  onChange={(e) => setContactWhatsapp(e.target.value)}
                  placeholder="Ej: 11 5555-1234"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.contactWhatsapp && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.contactWhatsapp}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-cemail`} className="block text-sm font-semibold text-carbon">
                  Email (opcional)
                </label>
                <input
                  id={`${uid}-cemail`}
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="nombre@ejemplo.com"
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
                {fieldErrors.contactEmail && (
                  <p role="alert" className="mt-1 text-sm text-ladrillo-dark">
                    {fieldErrors.contactEmail}
                  </p>
                )}
              </div>
            </div>

            <label className="mt-4 flex min-h-[48px] cursor-pointer items-start gap-3 border border-carbon/20 bg-pampa p-3.5 text-sm leading-relaxed text-carbon/90">
              <input
                type="checkbox"
                checked={hasMediaToShare}
                onChange={(e) => setHasMediaToShare(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-chicago"
              />
              <span className="flex items-start gap-2">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-chicago" aria-hidden="true" />
                <span>
                  <strong>Tengo fotos propias, flyers o documentos</strong> para compartir. Para no sobrecargar la carga, no pedimos subir archivos acá: te los pedimos por WhatsApp o mail al revisar el dato.
                </span>
              </span>
            </label>
          </div>

          {formError && (
            <div role="alert" className="flex items-start gap-2 border border-ladrillo bg-pampa p-4 text-sm text-ladrillo-dark">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-6 text-base font-semibold text-pampa hover:bg-chicago-dark disabled:opacity-60 sm:w-auto color-field"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Enviando a la redacción...</span>
              </>
            ) : (
              <span>Enviar a la mesa de redacción</span>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
