import { PORTAL_EMAIL, portalUrl } from '@/lib/contact';
import { NOTAS, canonicalNota } from '@/lib/notas';

export const revalidate = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toRfc2822(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00-03:00`).toUTCString();
}

export async function GET() {
  const siteUrl = portalUrl();
  const feedUrl = portalUrl('/rss.xml');
  const lastBuildDate = NOTAS[0]?.publishedAt
    ? toRfc2822(NOTAS[0].publishedAt)
    : new Date().toUTCString();

  const itemsXml = NOTAS.map((nota) => {
    const link = canonicalNota(nota.slug);
    const pubDate = toRfc2822(nota.publishedAt);
    const imageUrl = nota.image ? portalUrl(nota.image.src) : portalUrl('/og-image.jpg');
    const mimeType = imageUrl.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

    return [
      '    <item>',
      `      <title>${escapeXml(nota.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <category>${escapeXml(nota.category)}</category>`,
      `      <description>${escapeXml(nota.description)}</description>`,
      `      <enclosure url="${escapeXml(imageUrl)}" length="0" type="${mimeType}" />`,
      '    </item>'
    ].join('\n');
  }).join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Mataderos.ar — Notas y actualidad del barrio</title>',
    `    <link>${escapeXml(siteUrl)}</link>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    '    <description>Actualidad, historia, feria, patrimonio y cultura de Mataderos, Comuna 9 (CABA), con fuentes verificadas.</description>',
    '    <language>es-AR</language>',
    `    <managingEditor>${escapeXml(PORTAL_EMAIL)} (Redacción Mataderos.ar)</managingEditor>`,
    `    <lastBuildDate>${lastBuildDate}</lastBuildDate>`,
    '    <image>',
    `      <url>${escapeXml(portalUrl('/icons/icon-192.png'))}</url>`,
    '      <title>Mataderos.ar</title>',
    `      <link>${escapeXml(siteUrl)}</link>`,
    '    </image>',
    itemsXml,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
}
