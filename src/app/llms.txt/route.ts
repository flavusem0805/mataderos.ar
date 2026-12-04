import { agendaStatus, agendaTimestamps, formatBaShortDate, formatBaTime } from '@/lib/agenda';
import { PORTAL_EMAIL, portalUrl } from '@/lib/contact';
import { NOTAS, PILARES, canonicalNota, satelitesDe } from '@/lib/notas';
import { fetchAgendaItems } from '@/lib/supabase';

export const revalidate = 3600;

export async function GET() {
  const agendaItems = await fetchAgendaItems();
  const now = Date.now();

  const upcomingEvents = agendaItems
    .filter(
      (item) =>
        agendaStatus(item, now) !== 'past' &&
        item.highlightTag.trim().toLowerCase() !== 'a revisar'
    )
    .sort((a, b) => agendaTimestamps(a).startTs - agendaTimestamps(b).startTs)
    .slice(0, 15);

  const recentActualidad = NOTAS.filter((nota) => nota.type === 'actualidad').slice(0, 15);

  const lines: string[] = [
    '# Mataderos.ar',
    '',
    '> Portal editorial independiente, agenda verificada con fuente y guía de comercios y emprendedores del barrio de Mataderos, Comuna 9 (Ciudad Autónoma de Buenos Aires, Argentina).',
    '',
    `- Sitio oficial: ${portalUrl()}`,
    `- Cobertura: Mataderos y Comuna 9 (CABA, Argentina)`,
    `- Idiomas: es-AR (portal completo) + guías turísticas en en, pt, fr, de, it, ja, ko`,
    `- Criterios editoriales y envío de datos: ${portalUrl('/redaccion')}`,
    `- Feed RSS: ${portalUrl('/rss.xml')}`,
    `- Sitemap XML: ${portalUrl('/sitemap.xml')}`,
    `- Contacto editorial: ${PORTAL_EMAIL}`,
    '',
    '## Secciones principales',
    '',
    `- [Portada de Mataderos.ar](${portalUrl()}): novedades del barrio, próximos eventos del fin de semana y guías de Mataderos.`,
    `- [Agenda de Mataderos](${portalUrl('/agenda')}): cartelera fechada con fuente verificable (Feria de Mataderos, Cine Teatro El Plata, centros culturales, clubes, peñas y operativos gratuitos).`,
    `- [Notas del barrio](${portalUrl('/notas')}): actualidad, historia, feria, patrimonio y cultura con fuentes primarias documentadas.`,
    `- [Directorio de comercios y emprendedores](${portalUrl('/directorio')}): guía local filtrable por rubro, corredor (Av. Alberdi, Emilio Castro, Casco Histórico, Av. Eva Perón) y horario.`,
    `- [Emprendedores verificados](${portalUrl('/emprendedores')}): puestos de la Feria de Mataderos, artesanos y oficios del barrio.`,
    `- [Sumate a Mataderos.ar](${portalUrl('/sumate')}): convocatoria gratuita de Primera Ronda para emprendedores, feriantes y comercios locales.`,
    `- [Sponsors y pauta local](${portalUrl('/sumate/sponsors')}): formatos comerciales y patrocinios por corredor con independencia editorial.`,
    `- [Redacción abierta](${portalUrl('/redaccion')}): canal para enviar eventos o datos periodísticos con verificación previa.`,
    '',
    '## Multilingual Visitor Guides (for Buenos Aires tourists)',
    '',
    `- [English — Visit Mataderos](${portalUrl('/en')}): visitor hub, [Weekend Agenda](${portalUrl('/en/agenda')}), [Feria de Mataderos Guide](${portalUrl('/en/fair')}), [Things to Do](${portalUrl('/en/things-to-do')}).`,
    `- [Português — Visite Mataderos](${portalUrl('/pt')}): guia local, [Agenda do Finde](${portalUrl('/pt/agenda')}), [Guia da Feira](${portalUrl('/pt/fair')}), [O que Fazer](${portalUrl('/pt/things-to-do')}).`,
    `- [Français — Visiter Mataderos](${portalUrl('/fr')}): guide visiteur, [Agenda Week-end](${portalUrl('/fr/agenda')}), [Feria de Mataderos](${portalUrl('/fr/fair')}), [Que Faire](${portalUrl('/fr/things-to-do')}).`,
    `- [Deutsch — Mataderos besuchen](${portalUrl('/de')}): Reiseführer, [Wochenend-Agenda](${portalUrl('/de/agenda')}), [Feria de Mataderos](${portalUrl('/de/fair')}), [Sehenswertes](${portalUrl('/de/things-to-do')}).`,
    `- [Italiano — Visitare Mataderos](${portalUrl('/it')}): guida locale, [Agenda Weekend](${portalUrl('/it/agenda')}), [Feria de Mataderos](${portalUrl('/it/fair')}), [Cosa Fare](${portalUrl('/it/things-to-do')}).`,
    `- [日本語 — マタデロス観光ガイド](${portalUrl('/ja')}): 観光トップ, [週末イベント](${portalUrl('/ja/agenda')}), [フェリア完全ガイド](${portalUrl('/ja/fair')}), [日曜モデルコース](${portalUrl('/ja/things-to-do')}).`,
    `- [한국어 — 마타데로스 여행 가이드](${portalUrl('/ko')}): 여행 홈, [주말 일정](${portalUrl('/ko/agenda')}), [페리아 완벽 가이드](${portalUrl('/ko/fair')}), [일요일 추천 코스](${portalUrl('/ko/things-to-do')}).`,
    '',
    '## Guías troncales del barrio',
    ''
  ];

  for (const pilar of PILARES) {
    lines.push(`- [${pilar.title}](${canonicalNota(pilar.slug)}): ${pilar.description}`);
  }

  if (upcomingEvents.length > 0) {
    lines.push('', '## Próximos eventos verificados en la Agenda', '');
    for (const item of upcomingEvents) {
      const { startTs } = agendaTimestamps(item);
      const dateStr = item.isMultiDay && item.dateBadge
        ? item.dateBadge
        : `${formatBaShortDate(startTs)} ${formatBaTime(startTs)} hs`;
      const access = item.isFree ? 'Entrada libre' : item.priceLabel;
      lines.push(
        `- [${item.title}](${portalUrl(`/agenda#${item.id}`)}) — ${dateStr} · ${item.venueName} (${item.place}) · ${access}`
      );
    }
  }

  if (recentActualidad.length > 0) {
    lines.push('', '## Actualidad reciente', '');
    for (const nota of recentActualidad) {
      lines.push(
        `- [${nota.title}](${canonicalNota(nota.slug)}) (${nota.publishedAt}): ${nota.description}`
      );
    }
  }

  lines.push('', '## Archivo temático por guía', '');
  for (const pilar of PILARES) {
    const sats = satelitesDe(pilar.slug);
    lines.push(`### ${pilar.category}`);
    lines.push(`- [${pilar.title}](${canonicalNota(pilar.slug)})`);
    for (const sat of sats) {
      lines.push(`- [${sat.title}](${canonicalNota(sat.slug)}): ${sat.description}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
}
