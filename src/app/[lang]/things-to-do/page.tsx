import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { GuideFrame } from '@/components/i18n/GuideFrame';
import { portalUrl } from '@/lib/contact';
import {
  TOURIST_LANGS,
  alternatesForSection,
  getGuideDictionary,
  getLangMeta,
  guideHref,
  isTouristLang,
  ogAlternateLocales
} from '@/lib/i18n';
import { FOTOS } from '@/lib/notas/media';
import { PORTAL_LOGO_JSON_LD, PORTAL_SITE_NAME } from '@/lib/seo';

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return TOURIST_LANGS.map((lang) => ({ lang }));
}

interface LangPageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!isTouristLang(lang)) return {};
  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
  const url = portalUrl(guideHref(lang, 'things-to-do'));

  return {
    title: dict.things.metaTitle,
    description: dict.things.metaDescription,
    alternates: {
      canonical: url,
      languages: alternatesForSection('things-to-do')
    },
    openGraph: {
      title: dict.things.ogTitle,
      description: dict.things.ogDescription,
      url,
      siteName: PORTAL_SITE_NAME,
      locale: meta.ogLocale,
      alternateLocale: ogAlternateLocales(lang),
      type: 'article',
      images: [
        {
          url: '/notas/frente-recova.jpg',
          width: 1200,
          height: 800,
          alt: 'La Recova, Mataderos, Buenos Aires'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.things.ogTitle,
      description: dict.things.ogDescription,
      images: ['/notas/frente-recova.jpg']
    }
  };
}

export default async function LocalizedThingsToDoPage({ params }: LangPageProps) {
  const { lang } = await params;
  if (!isTouristLang(lang)) notFound();

  const dict = getGuideDictionary(lang);
  const meta = getLangMeta(lang);
  const pageUrl = portalUrl(guideHref(lang, 'things-to-do'));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: dict.things.title,
        description: dict.things.metaDescription,
        inLanguage: meta.hrefLang,
        datePublished: '2026-12-03T12:00:00-03:00',
        dateModified: '2026-12-04T10:00:00-03:00',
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
        mainEntity: dict.things.faqs.map((faq) => ({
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
          {
            '@type': 'ListItem',
            position: 2,
            name: dict.frame.breadcrumbGuideName,
            item: portalUrl(guideHref(lang, 'home'))
          },
          { '@type': 'ListItem', position: 3, name: dict.things.breadcrumbCurrent, item: pageUrl }
        ]
      }
    ]
  };

  return (
    <GuideFrame lang={lang} section="things-to-do">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="editorial-container py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="font-mono text-base text-chicago">
          <Link href={guideHref(lang, 'home')} className="underline underline-offset-4">
            {dict.frame.footer.visit}
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-carbon">{dict.things.breadcrumbCurrent}</span>
        </nav>

        <p className="mt-6 font-mono text-sm uppercase tracking-wider text-chicago">
          {dict.things.eyebrow}
        </p>
        <h1
          className={`mt-2 max-w-[24ch] font-semibold leading-[1.1] ${
            meta.isCjk
              ? 'font-sans text-[clamp(1.75rem,4.2vw,2.85rem)]'
              : 'font-serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.05]'
          }`}
        >
          {dict.things.title}
        </h1>
        <p
          className={`mt-4 max-w-[68ch] ${
            meta.isCjk
              ? 'text-lg leading-relaxed text-carbon/90 sm:text-xl'
              : 'font-serif text-xl italic leading-snug sm:text-2xl'
          }`}
        >
          {dict.things.dek}
        </p>

        <figure className="mt-8 min-w-0">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
            <Image
              src={FOTOS.frente.src}
              alt="La Recova, Mataderos, Buenos Aires"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-2 max-w-[75ch] font-mono text-sm leading-relaxed text-carbon/80">
            {dict.things.heroCaptionPrefix}: {FOTOS.frente.author}, {FOTOS.frente.taken} (
            {FOTOS.frente.license}).
          </figcaption>
        </figure>

        {/* Suggested Sunday timeline */}
        <aside
          aria-label={dict.things.timelineTitle}
          className="mt-10 max-w-[68ch] border border-carbon bg-pampa-deep p-5 sm:p-6"
        >
          <h2 className="font-mono text-base text-chicago">{dict.things.timelineTitle}</h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {dict.things.timelineRows.map((row) => (
              <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-12 sm:gap-4">
                <dt className="font-semibold sm:col-span-4">{row.label}</dt>
                <dd className="sm:col-span-8">{row.value}</dd>
              </div>
            ))}
          </dl>
        </aside>

        <div className="mt-10 max-w-[68ch] space-y-5 text-lg leading-relaxed sm:text-xl">
          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.things.sections.s1Title}
          </h2>
          <p>{dict.things.sections.s1Body}</p>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.things.sections.s2Title}
          </h2>
          <p>{dict.things.sections.s2P1}</p>
          <p>{dict.things.sections.s2P2}</p>

          <figure className="my-8 min-w-0">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-carbon">
              <Image
                src={FOTOS.resero.src}
                alt="El Resero monument, Mataderos"
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
                style={{ objectPosition: FOTOS.resero.objectPosition ?? '50% 10%' }}
              />
            </div>
            <figcaption className="mt-2 font-mono text-sm leading-relaxed text-carbon/80">
              {dict.things.sections.reseroCaptionPrefix}: {FOTOS.resero.author},{' '}
              {FOTOS.resero.taken} ({FOTOS.resero.license}).
            </figcaption>
          </figure>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.things.sections.s3Title}
          </h2>
          <p>
            {dict.things.sections.s3BeforeLink}
            <Link
              href={guideHref(lang, 'fair')}
              className="text-chicago underline underline-offset-4"
            >
              {dict.things.sections.s3LinkText}
            </Link>
            {dict.things.sections.s3AfterLink}
          </p>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.things.sections.s4Title}
          </h2>
          <p>{dict.things.sections.s4Intro}</p>
          <ul className="list-disc space-y-2 pl-6">
            {dict.things.sections.s4Bullets.map((item) => (
              <li key={item.label}>
                <strong>{item.label}</strong> {item.text}
              </li>
            ))}
          </ul>

          <h2 className="pt-4 font-serif text-[clamp(1.5rem,3vw,2.1rem)] font-semibold leading-tight">
            {dict.things.sections.s5Title}
          </h2>
          <p>{dict.things.sections.s5Body}</p>
        </div>

        {/* Fair guide CTA */}
        <div className="mt-10 max-w-[68ch] border border-chicago/40 bg-pampa-surface p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-chicago">
            {dict.things.ctaEyebrow}
          </p>
          <p className="mt-2 font-serif text-xl font-semibold">{dict.things.ctaTitle}</p>
          <p className="mt-1.5 text-base text-carbon/85">{dict.things.ctaBody}</p>
          <div className="mt-4">
            <Link
              href={guideHref(lang, 'fair')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-semibold text-pampa color-field hover:bg-chicago-dark"
            >
              <span>{dict.things.ctaBtn}</span>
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
            {dict.things.faqTitle}
          </h2>
          <dl className="mt-4 divide-y divide-carbon/20">
            {dict.things.faqs.map((faq) => (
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
    </GuideFrame>
  );
}
