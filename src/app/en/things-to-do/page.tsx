import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { EnFrame } from '@/components/en/EnFrame';
import { portalUrl } from '@/lib/contact';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';

export const revalidate = 3600;

const THINGS_FAQS = [
  {
    question: 'Is Mataderos worth visiting on a weekday or only on Sundays?',
    answer:
      'Sunday is by far the best day for visitors because of Feria de Mataderos, live folklore and the festive street atmosphere. On weekdays the fair is not running, though you can still see La Recova, El Resero monument, grab pizza at El Cedrón or check the evening schedule at Cine Teatro El Plata.'
  },
  {
    question: 'What is La Recova in Mataderos?',
    answer:
      'La Recova is the historic arched administration building of the former National Cattle Market, built between 1889 and 1901 and declared a National Historic Monument in 1979. Its tower houses a restored 19th-century French Prost Frères mechanical clock.'
  },
  {
    question: 'Where is the Museo Criollo de los Corrales?',
    answer:
      'The Museo Criollo de los Corrales is located inside La Recova at Av. de los Corrales 6436, right across from El Resero monument. Founded in 1964, it displays six rooms of gaucho heritage, local history and rural Argentine artifacts.'
  },
  {
    question: 'How much time should I budget for a Sunday in Mataderos?',
    answer:
      'Plan for half a day — roughly 4 to 5 hours including travel time from central Buenos Aires. Arriving around 11:30 lets you walk the historic district, visit the museum, have lunch at the fair or El Cedrón, and enjoy the afternoon music.'
  }
];

