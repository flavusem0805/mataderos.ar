import { portalUrl } from '@/lib/contact';

export const TOURIST_LANGS = ['en', 'pt', 'fr', 'de', 'it', 'ja', 'ko'] as const;

export type TouristLang = (typeof TOURIST_LANGS)[number];
export type AnySiteLang = 'es' | TouristLang;
export type GuideSection = 'home' | 'agenda' | 'fair' | 'things-to-do';

export interface LangMeta {
  code: AnySiteLang;
  hrefLang: string;
  intlLocale: string;
  ogLocale: string;
  /** Native autonym (shown in switcher so any traveler instantly recognizes their language). */
  nativeName: string;
  /** Compact button label for mobile & desktop header trigger. */
  shortLabel: string;
  /** Short subtitle in the language itself shown inside the picker. */
  guideSubtitle: string;
  /** Soft dismissible banner text shown only when browser language matches on Spanish pages. */
  bannerPrompt?: string;
  bannerCta?: string;
  isCjk?: boolean;
}

export const SITE_LANGUAGES: Record<AnySiteLang, LangMeta> = {
  es: {
    code: 'es',
    hrefLang: 'es-AR',
    intlLocale: 'es-AR',
    ogLocale: 'es_AR',
    nativeName: 'Español (AR)',
    shortLabel: 'ES',
    guideSubtitle: 'Portal completo'
  },
  en: {
    code: 'en',
    hrefLang: 'en',
    intlLocale: 'en-US',
    ogLocale: 'en_US',
    nativeName: 'English',
    shortLabel: 'EN',
    guideSubtitle: 'Visitor Guide',
    bannerPrompt: 'Visiting Buenos Aires? Read our Mataderos local guide in English.',
    bannerCta: 'Open English guide'
  },
  pt: {
    code: 'pt',
    hrefLang: 'pt',
    intlLocale: 'pt-BR',
    ogLocale: 'pt_BR',
    nativeName: 'Português',
    shortLabel: 'PT',
    guideSubtitle: 'Guia do Visitante',
    bannerPrompt: 'Visitando Buenos Aires? Veja o guia de Mataderos em português.',
    bannerCta: 'Ver em Português'
  },
  fr: {
    code: 'fr',
    hrefLang: 'fr',
    intlLocale: 'fr-FR',
    ogLocale: 'fr_FR',
    nativeName: 'Français',
    shortLabel: 'FR',
    guideSubtitle: 'Guide Visiteur',
    bannerPrompt: 'De passage à Buenos Aires ? Consultez le guide de Mataderos en français.',
    bannerCta: 'Voir en Français'
  },
  de: {
    code: 'de',
    hrefLang: 'de',
    intlLocale: 'de-DE',
    ogLocale: 'de_DE',
    nativeName: 'Deutsch',
    shortLabel: 'DE',
    guideSubtitle: 'Reiseführer',
    bannerPrompt: 'Zu Besuch in Buenos Aires? Lesen Sie unseren Mataderos-Guide auf Deutsch.',
    bannerCta: 'Auf Deutsch lesen'
  },
  it: {
    code: 'it',
    hrefLang: 'it',
    intlLocale: 'it-IT',
    ogLocale: 'it_IT',
    nativeName: 'Italiano',
    shortLabel: 'IT',
    guideSubtitle: 'Guida Turistica',
    bannerPrompt: 'In visita a Buenos Aires? Leggi la guida di Mataderos in italiano.',
    bannerCta: 'Apri in Italiano'
  },
  ja: {
    code: 'ja',
    hrefLang: 'ja',
    intlLocale: 'ja-JP',
    ogLocale: 'ja_JP',
    nativeName: '日本語',
    shortLabel: '日本語',
    guideSubtitle: '観光ガイド',
    bannerPrompt: 'ブエノスアイレス旅行中ですか？マタデロス観光ガイド（日本語）をご覧ください。',
    bannerCta: '日本語で見る',
    isCjk: true
  },
  ko: {
    code: 'ko',
    hrefLang: 'ko',
    intlLocale: 'ko-KR',
    ogLocale: 'ko_KR',
    nativeName: '한국어',
    shortLabel: '한국어',
    guideSubtitle: '여행 가이드',
    bannerPrompt: '부에노스아이레스 여행 중이신가요? 마타데로스 한국어 가이드를 확인하세요.',
    bannerCta: '한국어로 보기',
    isCjk: true
  }
};

