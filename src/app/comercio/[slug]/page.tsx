import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, FileText, MapPin, Phone, Star } from 'lucide-react';
import { getCustomTenantLanding } from '@/components/comercios/custom-landings';
import { PORTAL_DOMAIN, PORTAL_URL, portalUrl, whatsappUrl } from '@/lib/contact';
import { LOCATION_TYPE_LABELS } from '@/lib/emprendedores';
import { PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchBusinessBySlug, fetchEmprendedorBySlug } from '@/lib/supabase';

interface CommercePageProps {
  params: Promise<{ slug: string }>;
}

const ROOT_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  'mataderos.ar',
  'www.mataderos.ar',
  'mataderos.com.ar',
  'www.mataderos.com.ar'
]);

function resolvePortalBase(hostHeader: string): string | null {
  const host = hostHeader.trim().toLowerCase();
  const [hostname, port] = host.split(':');
  if (!hostname || ROOT_HOSTS.has(hostname) || hostname.endsWith('.vercel.app')) {
    return null;
  }
  if (hostname.endsWith('.localhost')) {
    return `http://localhost${port ? `:${port}` : ''}`;
  }
  if (hostname.endsWith(`.${PORTAL_DOMAIN}`)) {
    return PORTAL_URL;
  }
  return PORTAL_URL;
}

export async function generateMetadata({ params }: CommercePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [business, emprendedor] = await Promise.all([
    fetchBusinessBySlug(slug),
    fetchEmprendedorBySlug(slug)
  ]);

  if (!business && !emprendedor) {
    return { title: 'Espacio no encontrado · Mataderos.ar' };
  }

  if (!business && emprendedor) {
    const canonicalUrl = portalUrl(`/emprendedores/${emprendedor.slug}`);
    return {
      title: `${emprendedor.displayName} — ${emprendedor.slug}.${PORTAL_DOMAIN} · Mataderos.ar`,
      description: emprendedor.offerText.slice(0, 155),
      alternates: { canonical: canonicalUrl },
      robots: emprendedor.isDemo
        ? { index: false, follow: true }
        : { index: true, follow: true },
      openGraph: {
        title: `${emprendedor.displayName} · Mataderos.ar`,
        description: emprendedor.tagline,
        url: canonicalUrl,
        siteName: PORTAL_SITE_NAME,
        locale: 'es_AR',
        type: 'website',
        images: [{ url: emprendedor.heroImage, alt: emprendedor.heroAlt }]
      },
      twitter: {
        card: 'summary_large_image',
        title: `${emprendedor.displayName} · Mataderos.ar`,
        description: emprendedor.tagline,
        images: [emprendedor.heroImage]
      }
    };
  }

  const resolved = business!;
  const canonicalUrl = portalUrl(`/comercio/${resolved.slug}`);
  return {
    title: `${resolved.name} — ${resolved.slug}.${PORTAL_DOMAIN} · Mataderos.ar`,
    description: resolved.description,
    alternates: { canonical: canonicalUrl },
    robots: resolved.isDemo
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title: `${resolved.name} · Mataderos.ar`,
      description: resolved.description,
      url: canonicalUrl,
      siteName: PORTAL_SITE_NAME,
      locale: 'es_AR',
      type: 'website',
      images: [{ url: resolved.heroImage, alt: resolved.name }]
    },
    twitter: {
      card: 'summary_large_image',
      title: `${resolved.name} · Mataderos.ar`,
      description: resolved.description,
      images: [resolved.heroImage]
    }
  };
}