export const metadata: Metadata = {
  title: 'What to Do in Mataderos, Buenos Aires: Sunday Itinerary',
  description:
    'Half-day Sunday itinerary in Mataderos, Buenos Aires: Feria de Mataderos, La Recova, El Resero monument, Museo Criollo, El Cedrón, Cine Teatro El Plata and Nueva Chicago.',
  alternates: {
    canonical: portalUrl('/en/things-to-do'),
    languages: {
      'es-AR': portalUrl('/notas/que-hacer-en-mataderos'),
      en: portalUrl('/en/things-to-do'),
      'x-default': portalUrl('/notas/que-hacer-en-mataderos')
    }
  },
  openGraph: {
    title: 'What to Do in Mataderos, Buenos Aires · Sunday Itinerary & Landmarks',
    description:
      'Explore Mataderos beyond the stalls: La Recova, El Resero, Museo Criollo de los Corrales, El Cedrón pizzeria, Cine Teatro El Plata and Nueva Chicago.',
    url: portalUrl('/en/things-to-do'),
    siteName: PORTAL_SITE_NAME,
    locale: 'en_US',
    type: 'article',
    images: [
      {
        url: '/notas/frente-recova.jpg',
        width: 1200,
        height: 800,
        alt: 'La Recova historic arched facade in Mataderos, Buenos Aires'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'What to Do in Mataderos, Buenos Aires: Sunday Itinerary',
    description:
      'La Recova, El Resero, Museo Criollo, El Cedrón, Cine Teatro El Plata and Feria de Mataderos in one walkable Sunday plan.',
    images: ['/notas/frente-recova.jpg']
  }
};

export default function EnglishThingsToDoPage() {
  const pageUrl = portalUrl('/en/things-to-do');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: 'What to Do in Mataderos, Buenos Aires: Sunday Itinerary & Landmarks',
        description:
          'Half-day Sunday itinerary in Mataderos, Buenos Aires: La Recova, El Resero monument, Museo Criollo de los Corrales, Feria de Mataderos, El Cedrón and Cine Teatro El Plata.',
        inLanguage: 'en',
        datePublished: '2026-12-03T12:00:00-03:00',
        dateModified: '2026-12-03T12:00:00-03:00',
        mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
        image: [portalUrl(FOTOS.frente.src), portalUrl(FOTOS.resero.src)],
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
        mainEntity: THINGS_FAQS.map((faq) => ({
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
          { '@type': 'ListItem', position: 3, name: 'Things to Do', item: pageUrl }
        ]
      }
    ]
  };

  return (
    <EnFrame activePath="/en/things-to-do" esHref="/notas/que-hacer-en-mataderos">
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
          <span className="text-carbon">Things to Do</span>
        </nav>

        <p className="mt-6 font-mono text-sm uppercase tracking-wider text-chicago">
          Neighborhood Itinerary · Buenos Aires
        </p>
        <h1 className="mt-2 max-w-[22ch] font-serif text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05]">
          What to Do in Mataderos: Sunday Itinerary &amp; Historic Landmarks
        </h1>
        <p className="mt-4 max-w-[68ch] font-serif text-xl italic leading-snug sm:text-2xl">
          How to combine the Sunday fair with La Recova, El Resero monument, the Criollo Museum,
          classic neighborhood pizza and Buenos Aires&apos; southwest cultural corridors.
        </p>

        <figure className="mt-8 min-w-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
            <Image
              src={FOTOS.frente.src}
              alt="La Recova historic arched building in Mataderos, Buenos Aires"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 max-w-[75ch] font-mono text-sm leading-relaxed text-carbon/80">
            La Recova, former administration of the National Cattle Market. Photo:{' '}
            {FOTOS.frente.author}, {FOTOS.frente.taken} ({FOTOS.frente.license}).
          </figcaption>
        </figure>

        {/* Suggested Sunday timeline */}
        <aside
          aria-label="Suggested Sunday order"
          className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6"
        >
          <h2 className="font-mono text-base text-chicago">Suggested Sunday order</h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">11:30 – 12:15</dt>
              <dd className="sm:col-span-8">
                Arrive at La Recova, see the tower clock, El Resero monument and Museo Criollo
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">12:30 – 14:00</dt>
              <dd className="sm:col-span-8">
                Browse the handicraft stalls and eat at the Feria de Mataderos food court
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">14:30 – 16:30</dt>
              <dd className="sm:col-span-8">
                Watch live folklore dancing and the corrida de sortija on Av. Lisandro de la Torre
              </dd>
            </div>
            <div className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
              <dt className="font-semibold sm:col-span-4">Late afternoon</dt>
              <dd className="sm:col-span-8">
                Walk up to Av. Alberdi (El Cedrón pizzeria, Cine Teatro El Plata) or Av. Emilio
                Castro before heading back
              </dd>
            </div>
          </dl>
        </aside>

        <div className="mt-10 max-w-[68ch] space-y-5 text-lg leading-relaxed sm:text-xl">
          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            1. La Recova &amp; the Historic District (APH 21)
          </h2>
          <p>
            Mataderos grew around the <strong>Nuevo Matadero Público</strong>, whose cornerstone was
            laid in 1889. Its Italianate arched administration building — <strong>La Recova</strong>{' '}
            (built 1889–1901) — is a National Historic Monument protected under Buenos Aires
            Heritage District APH 21. Look up at the central tower: its 19th-century French{' '}
            <em>Prost Frères</em> mechanical clock was recently restored and chimes again over the
            newly renovated Av. de los Corrales boulevard.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            2. El Resero Monument &amp; Museo Criollo de los Corrales
          </h2>
          <p>
            Standing right in front of La Recova is <strong>El Resero</strong>, sculpted by Emilio
            Jacinto Sarniguet and inaugurated on May 26, 1934. Rather than a military general, it
            honors the working cattle drover on horseback who shaped the neighborhood&apos;s
            identity.
          </p>
          <p>
            Steps behind the monument, inside La Recova (Av. de los Corrales 6436), sits the{' '}
            <strong>Museo Criollo de los Corrales</strong>, open since July 9, 1964. Six compact
            rooms display historic photographs, saddlery, a reconstructed pulpería (country tavern)
            and rural artifacts from the old cattle-market era.
          </p>

          <figure className="my-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={FOTOS.resero.src}
                alt="El Resero equestrian monument by Emilio Sarniguet in Mataderos"
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
                style={{ objectPosition: FOTOS.resero.objectPosition ?? '50% 10%' }}
              />
            </div>
            <figcaption className="mt-2 font-mono text-sm leading-relaxed text-carbon/80">
              El Resero monument by Emilio Sarniguet. Photo: {FOTOS.resero.author},{' '}
              {FOTOS.resero.taken} ({FOTOS.resero.license}).
            </figcaption>
          </figure>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            3. Feria de Mataderos (Sundays, March–December)
          </h2>
          <p>
            Every Sunday from March through December (weather permitting), the historic crossing at
            Av. Lisandro de la Torre and Av. de los Corrales transforms into the{' '}
            <Link href="/en/fair" className="text-chicago underline underline-offset-4">
              Feria de Mataderos
            </Link>
            : regional food stands, folk music, street dancing, handicrafts and the equestrian{' '}
            <em>corrida de sortija</em>.
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            4. Av. Juan B. Alberdi: El Cedrón &amp; Cine Teatro El Plata
          </h2>
          <p>
            A short walk or quick ride away, <strong>Av. Juan B. Alberdi</strong> is the
            neighborhood&apos;s commercial spine. Two landmarks stand out:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>El Cedrón (Av. Alberdi 6100):</strong> A classic Buenos Aires corner pizzeria
              and neighborhood bar, ideal for a slice of <em>muzzarella</em> or <em>fugazzeta</em>{' '}
              and a vermouth after the fair.
            </li>
            <li>
              <strong>Cine Teatro El Plata (Av. Alberdi 5765):</strong> Originally opened in 1945
              and reopened in October 2021 as part of the Complejo Teatral de Buenos Aires, hosting
              plays, concerts and occasional free milongas.
            </li>
          </ul>

          <h2 className="pt-4 font-serif text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-tight">
            5. Av. Emilio Castro &amp; Club Atlético Nueva Chicago
          </h2>
          <p>
            If you want specialty coffee, ice cream or a relaxed dinner after the fair, head to the{' '}
            <strong>Av. Emilio Castro</strong> dining corridor in neighboring Barrio Naón. Football
            fans will also recognize Mataderos as the home of{' '}
            <strong>Club Atlético Nueva Chicago</strong> (Estadio República de Mataderos, Justo
            Suárez 6900), founded in 1911 and named after the neighborhood&apos;s early-20th-century
            nickname.
          </p>
        </div>

        {/* Fair guide CTA */}
        <div className="mt-10 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago">Next step</p>
          <p className="mt-2 font-serif text-xl font-semibold">
            Ready for Sunday? Check the Feria de Mataderos practical guide
          </p>
          <p className="mt-1.5 text-base text-carbon/85">
            Exact bus lines, rain policy, seasonal dates, food recommendations and next Sunday&apos;s
            verified schedule.
          </p>
          <div className="mt-4">
            <Link
              href="/en/fair"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>Open Feria de Mataderos Guide</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Visible FAQ */}
        <section
          className="mt-12 max-w-[68ch] border-t border-carbon/25 pt-6"
          aria-labelledby="things-faq"
        >
          <h2 id="things-faq" className="font-mono text-base text-chicago">
            Frequently asked questions
          </h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {THINGS_FAQS.map((faq) => (
              <div key={faq.question} className="py-4">
                <dt className="font-serif text-xl font-semibold leading-snug text-carbon">
                  {faq.question}
                </dt>
                <dd className="mt-2 text-lg leading-relaxed text-carbon/90">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </EnFrame>
  );
}
