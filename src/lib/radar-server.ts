import {
  RADAR_SOURCES,
  type RadarAccessMode,
  type RadarSource,
  type RadarSourceCategory
} from './radar-sources';
import { getSupabaseWriteContext } from './supabase';

const VALID_CATEGORIES = new Set<RadarSourceCategory>([
  'cartelera_ticketera',
  'gcba_oficial',
  'sede_barrial',
  'prensa_radar',
  'red_social'
]);

const VALID_ACCESS_MODES = new Set<RadarAccessMode>([
  'http_public',
  'meta_api_or_manual',
  'radar_interno'
]);

function mapDbRadarRow(row: Record<string, unknown>): RadarSource {
  return {
    id: String(row.id ?? row.slug ?? ''),
    slug: String(row.slug ?? ''),
    name: String(row.name ?? ''),
    category: (VALID_CATEGORIES.has(row.category as RadarSourceCategory)
      ? row.category
      : 'sede_barrial') as RadarSourceCategory,
    url: String(row.url ?? ''),
    socialHandle: row.social_handle ? String(row.social_handle) : undefined,
    accessMode: (VALID_ACCESS_MODES.has(row.access_mode as RadarAccessMode)
      ? row.access_mode
      : 'http_public') as RadarAccessMode,
    frequency: String(row.frequency ?? 'Semanal'),
    coverageNotes: String(row.coverage_notes ?? ''),
    editorialRule: row.editorial_rule ? String(row.editorial_rule) : undefined,
    isActive: row.is_active !== false,
    isCustom: true,
    lastCheckedAt: row.last_checked_at ? String(row.last_checked_at) : null,
    lastStatus: row.last_status ? String(row.last_status) : null
  };
}

export async function loadMergedRadarSources(): Promise<{
  sources: RadarSource[];
  dbAvailable: boolean;
}> {
  const writeCtx = getSupabaseWriteContext();
  const merged = new Map<string, RadarSource>();
  for (const item of RADAR_SOURCES) {
    merged.set(item.slug, { ...item });
  }

  let dbAvailable = false;
  if (writeCtx?.isServiceRole) {
    try {
      const { data, error } = await writeCtx.client
        .from('radar_sources')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        dbAvailable = true;
        for (const raw of data as Record<string, unknown>[]) {
          const mapped = mapDbRadarRow(raw);
          if (mapped.slug) {
            const builtin = merged.get(mapped.slug);
            merged.set(
              mapped.slug,
              builtin
                ? {
                    ...builtin,
                    ...mapped,
                    isCustom: false
                  }
                : mapped
            );
          }
        }
      }
    } catch {
      // Mantiene catálogo base del repositorio
    }
  }

  return {
    sources: Array.from(merged.values()),
    dbAvailable
  };
}