export default async function CommerceSubdomainPage({ params }: CommercePageProps) {
  const [{ slug }, reqHeaders] = await Promise.all([params, headers()]);
  const [business, emprendedor] = await Promise.all([
    fetchBusinessBySlug(slug),
    fetchEmprendedorBySlug(slug)
  ]);

  const portalBase = resolvePortalBase(reqHeaders.get('host') ?? '');
  const CustomLanding = getCustomTenantLanding(slug);

  if (CustomLanding) {
    return (
      <CustomLanding
        slug={slug}
        portalBase={portalBase}
        business={business}
        emprendedor={emprendedor}
      />
    );
  }

  // Subdominio unificado para emprendedores y feriantes de Primera Ronda
  if (!business && emprendedor) {
    const waHref = `https://wa.me/${emprendedor.whatsapp}?text=${encodeURIComponent(
      `Hola ${emprendedor.displayName}, te escribo desde ${emprendedor.slug}.${PORTAL_DOMAIN}.`
    )}`;
    return (
      <div className="min-h-screen flex flex-col bg-pampa text-carbon">
        <div
          data-surface="dark"
          className="bg-carbon text-pampa border-b border-pampa/20 sticky top-0 z-50"
        >
          <div className="editorial-container min-h-[56px] py-2 flex flex-wrap items-center justify-between gap-3">
            {portalBase ? (
              <a
                href={portalBase}
                className="min-h-[48px] inline-flex items-center gap-2.5 px-3 border border-pampa/30 text-pampa text-[1rem] font-medium hover:bg-pampa hover:text-carbon color-field"
              >
                <Image
                  src="/logo-emblem.png"
                  alt="Mataderos.ar"
                  width={26}
                  height={26}
                  className="border border-pampa/30 shrink-0"
                />
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Volver al Portal Mataderos
              </a>
            ) : (
              <Link
                href="/emprendedores"
                className="min-h-[48px] inline-flex items-center gap-2.5 px-3 border border-pampa/30 text-pampa text-[1rem] font-medium hover:bg-pampa hover:text-carbon color-field"
              >
                <Image
                  src="/logo-emblem.png"
                  alt="Mataderos.ar"
                  width={26}
                  height={26}
                  className="border border-pampa/30 shrink-0"
                />
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                Emprendedores del barrio
              </Link>
            )}
            <p className="font-mono type-meta text-pampa">
              {emprendedor.isFounder ? 'Fundador · ' : ''}
              {emprendedor.slug}.{PORTAL_DOMAIN}
            </p>
          </div>
        </div>

        <header data-surface="dark" className="bg-chicago text-pampa border-b border-pampa/20">
          <div className="editorial-container py-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono type-meta text-pampa/90 mb-2">
                {emprendedor.category} · {LOCATION_TYPE_LABELS[emprendedor.locationType]}
              </p>
              <h1 className="font-display type-h1 font-semibold uppercase">
                {emprendedor.displayName}
              </h1>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 inline-flex items-center gap-2 bg-pampa text-chicago font-semibold text-[1rem] hover:bg-pampa-deep color-field"
            >
              WhatsApp
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </header>

        <main className="flex-1 bg-white text-carbon">
          <div className="editorial-container section-pad grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <h2 className="font-serif type-h2 font-semibold text-carbon mb-5">
                {emprendedor.tagline}
              </h2>
              <p className="type-body text-carbon/85 mb-6">{emprendedor.offerText}</p>
              <div className="border-y border-carbon/20 py-4 mb-6 space-y-1">
                <p className="type-meta font-semibold text-carbon flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-chicago shrink-0" strokeWidth={1.5} />
                  {emprendedor.feriaName
                    ? `${emprendedor.feriaName}${emprendedor.puestoLabel ? ` · ${emprendedor.puestoLabel}` : ''}`
                    : emprendedor.address ?? emprendedor.zone}
                </p>
                {emprendedor.locationNote && (
                  <p className="type-meta text-carbon/75">{emprendedor.locationNote}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-ladrillo min-h-[48px] px-6 rounded-[4px] bg-ladrillo hover:bg-ladrillo-dark text-white font-semibold inline-flex items-center gap-2 color-field"
                >
                  Escribir por WhatsApp
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </a>
                {emprendedor.catalogPdfUrl && (
                  <a
                    href={emprendedor.catalogPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] px-5 border border-chicago text-chicago hover:bg-chicago hover:text-pampa font-semibold inline-flex items-center gap-2 color-field"
                  >
                    <FileText className="w-4 h-4" strokeWidth={1.5} />
                    Ver catálogo PDF
                  </a>
                )}
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-carbon/20">
                <Image
                  src={emprendedor.heroImage}
                  alt={emprendedor.heroAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!business) {
    notFound();
  }

  const isEmblematic = Boolean(business.isEmblematicUnclaimed);
  const claimWhatsappHref = whatsappUrl(
    `Hola Mataderos.ar! Soy responsable de ${business.name} y quiero reclamar y personalizar gratis el subdominio ${business.slug}.${PORTAL_DOMAIN} en Primera Ronda.`
  );
  const mapsQuery = encodeURIComponent(
    `${business.address}, Mataderos, Ciudad Autónoma de Buenos Aires`
  );
  const canonicalUrl = portalUrl(`/comercio/${business.slug}`);
  const imageUrl = business.heroImage.startsWith('http')
    ? business.heroImage
    : portalUrl(business.heroImage);

  const jsonLd = business.isDemo
    ? null
    : {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'LocalBusiness',
            name: business.name,
            description: business.longDescription || business.description,
            url: canonicalUrl,
            image: imageUrl,
            ...(business.phone ? { telephone: business.phone } : {}),
            address: {
              '@type': 'PostalAddress',
              streetAddress: business.address,
              addressLocality: 'Mataderos',
              addressRegion: 'Ciudad Autónoma de Buenos Aires',
              addressCountry: 'AR'
            },
            areaServed: 'Mataderos, Comuna 9, Ciudad Autónoma de Buenos Aires'
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Inicio', item: portalUrl() },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Directorio',
                item: portalUrl('/directorio')
              },
              { '@type': 'ListItem', position: 3, name: business.name, item: canonicalUrl }
            ]
          }
        ]
      };

  return (
    <div className="min-h-screen flex flex-col bg-pampa text-carbon">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {isEmblematic && (
        <div className="border-b border-chicago/30 bg-pampa-surface">
          <div className="editorial-container py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-carbon">
            <p className="font-mono text-xs sm:text-sm">
              <strong>Ficha patrimonial curada por Mataderos.ar.</strong> ¿Sos responsable de{' '}
              {business.name}? Reclamá y personalizá gratis tu subdominio{' '}
              <span className="font-semibold text-chicago">
                {business.slug}.{PORTAL_DOMAIN}
              </span>{' '}
              en Primera Ronda.
            </p>
            <a
              href={claimWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[4px] bg-chicago px-4 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago-dark"
            >
              Reclamar mi subdominio gratis
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>
          </div>
        </div>
      )}
      {business.isDemo && !isEmblematic && (
        <div className="border-b border-carbon/20 bg-pampa-surface">
          <div className="editorial-container py-3 font-mono text-sm text-carbon/85">
            Ficha de demostración (Primera Ronda). Si tenés un comercio en Mataderos,{' '}
            {portalBase ? (
              <a
                href={`${portalBase}/sumate/comercios`}
                className="text-chicago underline underline-offset-4"
              >
                sumá el tuyo gratis
              </a>
            ) : (
              <Link
                href="/sumate/comercios"
                className="text-chicago underline underline-offset-4"
              >
                sumá el tuyo gratis
              </Link>
            )}
            .
          </div>
        </div>
      )}
      {/* =========================================================
          BARRA DE SUBDOMINIO MULTI-TENANT
         ========================================================= */}
      <div
        data-surface="dark"
        className="bg-carbon text-pampa border-b border-pampa/20 sticky top-0 z-50"
      >
        <div className="editorial-container min-h-[56px] py-2 flex flex-wrap items-center justify-between gap-3">
          {portalBase ? (
            <a
              href={portalBase}
              className="min-h-[48px] inline-flex items-center gap-2.5 px-3 border border-pampa/30 text-pampa text-[1rem] font-medium hover:bg-pampa hover:text-carbon color-field"
            >
              <Image
                src="/logo-emblem.png"
                alt="Mataderos.ar"
                width={26}
                height={26}
                className="border border-pampa/30 shrink-0"
              />
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Volver al Portal Mataderos
            </a>
          ) : (
            <Link
              href="/"
              className="min-h-[48px] inline-flex items-center gap-2.5 px-3 border border-pampa/30 text-pampa text-[1rem] font-medium hover:bg-pampa hover:text-carbon color-field"
            >
              <Image
                src="/logo-emblem.png"
                alt="Mataderos.ar"
                width={26}
                height={26}
                className="border border-pampa/30 shrink-0"
              />
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Volver al Portal Mataderos
            </Link>
          )}

          <p className="font-mono type-meta text-pampa">
            {isEmblematic
              ? 'Referente histórico'
              : business.isDemo
                ? 'Ejemplo de Web Oficial'
                : 'Web Oficial'}{' '}
            · {business.slug}.{PORTAL_DOMAIN}
          </p>
        </div>
      </div>

      {/* =========================================================
          HEADER DEL COMERCIO — VERDE CHICAGO #1E5631
         ========================================================= */}
      <header data-surface="dark" className="bg-chicago text-pampa border-b border-pampa/20">
        <div className="editorial-container py-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono type-meta text-pampa/90 mb-2">
              {business.isOpenNow && (
                <span
                  className="inline-block w-2 h-2 rounded-full bg-pampa mr-2 align-middle"
                  aria-hidden="true"
                />
              )}
              {isEmblematic
                ? 'Referente histórico de Mataderos'
                : business.isDemo
                  ? 'Ficha de ejemplo en Mataderos'
                  : 'Comercio verificado en Mataderos'}{' '}
              · {business.hoursSummary}
            </p>
            <h1 className="font-display type-h1 font-semibold uppercase">
              {business.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#horarios"
              className="min-h-[48px] px-5 inline-flex items-center border border-pampa/40 text-pampa font-medium text-[1rem] hover:bg-pampa hover:text-chicago color-field"
            >
              Ver horarios
            </a>
            {Boolean(business.whatsapp.trim()) && (
              <a
                href={`https://wa.me/${business.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 inline-flex items-center gap-2 bg-pampa text-chicago font-semibold text-[1rem] hover:bg-pampa-deep color-field"
              >
                WhatsApp
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* =========================================================
            HERO DEL COMERCIO (SOBRE BLANCO PARA EL BOTÓN LADRILLO)
           ========================================================= */}
        <section className="bg-white text-carbon border-b border-carbon/20">
          <div className="editorial-container section-pad grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6">
              <p className="font-mono type-meta text-carbon/75 mb-3">
                {business.category} · {business.yearsInNeighborhood}
              </p>

              <h2 className="font-serif type-h2 font-semibold text-carbon mb-5">
                {business.tagline}
              </h2>

              <p className="type-body text-carbon/85 mb-8">
                {business.longDescription}
              </p>

              <div className="border-t border-b border-carbon/20 py-4 mb-8">
                <p className="type-meta font-semibold text-carbon flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-chicago shrink-0" strokeWidth={1.5} />
                  {business.address}, Mataderos · {business.zone}
                </p>
                <p className="type-meta text-carbon/75 mt-1">{business.nearCorner}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                {Boolean(business.whatsapp.trim()) && (
                  <a
                    href={`https://wa.me/${business.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-ladrillo min-h-[48px] px-6 rounded-[4px] bg-ladrillo hover:bg-ladrillo-dark text-white font-semibold text-[1rem] inline-flex items-center justify-center gap-2 color-field"
                  >
                    Escribir por WhatsApp
                    <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                )}

                <a
                  href={`https://maps.google.com/?q=${mapsQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-5 border border-chicago text-chicago hover:bg-chicago hover:text-pampa font-semibold text-[1rem] inline-flex items-center justify-center gap-2 color-field"
                >
                  Cómo llegar
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/5] sm:aspect-[4/3] w-full overflow-hidden border border-carbon/20">
                <Image
                  src={business.heroImage}
                  alt={business.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover opacity-100"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            SERVICIOS EN GRILLA CON FILETES
           ========================================================= */}
        {business.services.length > 0 && (
          <section className="bg-pampa border-b border-carbon/20">
            <div className="editorial-container section-pad">
              <div className="pb-6 mb-8 border-b border-carbon/20">
                <p className="font-mono type-meta text-carbon/75 mb-2">
                  SERVICIOS Y ESPECIALIDADES
                </p>
                <h2 className="font-display type-h2 font-semibold uppercase">
                  Qué ofrecemos en {business.name}
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-carbon/20">
                {business.services.map((srv) => (
                  <article
                    key={srv.title}
                    className="border-r border-b border-carbon/20 p-6 bg-pampa-surface flex flex-col justify-between gap-5"
                  >
                    <div>
                      <h3 className="type-h3 font-semibold text-carbon mb-3">
                        {srv.title}
                      </h3>
                      <p className="type-body text-carbon/80">{srv.description}</p>
                    </div>
                    <p className="font-mono type-meta text-chicago pt-4 border-t border-carbon/15">
                      {srv.badge}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* =========================================================
            HORARIOS Y OPINIONES DE VECINOS
           ========================================================= */}
        <section id="horarios" className="bg-pampa-deep border-b border-carbon/20">
          <div className="editorial-container section-pad grid md:grid-cols-2 gap-10">
            <div className="border border-carbon/20 bg-pampa-surface p-6 sm:p-8">
              <p className="font-mono type-meta text-carbon/75 mb-2">HORARIOS Y CONTACTO</p>
              <h3 className="font-serif type-h3 font-semibold text-carbon mb-6">
                Cuándo visitarnos
              </h3>

              <ul className="border-t border-carbon/20 divide-y divide-carbon/20 mb-6">
                {business.hours.map((row) => (
                  <li
                    key={row.days}
                    className="py-4 flex flex-wrap items-center justify-between gap-2 type-meta"
                  >
                    <span className="text-carbon/75">{row.days}</span>
                    <span className="font-semibold text-carbon">{row.schedule}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-4 border-t border-carbon/20 space-y-2 type-meta text-carbon/85">
                {business.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-chicago shrink-0" strokeWidth={1.5} />
                    {business.phone}
                  </p>
                )}
                <p>{business.paymentMethods}</p>
              </div>
            </div>

            <div className="border border-carbon/20 bg-pampa-surface p-6 sm:p-8">
              <p className="font-mono type-meta text-carbon/75 mb-2">CONFIANZA BARRIAL</p>
              <h3 className="font-serif type-h3 font-semibold text-carbon mb-6">
                Opiniones de vecinos de Mataderos
              </h3>

              <div className="divide-y divide-carbon/20 border-t border-carbon/20">
                {business.reviews.length > 0 ? (
                  business.reviews.map((rev) => (
                    <blockquote key={rev.author} className="py-5">
                      <div className="flex items-center gap-1 text-chicago mb-2" aria-label={`${rev.rating} de 5 estrellas`}>
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-current" strokeWidth={1.5} />
                        ))}
                      </div>
                      <p className="type-body text-carbon/90 mb-2">
                        &ldquo;{rev.text}&rdquo;
                      </p>
                      <footer className="font-mono type-meta text-carbon/75">
                        {rev.author} · {rev.neighborhoodNote}
                      </footer>
                    </blockquote>
                  ))
                ) : (
                  <p className="py-5 type-body text-carbon/80">
                    Ficha verificada en la guía comercial de Mataderos.ar. Muy pronto vas a poder leer reseñas de vecinos del barrio acá.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================
          FOOTER IMPULSADO POR MATADEROS.AR
         ========================================================= */}
      <footer data-surface="dark" className="bg-carbon text-pampa border-t border-pampa/20">
        <div className="editorial-container py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/logo-emblem.png"
              alt="Emblema de Mataderos.ar"
              width={36}
              height={36}
              className="border border-pampa/30 shrink-0"
            />
            <p className="font-mono type-meta text-pampa/85">
              Web Oficial alojada en Mataderos.ar · Hecho en Mataderos
            </p>
          </div>
          {portalBase ? (
            <a
              href={`${portalBase}/sumate/comercios`}
              className="min-h-[48px] px-5 inline-flex items-center border border-pampa/40 text-pampa hover:bg-pampa hover:text-carbon font-semibold text-[1rem] color-field"
            >
              ¿Querés una web así para tu negocio?
            </a>
          ) : (
            <Link
              href="/sumate/comercios"
              className="min-h-[48px] px-5 inline-flex items-center border border-pampa/40 text-pampa hover:bg-pampa hover:text-carbon font-semibold text-[1rem] color-field"
            >
              ¿Querés una web así para tu negocio?
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
