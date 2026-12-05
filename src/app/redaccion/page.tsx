import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  CheckCircle2,
  Mail,
  MessageCircle,
  Newspaper,
  ShieldCheck
} from 'lucide-react';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { RedaccionForm } from '@/components/redaccion/RedaccionForm';
import {
  PORTAL_EMAIL,
  PORTAL_WHATSAPP_DISPLAY,
  agendaSubmissionMailtoUrl,
  agendaSubmissionWhatsappUrl,
  newsTipMailtoUrl,
  newsTipWhatsappUrl,
  portalUrl
} from '@/lib/contact';
import { PORTAL_SITE_NAME, portalOrganizationJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Redacción abierta · Enviá un dato o evento · Mataderos.ar',
  description:
    'Enviá eventos comunitarios, actividades culturales o datos de noticias de Mataderos y Comuna 9 por WhatsApp o mail. Verificamos cada fuente antes de publicar.',
  alternates: { canonical: portalUrl('/redaccion') },
  openGraph: {
    title: 'Redacción abierta · Mataderos.ar',
    description:
      'Participá acercando eventos o noticias del barrio. Recepción gratuita y verificación periodística previa antes de publicar.',
    url: portalUrl('/redaccion'),
    siteName: PORTAL_SITE_NAME,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: '/notas/baile-feria.jpg',
        width: 1200,
        height: 800,
        alt: 'Redacción abierta de Mataderos.ar'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Redacción abierta · Mataderos.ar',
    description:
      'Enviá eventos o datos periodísticos de Mataderos y Comuna 9 por WhatsApp o mail. Cada publicación se verifica previamente.',
    images: ['/notas/baile-feria.jpg']
  }
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ContactPage',
      name: 'Redacción abierta · Mataderos.ar',
      url: portalUrl('/redaccion'),
      inLanguage: 'es-AR',
      isPartOf: { '@id': portalUrl('/#website') },
      description:
        'Canal editorial para enviar propuestas de eventos barriales y datos periodísticos de Mataderos y Comuna 9 con verificación previa.'
    },
    portalOrganizationJsonLd(),
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
        { '@type': 'ListItem', position: 2, name: 'Redacción abierta', item: portalUrl('/redaccion') }
      ]
    }
  ]
};

const EVENTO_DATOS = [
  'Nombre de la actividad y organizador (club, centro cultural, escuela, parroquia o colectivo)',
  'Fecha, horario de inicio y dirección exacta en Mataderos o Comuna 9',
  'Condición de entrada (libre, a la gorra, inscripción previa o valor)',
  'Fuente verificable: link a web, publicación oficial en redes o contacto de prensa'
];

const NOTICIA_DATOS = [
  'Qué ocurrió o qué tema vecinal querés acercar a la redacción',
  'Esquina, cuadra, institución o zona específica del barrio y cuándo pasó',
  'Documentación, comunicado, expediente o referencia que permita contrastar el hecho',
  'Si enviás fotos o videos, indicá si son propios y si autorizás crédito editorial'
];

const CRITERIOS = [
  {
    num: '01',
    title: 'Verificación antes de salir',
    body: 'Ningún evento ni noticia se publica de forma automática. Contrastamos fecha, dirección, organizadores y contexto con fuentes verificables antes de incluirlo en el portal.'
  },
  {
    num: '02',
    title: 'Interés barrial y sin cargo',
    body: 'La recepción de actividades culturales, deportivas, solidarias y datos periodísticos de Mataderos y Comuna 9 es gratuita. La inclusión y el enfoque quedan sujetos a criterio y agenda editorial.'
  },
  {
    num: '03',
    title: 'Separación editorial y comercial',
    body: 'Mantenemos separada la redacción de la guía comercial. Para difundir un local, catálogo, promoción o auspicio existe un canal específico en Sumate.'
  }
];

