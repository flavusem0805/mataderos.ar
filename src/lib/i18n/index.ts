import type { AgendaItem } from '@/lib/agenda-data';
import { SITE_LANGUAGES, type TouristLang } from './config';
import { DE_DICT } from './dictionaries/de';
import { EN_DICT } from './dictionaries/en';
import { FR_DICT } from './dictionaries/fr';
import { IT_DICT } from './dictionaries/it';
import { JA_DICT } from './dictionaries/ja';
import { KO_DICT } from './dictionaries/ko';
import { PT_DICT } from './dictionaries/pt';
import type { GuideDictionary } from './types';

export * from './config';
export * from './types';

const DICTIONARIES: Record<TouristLang, GuideDictionary> = {
  en: EN_DICT,
  pt: PT_DICT,
  fr: FR_DICT,
  de: DE_DICT,
  it: IT_DICT,
  ja: JA_DICT,
  ko: KO_DICT
};

export function getGuideDictionary(lang: TouristLang): GuideDictionary {
  return DICTIONARIES[lang];
}

export function getLangMeta(lang: TouristLang) {
  return SITE_LANGUAGES[lang];
}

/**
 * Resolves localized title, description and admission label for agenda items across
 * all 7 tourist languages. Flagship recurring events use native copy from the
 * language dictionary; specific local concerts fall back cleanly to English / original.
 */
export function localizeAgendaItem(
  item: AgendaItem,
  lang: TouristLang
): { title: string; description?: string; priceLabel: string } {
  const dict = DICTIONARIES[lang];
  const c = dict.agenda.eventCopy;

  let title = item.titleEn ?? item.title;
  let description = item.descriptionEn;

  if (item.id === 'feria-mataderos-2026-12-06') {
    title = c.feriaDec6Title;
    description = c.feriaDec6Desc;
  } else if (item.id === 'feria-mataderos-2026-12-13') {
    title = c.feriaDec13Title;
    description = c.feriaDec13Desc;
  } else if (item.id === 'feria-mataderos-2026-12-20') {
    title = c.feriaDec20Title;
    description = c.feriaDec20Desc;
  } else if (item.venueId === 'parque-alberdi') {
    if (item.id === 'manualistas-alberdi-2026-12-08') {
      title = c.alberdiHolidayTitle;
    } else if (item.id === 'manualistas-alberdi-2026-12-27') {
      title = c.alberdiLastSundayTitle;
    } else {
      title = c.alberdiTitle;
    }
    description = c.alberdiDesc;
  } else if (item.venueId === 'macedonio') {
    title = c.macedonioTitle;
    description = c.macedonioDesc;
  } else if (item.id === 'lamadrid-fantasia-ruedas-2026-12-19') {
    title = c.lamadridTitle;
    description = c.lamadridDesc;
  }

  const priceLabel = item.isFree
    ? dict.agenda.freeAdmission
    : (item.priceLabelEn ?? item.priceLabel);

  return { title, description, priceLabel };
}
