import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  PORTAL_EMAIL,
  agendaSubmissionMailtoUrl,
  agendaSubmissionWhatsappUrl,
  newsTipMailtoUrl,
  newsTipWhatsappUrl
} from '@/lib/contact';

export type RedaccionBandVariant = 'agenda' | 'notas';

interface VariantCopy {
  eyebrow: string;
  heading: string;
  lead: string;
  checklist: string[];
  rigor: string;
  whatsappLabel: string;
  mailLabel: string;
}

const COPY: Record<RedaccionBandVariant, VariantCopy> = {
  agenda: {
    eyebrow: 'Redacción abierta · Agenda participativa',
    heading: '¿Falta un evento de Mataderos?',
    lead: 'Clubes, centros culturales, escuelas, parroquias y vecinos pueden acercar actividades del barrio sin cargo. Mandanos los datos básicos para evaluarlos e incluirlos en la cartelera.',
    checklist: ['Fecha y horario', 'Lugar y dirección', 'Entrada libre o arancel', 'Fuente o link verificable'],
    rigor:
      'No publicamos de forma automática: cada propuesta pasa por revisión editorial y verificación de fuente, fecha y dirección antes de salir.',
    whatsappLabel: 'Enviar evento por WhatsApp',
    mailLabel: 'Enviar por mail'
  },
  notas: {
    eyebrow: 'Redacción abierta · Periodismo barrial',
    heading: '¿Tenés un dato, reclamo o historia del barrio?',
    lead: 'Si pasa algo relevante en tu cuadra, un club, una escuela o una institución de Mataderos y Comuna 9, podés acercarlo a la redacción por WhatsApp o correo electrónico.',
    checklist: ['Qué sucede y dónde', 'Fecha o contexto', 'Fuente o documento verificable', 'Reserva de fuente si lo pedís'],
    rigor:
      'La participación es gratuita y cada dato se trabaja con rigor periodístico: contrastamos fuentes y contexto antes de publicar cualquier nota.',
    whatsappLabel: 'Enviar dato por WhatsApp',
    mailLabel: 'Escribir a la redacción'
  }
};

export function RedaccionAbiertaBand({
  variant,
  id,
  compact = false,
  contextTitle
}: {
  variant: RedaccionBandVariant;
  id?: string;
  compact?: boolean;
  contextTitle?: string;
}) {
  const copy = COPY[variant];
  const headingId = id ? `${id}-titulo` : `redaccion-${variant}-titulo`;
  const waHref = variant === 'agenda' ? agendaSubmissionWhatsappUrl() : newsTipWhatsappUrl(contextTitle);
  const mailHref = variant === 'agenda' ? agendaSubmissionMailtoUrl() : newsTipMailtoUrl(contextTitle);

  const cardContent = (
    <div className="border border-carbon/30 bg-pampa-surface p-5 sm:p-7">
      <div className={compact ? 'space-y-5' : 'grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8'}>
        <div className={compact ? 'min-w-0' : 'min-w-0 lg:col-span-7'}>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
            {copy.eyebrow}
          </p>
          <h2
            id={headingId}
            className={`mt-1.5 font-display font-semibold uppercase leading-[0.96] text-carbon ${
              compact ? 'text-[clamp(1.65rem,4vw,2.2rem)]' : 'text-[clamp(1.85rem,3.6vw,2.65rem)]'
            }`}
          >
            {copy.heading}
          </h2>
          <p className="mt-2.5 max-w-[60ch] text-base leading-relaxed text-carbon/90 sm:text-lg">
            {copy.lead}
          </p>

          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Datos recomendados para enviar">
            {copy.checklist.map((item) => (
              <li
                key={item}
                className="border border-carbon/20 bg-pampa px-2.5 py-1 font-mono text-xs text-carbon/85"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className={compact ? 'space-y-4' : 'space-y-4 lg:col-span-5'}>
          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-5 text-sm font-semibold text-pampa hover:bg-chicago-dark color-field sm:text-base"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.whatsappLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a
              href={mailHref}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa px-5 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field sm:text-base"
            >
              <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{copy.mailLabel}</span>
              <span className="hidden font-mono text-xs opacity-75 xl:inline">({PORTAL_EMAIL})</span>
            </a>
          </div>

          <div className="flex items-start gap-2.5 border-l-2 border-chicago bg-pampa px-3.5 py-3 text-sm leading-relaxed text-carbon/85">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
            <p>{copy.rigor}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-carbon/15 pt-3 font-mono text-xs text-carbon/80 sm:text-sm">
        <Link
          href="/redaccion"
          className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
        >
          <span>Cómo verificamos lo que publicamos</span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        </Link>
        <Link
          href="/sumate"
          className="inline-flex min-h-[44px] items-center text-carbon/80 underline decoration-carbon/30 underline-offset-4 hover:text-carbon"
        >
          ¿Querés difundir un comercio o promoción? Ir a Sumate
        </Link>
      </div>
    </div>
  );

  if (compact) {
    return (
      <section id={id} aria-labelledby={headingId} className="mt-12 max-w-[68ch] scroll-mt-[80px]">
        {cardContent}
      </section>
    );
  }

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-[65px] border-t border-carbon/20 bg-pampa py-10 text-carbon sm:py-14"
    >
      <div className="editorial-container">{cardContent}</div>
    </section>
  );
}
