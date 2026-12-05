import { NextResponse } from 'next/server';
import { AGENDA_ITEMS } from '@/lib/agenda-data';
import { isRequestAdminAuthenticated } from '@/lib/admin-auth';
import { loadMergedRadarSources } from '@/lib/radar-server';
import {
  formatRadarSourceMarkdownRow,
  type RadarAccessMode,
  type RadarSource,
  type RadarSourceCategory
} from '@/lib/radar-sources';
import { normalizeEmprendedorSlug } from '@/lib/slugs';
import { getSupabaseWriteContext } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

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

const MATADEROS_KEYWORDS = [
  'mataderos',
  'el plata',
  'alberdi',
  'corrales',
  'glorias',
  'vantage',
  'larrazabal',
  'larrazábal',
  'salaberry',
  'dorrego',
  'macedonio',
  'chicago',
  'recova',
  'parque alberdi',
  'vecchia',
  'cultural de la republica',
  'cultural de la república',
  'naon',
  'naón'
];

function cleanText(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&aacute;/g, 'á')
    .replace(/&eacute;/g, 'é')
    .replace(/&iacute;/g, 'í')
    .replace(/&oacute;/g, 'ó')
    .replace(/&uacute;/g, 'ú')
    .replace(/&ntilde;/g, 'ñ')
    .replace(/&Aacute;/g, 'Á')
    .replace(/&Eacute;/g, 'É')
    .replace(/&Iacute;/g, 'Í')
    .replace(/&Oacute;/g, 'Ó')
    .replace(/&Uacute;/g, 'Ú')
    .replace(/&Ntilde;/g, 'Ñ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isSafePublicHttpUrl(rawUrl: string): { safe: boolean; parsed?: URL; reason?: string } {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { safe: false, reason: 'Solo se permiten URLs HTTP o HTTPS para relevar en vivo.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return { safe: false, reason: 'Destino de red interna no permitido.' };
    }
    return { safe: true, parsed };
  } catch {
    return { safe: false, reason: 'URL inválida.' };
  }
}

