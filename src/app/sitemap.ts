import type { MetadataRoute } from 'next';
import { portalUrl } from '@/lib/contact';
import { canonicalEmprendedor } from '@/lib/emprendedores';
import {
  TOURIST_LANGS,
  guideHref,
  sitemapAlternatesForSection,
  type GuideSection
} from '@/lib/i18n/config';
import { NOTAS, canonicalNota } from '@/lib/notas';
import { getSupabaseClient } from '@/lib/supabase';

export const revalidate = 3600;

async function fetchPublishedSitemapEntries(): Promise<{
  businesses: Array<{ slug: string }>;
  emprendedores: Array<{ slug: string; verified_at?: string | null }>;
}> {
  const supabase = getSupabaseClient();
  if (!supabase) return { businesses: [], emprendedores: [] };

  try {
    const [bizRes, empRes] = await Promise.allSettled([
      supabase.from('businesses').select('slug').eq('has_subdomain', true),
      supabase.from('emprendedores').select('slug, verified_at').eq('status', 'verified')
    ]);

    const businesses =
      bizRes.status === 'fulfilled' && Array.isArray(bizRes.value.data)
        ? (bizRes.value.data as Array<{ slug: string }>).filter((b) => Boolean(b.slug))
        : [];

    const emprendedores =
      empRes.status === 'fulfilled' && Array.isArray(empRes.value.data)
        ? (empRes.value.data as Array<{ slug: string; verified_at?: string | null }>).filter((e) =>
            Boolean(e.slug)
          )
        : [];

    return { businesses, emprendedores };
  } catch {
    return { businesses: [], emprendedores: [] };
  }
}

const GUIDE_SECTIONS: Array<{
  section: GuideSection;
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
}> = [
  { section: 'home', changeFrequency: 'weekly', priority: 0.8 },
  { section: 'agenda', changeFrequency: 'weekly', priority: 0.8 },
  { section: 'fair', changeFrequency: 'weekly', priority: 0.8 },
  { section: 'things-to-do', changeFrequency: 'monthly', priority: 0.7 }
];

const NOTA_GUIDE_SECTION: Record<string, GuideSection> = {
  'feria-de-mataderos': 'fair',
  'que-hacer-en-mataderos': 'things-to-do'
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const newest = NOTAS[0]?.publishedAt ?? '2026-11-26';
  const { businesses, emprendedores } = await fetchPublishedSitemapEntries();

  const multilingualEntries: MetadataRoute.Sitemap = TOURIST_LANGS.flatMap((lang) =>
    GUIDE_SECTIONS.map(({ section, changeFrequency, priority }) => ({
      url: portalUrl(guideHref(lang, section)),
      lastModified: newest,
      changeFrequency,
      priority,
      alternates: {
        languages: sitemapAlternatesForSection(section)
      }
    }))
  );

  return [
    {
      url: portalUrl(),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 1,
      alternates: {
        languages: sitemapAlternatesForSection('home')
      }
    },
    {
      url: portalUrl('/directorio'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.9
    },
    {
      url: portalUrl('/agenda'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: sitemapAlternatesForSection('agenda')
      }
    },
    {
      url: portalUrl('/sumate'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.8
    },
    {
      url: portalUrl('/sumate/sponsors'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.7
    },
    {
      url: portalUrl('/emprendedores'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.7
    },
    {
      url: portalUrl('/notas'),
      lastModified: newest,
      changeFrequency: 'weekly',
      priority: 0.9
    },
    {
      url: portalUrl('/redaccion'),
      lastModified: newest,
      changeFrequency: 'monthly',
      priority: 0.7
    },
    ...multilingualEntries,
    ...businesses.map((biz) => ({
      url: portalUrl(`/comercio/${biz.slug}`),
      lastModified: newest,
      changeFrequency: 'weekly' as const,
      priority: 0.7
    })),
    ...emprendedores.map((emp) => ({
      url: canonicalEmprendedor(emp.slug),
      lastModified: emp.verified_at || newest,
      changeFrequency: 'weekly' as const,
      priority: 0.6
    })),
    ...NOTAS.map((nota) => {
      const section = NOTA_GUIDE_SECTION[nota.slug];
      return {
        url: canonicalNota(nota.slug),
        lastModified: nota.publishedAt,
        changeFrequency: 'monthly' as const,
        priority: nota.type === 'pilar' ? 0.8 : 0.6,
        ...(section ? { alternates: { languages: sitemapAlternatesForSection(section) } } : {})
      };
    })
  ];
}
