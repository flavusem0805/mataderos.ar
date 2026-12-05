#!/usr/bin/env node
/**
 * Radar semi-automatizado de Agenda de Mataderos.
 *
 * Modos de uso:
 * 1) Relevamiento de fuentes públicas HTTP y contraste contra src/lib/agenda-data.ts:
 *      npm run radar:agenda
 *      npm run radar:agenda -- --filter=pogo
 *
 * 2) Agregar una fuente nueva directamente a docs/fuentes-agenda-mataderos.md:
 *      npm run radar:agenda -- --add --name="Club Cárdenas" --url="https://..." --category="sede_barrial" --notes="Peñas y muestras en Av. Cárdenas"
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DOCS_PATH = path.join(ROOT_DIR, 'docs', 'fuentes-agenda-mataderos.md');
const AGENDA_PATH = path.join(ROOT_DIR, 'src', 'lib', 'agenda-data.ts');
const CACHE_DIR = path.join(ROOT_DIR, '.next', 'cache');
const CACHE_OUTPUT = path.join(CACHE_DIR, 'radar-latest.json');

const FETCH_TIMEOUT_MS = 8000;
const USER_AGENT = 'MataderosAR-Radar/1.0 (+https://www.mataderos.ar/redaccion)';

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

function parseCliArgs(argv) {
  const args = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const eqIndex = token.indexOf('=');
    if (eqIndex === -1) {
      args[token.slice(2)] = true;
    } else {
      const key = token.slice(2, eqIndex);
      const val = token.slice(eqIndex + 1).replace(/^['"]|['"]$/g, '');
      args[key] = val;
    }
  }
  return args;
}

function cleanText(raw) {
  return String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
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

function formatTodayEs() {
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(new Date());
}

function resolveSectionNumber(categoryOrSection) {
  const raw = String(categoryOrSection || '').trim().toLowerCase();
  if (raw === '1' || raw === 'prensa_radar' || raw === 'radar_interno') return '1';
  if (raw === '2' || raw === 'cartelera_ticketera' || raw === 'cartelera') return '2';
  if (raw === '3' || raw === 'gcba_oficial' || raw === 'gcba') return '3';
  if (raw === '4' || raw === 'sede_barrial' || raw === 'red_social' || raw === 'sede') return '4';
  return '4';
}

function escapeCell(value) {
  return String(value || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
}

function addSourceToMarkdown(args) {
  const name = String(args.name || '').trim();
  const url = String(args.url || '').trim();
  const notes = String(args.notes || '').trim();
  const freq = String(args.freq || args.frequency || 'Semanal').trim();
  const rule = String(
    args.rule || 'Solo detección interna. Verificar fecha, dirección en Mataderos y fuente primaria.'
  ).trim();
  const handle = String(args.handle || '').trim();
  const sectionNum = resolveSectionNumber(args.section || args.category);

  if (!name || !url || !notes) {
    console.error(
      'Uso: npm run radar:agenda -- --add --name="Nombre" --url="https://..." --category="cartelera_ticketera|gcba_oficial|sede_barrial|red_social|prensa_radar" --notes="Qué cubre"'
    );
    process.exit(1);
  }

  let md = fs.readFileSync(DOCS_PATH, 'utf8');
  if (md.includes(url)) {
    console.log(`La URL ${url} ya existe en docs/fuentes-agenda-mataderos.md.`);
    return;
  }

  let newRow = '';
  if (sectionNum === '1') {
    newRow = `| **${escapeCell(name)}** | ${escapeCell(url)} | ${escapeCell(notes)} | ${escapeCell(rule)} |`;
  } else if (sectionNum === '2') {
    newRow = `| **${escapeCell(name)}** | ${escapeCell(url)} | ${escapeCell(notes)} |`;
  } else if (sectionNum === '3') {
    newRow = `| **${escapeCell(name)}** | ${escapeCell(url)} | ${escapeCell(notes)} | ${escapeCell(freq)} |`;
  } else {
    const channel = handle ? `${escapeCell(url)} · ${escapeCell(handle)}` : escapeCell(url);
    newRow = `| **${escapeCell(name)}** | ${channel} | ${escapeCell(notes)} |`;
  }

  const lines = md.split('\n');
  const sectionPrefix = `## ${sectionNum}.`;
  let inTargetSection = false;
  let lastTableRowIdx = -1;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      if (inTargetSection) break;
      if (line.startsWith(sectionPrefix)) {
        inTargetSection = true;
      }
    } else if (inTargetSection && line.trim().startsWith('|')) {
      lastTableRowIdx = i;
    }
  }

  if (lastTableRowIdx === -1) {
    console.error(`No se encontró la tabla de la sección ${sectionNum} en docs/fuentes-agenda-mataderos.md.`);
    process.exit(1);
  }

  lines.splice(lastTableRowIdx + 1, 0, newRow);
  md = lines.join('\n').replace(
    /> Última revisión: \*\*[^*]+\*\*\./,
    `> Última revisión: **${formatTodayEs()}**.`
  );

  fs.writeFileSync(DOCS_PATH, md, 'utf8');
  console.log(`Fuente agregada a docs/fuentes-agenda-mataderos.md (sección ${sectionNum}):`);
  console.log(`  ${newRow}`);
  console.log(
    '\nRecordatorio: si querés que también quede fija en el build del panel /admin, sumala en src/lib/radar-sources.ts o cargala desde /admin.'
  );
}

function parseSourcesFromDocs() {
  const md = fs.readFileSync(DOCS_PATH, 'utf8');
  const lines = md.split('\n');
  const sources = [];
  let currentSection = '';

  for (const line of lines) {
    if (line.startsWith('## ')) {
      currentSection = line.replace(/^##\s*/, '').trim();
      continue;
    }
    if (!line.trim().startsWith('|') || line.includes('| --- |')) continue;
    const cols = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cols.length < 3) continue;
    if (/^(Medio|Plataforma|Organismo|Espacio)/i.test(cols[0])) continue;

    const name = cols[0].replace(/\*\*/g, '').trim();
    const channelCol = cols[1] || '';
    const urlMatch = line.match(/https?:\/\/[^\s)|>]+/g);
    const url = urlMatch ? urlMatch[0] : null;
    const hasSocialHandle = /(?:^|[\s`])@[a-z0-9._]+/i.test(channelCol);

    const isMetaWall = Boolean(
      (url &&
        (url.includes('instagram.com') ||
          url.includes('facebook.com') ||
          url.includes('fb.com'))) ||
        (!url && hasSocialHandle)
    );
    const isInternalRadar = currentSection.startsWith('1.');

    sources.push({
      section: currentSection,
      name,
      url: url || channelCol,
      hasHttpUrl: Boolean(url),
      isMetaWall,
      isInternalRadar
    });
  }

  return sources;
}

function parseExistingAgendaTitles() {
  const raw = fs.readFileSync(AGENDA_PATH, 'utf8');
  const titles = [];
  const matches = raw.matchAll(/title:\s*'([^']+)'/g);
  for (const m of matches) {
    titles.push(m[1]);
  }
  return titles;
}

function extractFindings(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch ? cleanText(titleMatch[1]) : '';

  const headings = [];
  for (const m of html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)) {
    const text = cleanText(m[1]);
    if (text.length >= 6 && text.length <= 160 && !headings.includes(text)) {
      headings.push(text);
    }
    if (headings.length >= 18) break;
  }

  // Extraer JSON-LD Event si el sitio lo expone
  const jsonLdEvents = [];
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      const items = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.['@graph'])
          ? parsed['@graph']
          : [parsed];
      for (const item of items) {
        if (item && (item['@type'] === 'Event' || String(item['@type']).includes('Event'))) {
          if (item.name) {
            jsonLdEvents.push({
              name: cleanText(item.name),
              startDate: item.startDate ? String(item.startDate) : null
            });
          }
        }
      }
    } catch {
      // Ignorar JSON-LD malformado en sitios externos
    }
  }

  const relevantHeadings = headings.filter((h) => {
    const lower = h.toLowerCase();
    return MATADEROS_KEYWORDS.some((kw) => lower.includes(kw)) || /\b\d{1,2}\/\d{1,2}\b/.test(lower);
  });

  return {
    pageTitle,
    jsonLdEvents: jsonLdEvents.slice(0, 8),
    relevantHeadings: (relevantHeadings.length > 0 ? relevantHeadings : headings.slice(0, 5)).slice(0, 8)
  };
}

async function probeSource(source) {
  if (source.isMetaWall) {
    return {
      ...source,
      status: 'meta_login_wall',
      httpStatus: null,
      note: 'Instagram/Facebook exige sesión o Meta Graph API; usar espejo público o revisión manual.'
    };
  }

  if (!source.hasHttpUrl) {
    return {
      ...source,
      status: 'direct_channel',
      httpStatus: null,
      note: `Canal directo / teléfono / mail (${source.url}).`
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(source.url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml'
      }
    });

    if (!res.ok) {
      return {
        ...source,
        status: 'http_error',
        httpStatus: res.status,
        note: `HTTP ${res.status}`
      };
    }

    const html = await res.text();
    const findings = extractFindings(html);
    return {
      ...source,
      status: 'ok',
      httpStatus: res.status,
      ...findings
    };
  } catch (error) {
    return {
      ...source,
      status: error?.name === 'AbortError' ? 'timeout' : 'unreachable',
      httpStatus: null,
      note: error instanceof Error ? error.message : 'Error de red'
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runSweep(args) {
  const allSources = parseSourcesFromDocs();
  const existingTitles = parseExistingAgendaTitles();
  const existingNormalized = new Set(existingTitles.map((t) => t.toLowerCase()));

  const filterTerm = typeof args.filter === 'string' ? args.filter.toLowerCase().trim() : '';
  const selected = filterTerm
    ? allSources.filter(
        (s) => s.name.toLowerCase().includes(filterTerm) || s.url.toLowerCase().includes(filterTerm)
      )
    : allSources;

  console.log(`\nRadar de Agenda Mataderos.ar · ${formatTodayEs()}`);
  console.log(`Fuentes catalogadas en docs/fuentes-agenda-mataderos.md: ${allSources.length}`);
  console.log(`Eventos cargados actualmente en AGENDA_ITEMS: ${existingTitles.length}`);
  if (filterTerm) {
    console.log(`Filtro activo: "${filterTerm}" (${selected.length} fuentes)`);
  }
  console.log('Consultando fuentes públicas...\n');

  const results = [];
  const BATCH_SIZE = 6;
  for (let i = 0; i < selected.length; i += BATCH_SIZE) {
    const batch = selected.slice(i, i + BATCH_SIZE);
    const settled = await Promise.all(batch.map((src) => probeSource(src)));
    results.push(...settled);
  }

  let okCount = 0;
  let metaCount = 0;
  let directCount = 0;
  let errCount = 0;

  for (const item of results) {
    if (item.status === 'ok') {
      okCount += 1;
      console.log(`[OK ${item.httpStatus}] ${item.name} (${item.url})`);
      if (item.pageTitle) console.log(`  Título: ${item.pageTitle}`);
      if (item.jsonLdEvents?.length > 0) {
        for (const ev of item.jsonLdEvents) {
          const already = existingNormalized.has(ev.name.toLowerCase()) ? ' [ya en agenda]' : ' [NUEVO candidato]';
          console.log(`  JSON-LD Event: ${ev.name}${ev.startDate ? ` (${ev.startDate})` : ''}${already}`);
        }
      }
      if (item.relevantHeadings?.length > 0) {
        console.log(`  Titulares detectados: ${item.relevantHeadings.slice(0, 4).join(' | ')}`);
      }
    } else if (item.status === 'meta_login_wall') {
      metaCount += 1;
      console.log(`[META/MANUAL] ${item.name} -> ${item.url}`);
    } else if (item.status === 'direct_channel') {
      directCount += 1;
      console.log(`[CANAL DIRECTO] ${item.name} -> ${item.url}`);
    } else {
      errCount += 1;
      console.log(`[AVISO ${item.status}] ${item.name} (${item.url}) -> ${item.note}`);
    }
  }

  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(
      CACHE_OUTPUT,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          summary: {
            total: results.length,
            ok: okCount,
            metaWall: metaCount,
            direct: directCount,
            errors: errCount
          },
          results
        },
        null,
        2
      ),
      'utf8'
    );
  } catch {
    // Si el sistema de archivos está restringido, continuamos igual
  }

  console.log(
    `\nResumen Radar: ${okCount} OK · ${metaCount} IG/FB (Meta API / manual) · ${directCount} canales directos · ${errCount} sin respuesta`
  );
  console.log('Para sumar una fuente nueva: npm run radar:agenda -- --add --name="..." --url="https://..." --category="cartelera_ticketera" --notes="..."');
}

const cliArgs = parseCliArgs(process.argv.slice(2));
if (cliArgs.add) {
  addSourceToMarkdown(cliArgs);
} else {
  await runSweep(cliArgs);
}
