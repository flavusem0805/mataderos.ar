import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { EnFrame } from '@/components/en/EnFrame';
import { agendaStatus, agendaTimestamps, BA_TZ } from '@/lib/agenda';
import { portalUrl } from '@/lib/contact';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 300;

const FAIR_FAQS = [
  {
    question: 'When is Feria de Mataderos open?',
    answer:
      'Feria de Mataderos runs on Sundays and Argentine national holidays from March through December. The official Buenos Aires City listing states 11:00 to 18:00, while Buenos Aires Tourism lists 11:00 to 19:00. The fair is closed in January and February.'
  },
  {
    question: 'Is Feria de Mataderos open if it rains?',
    answer:
      'No. Feria de Mataderos is an open-air street fair and is cancelled when it rains. Always check the Buenos Aires weather forecast on Sunday morning before heading out.'
  },
  {
    question: 'Is there an entrance fee for Feria de Mataderos?',
    answer:
      'No, admission is completely free and no ticket or reservation is required. You only pay for the food, drinks and handicrafts you choose to buy.'
  },
  {
    question: 'How do you get to Feria de Mataderos from Palermo or downtown Buenos Aires?',
    answer:
      'There is no Subte (subway) station at the fair. The fastest option is a taxi, Uber or Cabify (roughly 35–45 minutes from Palermo or Recoleta, depending on traffic). By public bus (colectivo), lines 55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185 serve the Mataderos historic district — line 55 connects directly from Palermo and Belgrano.'
  },
  {
    question: 'Should I bring cash to Feria de Mataderos?',
    answer:
      'Yes. While some stalls accept digital transfers (Mercado Pago), many handicraft artisans and street-food stands work best with Argentine peso cash, and international cards are rarely accepted at open-air stalls.'
  },
  {
    question: 'What time is the best time to arrive at Feria de Mataderos?',
    answer:
      'Aim to arrive between 11:30 and 12:30. That gives you time to see La Recova, El Resero monument and the Museo Criollo before lunch crowds peak, eat at the food court around 13:00, and stay for the afternoon folklore stage and corrida de sortija.'
  }
];

