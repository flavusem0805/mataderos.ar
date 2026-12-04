#!/usr/bin/env node
/**
 * Envía URLs de Mataderos.ar a IndexNow (Bing, Copilot, ChatGPT Search, DuckDuckGo, Yandex).
 *
 * Uso:
 *   npm run seo:indexnow                                  # Envía todas las URLs del sitemap.xml en vivo
 *   npm run seo:indexnow -- https://www.mataderos.ar/agenda /notas/nueva-nota
 */

const HOST = 'www.mataderos.ar';
const KEY = 'f7bf49e59a7e82062150737fffb778d1';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function normalizeUrl(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return `https://${HOST}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

async function fetchSitemapUrls() {
  const res = await fetch(SITEMAP_URL, {
    headers: { 'User-Agent': 'Mataderos.ar-IndexNow/1.0' }
  });
  if (!res.ok) {
    throw new Error(`No se pudo leer ${SITEMAP_URL} (HTTP ${res.status})`);
  }
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

async function main() {
  const cliArgs = process.argv.slice(2).map(normalizeUrl).filter(Boolean);
  const urlList = cliArgs.length > 0 ? cliArgs : await fetchSitemapUrls();

  if (urlList.length === 0) {
    console.error('No hay URLs para enviar.');
    process.exit(1);
  }

  // Verificar que el archivo de clave esté publicado en producción
  const keyCheck = await fetch(KEY_LOCATION);
  const keyText = keyCheck.ok ? (await keyCheck.text()).trim() : '';
  if (!keyCheck.ok || keyText !== KEY) {
    console.error(
      `El archivo de clave aún no está disponible en ${KEY_LOCATION} (HTTP ${keyCheck.status}). Esperá a que termine el deploy en Vercel y volvé a ejecutar.`
    );
    process.exit(1);
  }

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload)
  });

  const body = await res.text();
  console.log(`IndexNow HTTP ${res.status} (${urlList.length} URLs enviadas)`);
  if (body) console.log(body);
  if (res.status !== 200 && res.status !== 202) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
