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
    `- Idioma: es-AR`,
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
    '## English Visitor Guides (for Buenos Aires tourists)',
    '',
    `- [Visit Mataderos, Buenos Aires](${portalUrl('/en')}): English visitor hub with next scheduled Sunday Fair date, quick facts and local guides.`,
    `- [Mataderos Weekend Agenda](${portalUrl('/en/agenda')}): curated weekend highlights and upcoming events in Mataderos with dates, admission details and Google Maps links.`,
    `- [Feria de Mataderos Complete Guide](${portalUrl('/en/fair')}): verified Sunday hours (March–December), rain cancellation rule, bus lines & taxi tips, regional Argentine food, folklore stage and corrida de sortija.`,
    `- [What to Do in Mataderos: Sunday Itinerary](${portalUrl('/en/things-to-do')}): La Recova, El Resero monument, Museo Criollo de los Corrales, El Cedrón pizzeria, Cine Teatro El Plata and Nueva Chicago.`,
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