export async function GET() {
  if (!(await isRequestAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 401 });
  }

  const { sources, dbAvailable } = await loadMergedRadarSources();
  return NextResponse.json(
    { ok: true, sources, dbAvailable },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: Request) {
  if (!(await isRequestAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: 'JSON inválido.' }, { status: 400 });
  }

  const action = String(body.action ?? '');

  if (action === 'add_source') {
    const name = String(body.name ?? '').trim();
    const url = String(body.url ?? '').trim();
    const category = String(body.category ?? 'sede_barrial') as RadarSourceCategory;
    const accessMode = String(body.accessMode ?? 'http_public') as RadarAccessMode;
    const frequency = String(body.frequency ?? 'Semanal').trim() || 'Semanal';
    const coverageNotes = String(body.coverageNotes ?? '').trim();
    const editorialRule = String(body.editorialRule ?? '').trim() || undefined;
    const socialHandle = String(body.socialHandle ?? '').trim() || undefined;

    if (name.length < 2) {
      return NextResponse.json({ ok: false, error: 'Ingresá un nombre de fuente.' }, { status: 400 });
    }
    if (!/^(https?:\/\/|mailto:)/i.test(url)) {
      return NextResponse.json(
        { ok: false, error: 'La URL debe empezar con https://, http:// o mailto:.' },
        { status: 400 }
      );
    }
    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ ok: false, error: 'Categoría de fuente inválida.' }, { status: 400 });
    }
    if (coverageNotes.length < 4) {
      return NextResponse.json(
        { ok: false, error: 'Contá brevemente qué eventos o datos cubre esta fuente.' },
        { status: 400 }
      );
    }

    const resolvedAccessMode: RadarAccessMode = VALID_ACCESS_MODES.has(accessMode)
      ? accessMode
      : url.includes('instagram.com') || url.includes('facebook.com')
        ? 'meta_api_or_manual'
        : category === 'prensa_radar'
          ? 'radar_interno'
          : 'http_public';

    const slug = normalizeEmprendedorSlug(name) || `fuente-${Date.now()}`;
    const sourceObj: RadarSource = {
      id: `custom-${slug}`,
      slug,
      name,
      category,
      url,
      socialHandle,
      accessMode: resolvedAccessMode,
      frequency,
      coverageNotes,
      editorialRule,
      isActive: true,
      isCustom: true
    };

    const markdownRow = formatRadarSourceMarkdownRow(sourceObj);
    const cliCommand = `npm run radar:agenda -- --add --name="${name.replace(/"/g, '')}" --url="${url}" --category="${category}" --notes="${coverageNotes.replace(/"/g, '')}"`;

    let persistedToDb = false;
    const writeCtx = getSupabaseWriteContext();
    if (writeCtx?.isServiceRole) {
      try {
        const { data, error } = await writeCtx.client
          .from('radar_sources')
          .upsert(
            {
              slug,
              name,
              category,
              url,
              social_handle: socialHandle ?? null,
              access_mode: resolvedAccessMode,
              frequency,
              coverage_notes: coverageNotes,
              editorial_rule: editorialRule ?? null,
              is_active: true
            },
            { onConflict: 'slug' }
          )
          .select('*')
          .maybeSingle();

        if (!error && data) {
          persistedToDb = true;
          sourceObj.id = String(data.id);
        }
      } catch {
        // Fallback: devolvemos igualmente la fila Markdown y el comando CLI
      }
    }

    return NextResponse.json({
      ok: true,
      persistedToDb,
      source: sourceObj,
      markdownRow,
      cliCommand
    });
  }

  if (action === 'probe_source') {
    const url = String(body.url ?? '').trim();
    const slug = String(body.slug ?? '').trim();

    if (/instagram\.com|facebook\.com|fb\.com/i.test(url)) {
      return NextResponse.json({
        ok: true,
        probeStatus: 'meta_login_wall',
        message:
          'Instagram y Facebook redirigen a inicio de sesión en consultas sin API. Usá el espejo en ticketeras (Pogo/Passline/Alternativa) o conectá Meta Graph API (oEmbed / Business Discovery).',
        pageTitle: null,
        findings: []
      });
    }

    if (url.startsWith('mailto:')) {
      return NextResponse.json({
        ok: true,
        probeStatus: 'manual_channel',
        message: 'Canal por correo electrónico: revisar casilla o solicitar grilla mensual.',
        pageTitle: null,
        findings: []
      });
    }

    const safeCheck = isSafePublicHttpUrl(url);
    if (!safeCheck.safe) {
      return NextResponse.json(
        { ok: false, error: safeCheck.reason ?? 'URL no permitida.' },
        { status: 400 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7500);
    const existingLower = new Set(AGENDA_ITEMS.map((item) => item.title.toLowerCase()));

    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': 'MataderosAR-Radar/1.0 (+https://www.mataderos.ar/redaccion)',
          Accept: 'text/html,application/xhtml+xml'
        }
      });

      if (!res.ok) {
        return NextResponse.json({
          ok: true,
          probeStatus: `http_${res.status}`,
          message: `El sitio respondió HTTP ${res.status}.`,
          pageTitle: null,
          findings: []
        });
      }

      const html = await res.text();
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const pageTitle = titleMatch ? cleanText(titleMatch[1]) : null;

      const findings: Array<{ label: string; kind: 'event' | 'heading'; alreadyInAgenda: boolean }> = [];
      const seen = new Set<string>();

      for (const m of html.matchAll(
        /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      )) {
        try {
          const parsed = JSON.parse(m[1]);
          const list = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed?.['@graph'])
              ? parsed['@graph']
              : [parsed];
          for (const entry of list) {
            if (entry && (entry['@type'] === 'Event' || String(entry['@type']).includes('Event'))) {
              const name = cleanText(String(entry.name ?? ''));
              if (name && !seen.has(name.toLowerCase())) {
                seen.add(name.toLowerCase());
                findings.push({
                  label: entry.startDate ? `${name} (${String(entry.startDate).slice(0, 16)})` : name,
                  kind: 'event',
                  alreadyInAgenda: existingLower.has(name.toLowerCase())
                });
              }
            }
          }
        } catch {
          // Ignora bloques JSON-LD inválidos
        }
      }

      const headings: string[] = [];
      for (const m of html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)) {
        const text = cleanText(m[1]);
        if (text.length >= 6 && text.length <= 150 && !headings.includes(text)) {
          headings.push(text);
        }
        if (headings.length >= 16) break;
      }

      const relevantHeadings = headings.filter((h) => {
        const low = h.toLowerCase();
        return MATADEROS_KEYWORDS.some((kw) => low.includes(kw)) || /\b\d{1,2}\/\d{1,2}\b/.test(low);
      });

      for (const heading of (relevantHeadings.length > 0 ? relevantHeadings : headings.slice(0, 5)).slice(0, 6)) {
        if (!seen.has(heading.toLowerCase())) {
          seen.add(heading.toLowerCase());
          findings.push({
            label: heading,
            kind: 'heading',
            alreadyInAgenda: existingLower.has(heading.toLowerCase())
          });
        }
      }

      const writeCtx = getSupabaseWriteContext();
      if (writeCtx?.isServiceRole && slug) {
        try {
          await writeCtx.client
            .from('radar_sources')
            .update({
              last_checked_at: new Date().toISOString(),
              last_status: `OK ${res.status} (${findings.length} hallazgos)`
            })
            .eq('slug', slug);
        } catch {
          // Opcional si es fuente built-in sin fila en DB aún
        }
      }

      return NextResponse.json({
        ok: true,
        probeStatus: 'ok',
        message: `HTTP ${res.status} · ${findings.length} hallazgos extraídos.`,
        pageTitle,
        findings
      });
    } catch (error) {
      return NextResponse.json({
        ok: true,
        probeStatus: 'error',
        message:
          error instanceof Error && error.name === 'AbortError'
            ? 'Tiempo de espera agotado al consultar la fuente.'
            : 'No se pudo conectar con la fuente externa.',
        pageTitle: null,
        findings: []
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  return NextResponse.json({ ok: false, error: 'Acción desconocida.' }, { status: 400 });
}