export default function RedaccionPage() {
  return (
    <NotaFrame>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      {/* Hero editorial */}
      <section
        aria-labelledby="redaccion-hero-titulo"
        data-surface="dark"
        className="grain-surface border-b-4 border-chicago bg-carbon text-pampa"
      >
        <div className="editorial-container py-8 sm:py-12 lg:py-14">
          <nav aria-label="Miga de pan" className="hidden font-mono text-sm text-pampa/80 sm:block">
            <Link href="/" className="inline-flex min-h-[44px] items-center underline underline-offset-4 hover:text-pampa">
              Inicio
            </Link>
            <span className="mx-2 text-pampa/45" aria-hidden="true">
              /
            </span>
            <span className="text-pampa">Redacción abierta</span>
          </nav>

          <p className="mt-1 font-mono text-xs uppercase tracking-[0.14em] text-pampa/85 sm:mt-3 sm:text-sm">
            Participación vecinal · Rigor periodístico
          </p>
          <h1
            id="redaccion-hero-titulo"
            className="mt-2 max-w-[16ch] font-display text-[clamp(2.5rem,7vw,4.75rem)] font-semibold uppercase leading-[0.9] tracking-[-0.015em] text-pampa"
          >
            Enviá un dato o evento del barrio
          </h1>
          <p className="mt-4 max-w-[58ch] font-serif text-lg italic leading-snug text-pampa/90 sm:text-2xl">
            Abrimos la redacción a vecinos, clubes, escuelas y espacios culturales de Mataderos y Comuna 9. Recibimos propuestas por WhatsApp o mail y validamos cada fuente antes de publicar.
          </p>
        </div>
      </section>

      {/* Dos canales: Evento vs Noticia */}
      <section aria-labelledby="canales-titulo" className="border-b border-carbon/20 bg-pampa py-10 sm:py-14">
        <div className="editorial-container">
          <div className="mb-7 max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
              Elegí qué querés enviar
            </p>
            <h2
              id="canales-titulo"
              className="mt-1 font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold uppercase leading-[0.95] text-carbon"
            >
              Dos vías directas con plantilla lista
            </h2>
            <p className="mt-2 text-base leading-relaxed text-carbon/85 sm:text-lg">
              Al tocar cualquier botón se abre WhatsApp o tu correo con una guía breve para que no falte ningún dato esencial.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Tarjeta 1: Agenda */}
            <article className="flex flex-col border border-carbon/30 bg-pampa-surface p-5 sm:p-7">
              <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                <CalendarPlus className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Para la Agenda de Mataderos</span>
              </div>
              <h3 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.25rem)] font-semibold uppercase leading-[0.98] text-carbon">
                Proponer un evento
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-carbon/90">
                Recitales, obras de teatro independiente, peñas, muestras, torneos de club, ferias barriales, talleres abiertos u operativos gratuitos en plazas.
              </p>

              <ul className="mt-5 space-y-2.5 border-y border-carbon/15 py-4 text-sm leading-relaxed text-carbon/90 sm:text-base">
                {EVENTO_DATOS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-2.5 pt-5 sm:flex-row">
                <a
                  href={agendaSubmissionWhatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-chicago px-4 text-sm font-semibold text-pampa hover:bg-chicago-dark color-field sm:text-base"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a
                  href={agendaSubmissionMailtoUrl()}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa px-4 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field sm:text-base"
                >
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Enviar por mail</span>
                </a>
              </div>
            </article>

            {/* Tarjeta 2: Noticias y datos */}
            <article className="flex flex-col border border-carbon/30 bg-pampa-surface p-5 sm:p-7">
              <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                <Newspaper className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Para Notas y Actualidad</span>
              </div>
              <h3 className="mt-2 font-display text-[clamp(1.7rem,3vw,2.25rem)] font-semibold uppercase leading-[0.98] text-carbon">
                Enviar un dato o noticia
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-carbon/90">
                Obras en el barrio, cambios en servicios, novedades de escuelas o clubes, patrimonio, historias vecinales o reclamos documentados de la Comuna 9.
              </p>

              <ul className="mt-5 space-y-2.5 border-y border-carbon/15 py-4 text-sm leading-relaxed text-carbon/90 sm:text-base">
                {NOTICIA_DATOS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-chicago" strokeWidth={1.75} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-2.5 pt-5 sm:flex-row">
                <a
                  href={newsTipWhatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] bg-chicago px-4 text-sm font-semibold text-pampa hover:bg-chicago-dark color-field sm:text-base"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Enviar por WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </a>
                <a
                  href={newsTipMailtoUrl()}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa px-4 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field sm:text-base"
                >
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <span>Enviar por mail</span>
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Buzón estructurado directo a la redacción (sin Storage) */}
      <section
        id="buzon-redaccion"
        aria-labelledby="buzon-redaccion-titulo"
        className="scroll-mt-[65px] border-b border-carbon/20 bg-pampa py-10 sm:py-14"
      >
        <div className="editorial-container">
          <div className="mb-6 max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
              Buzón vecinal estructurado
            </p>
            <h2
              id="buzon-redaccion-titulo"
              className="mt-1 font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold uppercase leading-[0.95] text-carbon"
            >
              Cargá el dato o evento acá mismo
            </h2>
            <p className="mt-2 text-base leading-relaxed text-carbon/85 sm:text-lg">
              Dejanos la info ordenada y tu contacto. Si tenés fotos o flyers propios, marcalo al final y te los pedimos directo por WhatsApp sin tener que subir archivos pesados.
            </p>
          </div>
          <RedaccionForm />
        </div>
      </section>

      {/* Criterios editoriales */}
      <section
        id="criterios"
        aria-labelledby="criterios-titulo"
        className="scroll-mt-[65px] border-b border-carbon/20 bg-pampa-surface py-10 sm:py-14"
      >
        <div className="editorial-container">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-chicago sm:text-sm">
            <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Compromiso editorial</span>
          </div>
          <h2
            id="criterios-titulo"
            className="mt-1.5 font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold uppercase leading-[0.95] text-carbon"
          >
            Cómo verificamos lo que publicamos
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {CRITERIOS.map((criterio) => (
              <div key={criterio.num} className="border border-carbon/25 bg-pampa p-5">
                <p className="font-mono text-sm font-semibold text-chicago">{criterio.num}</p>
                <h3 className="mt-2 font-display text-2xl font-semibold uppercase leading-tight text-carbon">
                  {criterio.title}
                </h3>
                <p className="mt-2.5 text-base leading-relaxed text-carbon/90">{criterio.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 border-l-4 border-chicago bg-pampa p-5 text-base leading-relaxed text-carbon/90">
            <p className="font-semibold text-carbon">Privacidad y reserva de fuente</p>
            <p className="mt-1">
              Si preferís no compartir tu número de WhatsApp o necesitás reserva de fuente, escribinos directo por correo a{' '}
              <a
                href={`mailto:${PORTAL_EMAIL}`}
                className="font-mono font-semibold text-chicago underline underline-offset-4 hover:text-chicago-dark"
              >
                {PORTAL_EMAIL}
              </a>{' '}
              o por WhatsApp al <span className="font-mono">{PORTAL_WHATSAPP_DISPLAY}</span> aclarando que el dato es en reserva. Nunca publicamos datos personales de vecinos sin autorización expresa.
            </p>
          </div>
        </div>
      </section>

      {/* Separación clara con lo comercial + navegación */}
      <section aria-labelledby="redaccion-salidas-titulo" className="bg-pampa py-10 sm:py-12">
        <div className="editorial-container flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              Guía comercial y auspicios
            </p>
            <h2
              id="redaccion-salidas-titulo"
              className="mt-1 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-semibold uppercase leading-tight text-carbon"
            >
              ¿Querés sumar tu comercio o puesto de feria?
            </h2>
            <p className="mt-2 text-base leading-relaxed text-carbon/85">
              Para publicar fichas comerciales, horarios de atención, catálogos o espacios patrocinados trabajamos por un canal separado en Sumate.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/sumate"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-5 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa color-field sm:text-base"
            >
              <span>Ir a Sumate</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href="/agenda"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-carbon/35 px-5 text-sm font-semibold text-carbon hover:border-carbon color-field sm:text-base"
            >
              Volver a la Agenda
            </Link>
            <Link
              href="/notas"
              className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-carbon/35 px-5 text-sm font-semibold text-carbon hover:border-carbon color-field sm:text-base"
            >
              Ir a Notas
            </Link>
          </div>
        </div>
      </section>
    </NotaFrame>
  );
}