export const metadata: Metadata = {
  title: 'Feria de Mataderos: Hours, How to Get There & Food Guide',
  description:
    'Complete local guide to Feria de Mataderos in Buenos Aires: Sunday hours (Mar–Dec), rain policy, bus lines & taxi tips, empanadas & locro, folklore and sortija.',
  alternates: {
    canonical: portalUrl('/en/fair'),
    languages: {
      'es-AR': portalUrl('/notas/feria-de-mataderos'),
      en: portalUrl('/en/fair'),
      'x-default': portalUrl('/notas/feria-de-mataderos')
    }
  },
  openGraph: {
    title: 'Feria de Mataderos Buenos Aires: Complete Sunday Visitor Guide',
    description:
      'Sunday hours, rain cancellation rule, how to get there, traditional Argentine food, folklore stage and corrida de sortija in Mataderos.',
    url: portalUrl('/en/fair'),
    siteName: PORTAL_SITE_NAME,
    locale: 'en_US',
    type: 'article',
    images: [
      {
        url: '/notas/baile-feria.jpg',
        width: 1200,
        height: 800,
        alt: 'Folklore dancing at Feria de Mataderos in Buenos Aires'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Feria de Mataderos: Hours, How to Get There & Food Guide',
    description:
      'Verified Sunday hours, rain policy, bus lines, traditional food and gaucho sortija at Feria de Mataderos, Buenos Aires.',
    images: ['/notas/baile-feria.jpg']
  }
};

function formatEnDate(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: BA_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(ts));
}

export default async function EnglishFairPage() {
  const items = await fetchAgendaItems();
  const now = Date.now();
  const nextFeria = items
    .filter((item) => item.category === 'Feria' && agendaStatus(item, now) !== 'past')
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs)[0];

  const nextFeriaDate = nextFeria ? formatEnDate(agendaTimestamps(nextFeria).startTs) : null;
  const pageUrl = portalUrl('/en/fair');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'Feria de Mataderos, Buenos Aires: Hours, How to Get There & Food Guide',
        description:
          'Complete local guide to Feria de Mataderos in Buenos Aires: Sunday hours (March–December), rain policy, bus lines and taxi tips, regional food, folklore stage and corrida de sortija.',
        inLanguage: 'en',
        datePublished: '2026-12-03T12:00:00-03:00',
        dateModified: '2026-12-03T12:00:00-03:00',
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
        image: [portalUrl(FOTOS.baile.src), portalUrl(FOTOS.gauchos.src)],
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
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAIR_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Mataderos.ar', item: portalUrl() },
          { '@type': 'ListItem', position: 2, name: 'English Guide', item: portalUrl('/en') },
          { '@type': 'ListItem', position: 3, name: 'Feria de Mataderos', item: pageUrl }
        ]
      }
    ]
  };

  return (
    <EnFrame activePath="/en/fair" esHref="/notas/feria-de-mataderos">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="editorial-container py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="font-mono text-base text-chicago">
          <Link href="/en" className="underline underline-offset-4">
            Visit Mataderos
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-carbon">Feria de Mataderos</span>
        </nav>

        <p className="mt-6 font-mono text-sm uppercase tracking-wider text-chicago">
          Sunday Fair Guide · Buenos Aires · Comuna 9
        </p>
        <h1 className="mt-2 max-w-[22ch] font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05]">
          Feria de Mataderos: Hours, How to Get There &amp; What to Eat
        </h1>
        <p className="mt-4 max-w-[68ch] font-serif text-xl italic leading-snug sm:text-2xl">
          Buenos Aires&apos; traditional Sunday folk and handicrafts fair, held in front of the old
          cattle-market arches of La Recova since 1986.
        </p>

        {nextFeria && nextFeriaDate && (
          <div className="mt-6 max-w-[68ch] border-l-4 border-chicago bg-pampa-surface p-4 sm:p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              Next scheduled date
            </p>
            <p className="mt-1 text-base font-semibold text-carbon">
              {nextFeriaDate} · 11:00–19:00 · Free admission
            </p>
            <div className="mt-2 flex flex-wrap gap-4 font-mono text-sm">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nextFeria.mapsQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-chicago underline underline-offset-4"
              >
                Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href={`/agenda#${nextFeria.id}`}
                className="text-chicago underline underline-offset-4"
              >
                See full lineup in Spanish Agenda
              </Link>
            </div>
          </div>
        )}

        <figure className="mt-8 min-w-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
            <Image
              src={FOTOS.baile.src}
              alt="Couple dancing Argentine folklore at Feria de Mataderos"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 max-w-[75ch] font-mono text-sm leading-relaxed text-carbon/80">
            Photo: {FOTOS.baile.author}, {FOTOS.baile.taken}.{' '}
            <a href={FOTOS.baile.sourceUrl} className="underline underline-offset-4">
              Source
            </a>{' '}
            ·{' '}
            <a href={FOTOS.baile.licenseUrl} className="underline underline-offset-4">
              {FOTOS.baile.license}
            </a>
          </figcaption>
        </figure>

        {/* Quick facts */}
        <aside
          aria-label="Feria de Mataderos quick facts"
          className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6"
        >
          <h2 className="font-mono text-base text-chicago">At a glance</h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Official name</dt>
              <dd className="sm:col-span-8">
                Feria de las Artesanías y Tradiciones Populares Argentinas
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Address</dt>
              <dd className="sm:col-span-8">
                Av. Lisandro de la Torre &amp; Av. de los Corrales, Mataderos (CABA)
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Season &amp; hours</dt>
              <dd className="sm:col-span-8">
                Sundays and national holidays, March–December · 11:00 to 18:00/19:00 (closed Jan–Feb)
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Rain policy</dt>
              <dd className="sm:col-span-8">Cancelled if it rains (open-air street fair)</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Admission</dt>
              <dd className="sm:col-span-8">Free — no tickets or reservations required</dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Bus lines</dt>
              <dd className="sm:col-span-8">
                55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185
              </dd>
            </div>
          </dl>
        </aside>

        {/* Body */}
        <div className="mt-10 max-w-[68ch] space-y-5 text-lg leading-relaxed sm:text-xl">
          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            What makes Feria de Mataderos different
          </h2>
          <p>
            Unlike San Telmo&apos;s antique market, Feria de Mataderos celebrates Argentina&apos;s
            rural and provincial traditions right inside Buenos Aires. Created in 1986 in front of
            the former National Cattle Market administration building (known locally as{' '}
            <strong>La Recova</strong>), it brings together hundreds of craft stalls, regional
            cooking, live folklore musicians, spontaneous street dancing and horseback gaucho
            displays.
          </p>
          <p>
            Most visitors are local porteños and families from across the city, which keeps the
            atmosphere authentic and unhurried. Arrive around midday, eat standing by the grill or
            at a sidewalk table, and stay through the afternoon when the music and dancing peak.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            How to get to Feria de Mataderos
          </h2>
          <p>
            Mataderos lies in southwest Buenos Aires (Comuna 9), and there is{' '}
            <strong>no Subte (subway) station</strong> near the fair. You have two straightforward
            ways to get there:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Taxi, Uber or Cabify (easiest):</strong> Set your destination to{' '}
              <em>&ldquo;Feria de Mataderos&rdquo;</em> or{' '}
              <em>&ldquo;Av. Lisandro de la Torre y Av. de los Corrales&rdquo;</em>. Expect around
              35–45 minutes from Palermo, Recoleta or downtown on a Sunday morning. On the way back,
              walk a couple of blocks off the crowded intersection (toward Av. Alberdi or Av.
              Directorio) to request a ride more easily.
            </li>
            <li>
              <strong>Public bus (colectivo):</strong> Twelve lines serve the area —{' '}
              <strong>55, 63, 80, 92, 97, 103, 117, 126, 145, 155, 180 and 185</strong>. Line{' '}
              <strong>55</strong> is especially convenient from Belgrano and Palermo; line{' '}
              <strong>126</strong> runs from San Telmo / downtown; line <strong>92</strong> from
              Recoleta. You will need a SUBE card (or contactless payment where enabled).
            </li>
          </ul>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            What to eat at the food court
          </h2>
          <p>
            The outdoor food corridor along Av. Lisandro de la Torre and Av. de los Corrales is one
            of the best places in Buenos Aires to try regional Argentine dishes side by side. There
            is no single menu — each stand cooks its own specialty:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Empanadas:</strong> Look for hand-cut beef (<em>cortadas a cuchillo</em>),
              northern-style Tucumán or Salta empanadas, fried or baked in clay ovens.
            </li>
            <li>
              <strong>Locro, tamales &amp; humita:</strong> Traditional northwestern stews and
              corn-based dishes, especially popular in autumn, winter and spring.
            </li>
            <li>
              <strong>Parrilla &amp; choripán:</strong> Wood-fired grilled sausages, bondiola pork
              sandwiches and beef cuts cooked right on the street.
            </li>
            <li>
              <strong>Sweets &amp; regional goods:</strong> <em>Pastelitos</em> (fried quince or
              sweet-potato pastries), <em>tortas fritas</em>, homemade jams, cheeses and cured
              meats.
            </li>
          </ul>

          <figure className="my-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={FOTOS.sortija.src}
                alt="Ring hanging for the traditional corrida de sortija at Feria de Mataderos"
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 font-mono text-sm leading-relaxed text-carbon/80">
              Corrida de sortija on Av. Lisandro de la Torre. Photo: {FOTOS.sortija.author},{' '}
              {FOTOS.sortija.taken} ({FOTOS.sortija.license}).
            </figcaption>
          </figure>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            Folklore stage, dancing &amp; corrida de sortija
          </h2>
          <p>
            Throughout the afternoon, live bands play chacarera, zamba, chamamé and gato on the
            main stage while couples of all ages dance in the street in front of La Recova. On Av.
            Lisandro de la Torre you can also watch the <strong>corrida de sortija</strong>, a
            traditional equestrian skill game in which riders gallop down a sand track and try to
            spear a small suspended ring with a thin wooden pointer.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            Handicrafts &amp; practical tips
          </h2>
          <p>
            The <em>Paseo de Artesanías</em> features leatherwork, hand-woven ponchos, silver
            mate gourds and bombillas, knives, ceramics and regional textiles. Bring{' '}
            <strong>Argentine peso cash</strong>, wear comfortable shoes for cobblestone streets,
            and keep in mind that the fair closes for summer break during{' '}
            <strong>January and February</strong>.
          </p>
        </div>

        {/* Next guide CTA */}
        <div className="mt-10 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago">Keep exploring</p>
          <p className="mt-2 font-serif text-xl font-semibold">
            Combine the fair with Mataderos&apos; historic landmarks
          </p>
          <p className="mt-1.5 text-base text-carbon/85">
            La Recova, El Resero monument, Museo Criollo de los Corrales and historic pizzeria El
            Cedrón are all within walking distance.
          </p>
          <div className="mt-4">
            <Link
              href="/en/things-to-do"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>See the Sunday Itinerary</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Visible FAQ matching FAQPage JSON-LD */}
        <section
          className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
          aria-labelledby="fair-faq"
        >
          <h2 id="fair-faq" className="font-mono text-base text-chicago">
            Frequently asked questions
          </h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {FAIR_FAQS.map((faq) => (
              <div key={faq.question} className="py-4">
                <dt className="font-serif text-xl font-semibold leading-snug text-carbon">
                  {faq.question}
                </dt>
                <dd className="mt-2 text-lg leading-relaxed text-carbon/90">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Primary sources */}
        <section
          className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
          aria-labelledby="sources-heading"
        >
          <h2 id="sources-heading" className="font-mono text-base text-chicago">
            Primary sources
          </h2>
          <ul className="mt-4 space-y-2 text-base leading-snug">
            <li>
              <a
                href="https://buenosaires.gob.ar/cultura/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Feria de Mataderos — Official Ministry of Culture page (GCBA)
              </a>
            </li>
            <li>
              <a
                href="https://turismo.buenosaires.gob.ar/es/otros-establecimientos/feria-de-mataderos"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Feria de Mataderos — Buenos Aires Tourism Guide
              </a>
            </li>
          </ul>
        </section>
      </article>
    </EnFrame>
  );
}