export const ALL_SITE_LANGS: AnySiteLang[] = ['es', ...TOURIST_LANGS];

export function isTouristLang(value: string): value is TouristLang {
  return (TOURIST_LANGS as readonly string[]).includes(value);
}

export function esHrefForSection(section: GuideSection): string {
  switch (section) {
    case 'agenda':
      return '/agenda';
    case 'fair':
      return '/notas/feria-de-mataderos';
    case 'things-to-do':
      return '/notas/que-hacer-en-mataderos';
    case 'home':
    default:
      return '/';
  }
}

export function guideHref(lang: TouristLang, section: GuideSection): string {
  if (section === 'home') return `/${lang}`;
  return `/${lang}/${section}`;
}

export function hrefForLangAndSection(lang: AnySiteLang, section: GuideSection): string {
  return lang === 'es' ? esHrefForSection(section) : guideHref(lang, section);
}

/**
 * Resolves the active GuideSection from any pathname on the site so switching
 * language keeps visitors on the equivalent page (e.g. Feria -> Fair, Agenda -> Agenda).
 */
export function sectionFromPathname(pathname: string): GuideSection {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/agenda' || clean.startsWith('/agenda/')) return 'agenda';
  if (clean === '/notas/feria-de-mataderos' || clean === '/notas/feria-de-mataderos-domingo-6-diciembre-2026') {
    return 'fair';
  }
  if (clean === '/notas/que-hacer-en-mataderos') return 'things-to-do';

  const parts = clean.split('/').filter(Boolean);
  if (parts.length >= 1 && isTouristLang(parts[0])) {
    const sub = parts[1];
    if (sub === 'agenda') return 'agenda';
    if (sub === 'fair') return 'fair';
    if (sub === 'things-to-do') return 'things-to-do';
    return 'home';
  }

  return 'home';
}

export function langFromPathname(pathname: string): AnySiteLang {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts.length >= 1 && isTouristLang(parts[0])) return parts[0];
  return 'es';
}

/**
 * Complete bidirectional hreflang alternates map for all 8 supported languages + x-default.
 */
export function alternatesForSection(section: GuideSection): Record<string, string> {
  const esPath = esHrefForSection(section);
  const esUrl = esPath === '/' ? portalUrl() : portalUrl(esPath);
  const languages: Record<string, string> = {
    'es-AR': esUrl
  };
  for (const lang of TOURIST_LANGS) {
    languages[lang] = portalUrl(guideHref(lang, section));
  }
  languages['x-default'] = esUrl;
  return languages;
}

/**
 * Same map without x-default (for Next.js MetadataRoute.Sitemap alternates).
 */
export function sitemapAlternatesForSection(section: GuideSection): Record<string, string> {
  const esPath = esHrefForSection(section);
  const esUrl = esPath === '/' ? portalUrl() : portalUrl(esPath);
  const languages: Record<string, string> = {
    'es-AR': esUrl
  };
  for (const lang of TOURIST_LANGS) {
    languages[lang] = portalUrl(guideHref(lang, section));
  }
  return languages;
}

/**
 * Returns OpenGraph `og:locale:alternate` list excluding the active page locale.
 */
export function ogAlternateLocales(currentLang: AnySiteLang): string[] {
  return ALL_SITE_LANGS.filter((code) => code !== currentLang).map(
    (code) => SITE_LANGUAGES[code].ogLocale
  );
}
