import { NextResponse } from 'next/server';
import { whatsappUrl } from '@/lib/contact';
import { normalizeWhatsappAr } from '@/lib/slugs';
import { getSupabaseWriteContext } from '@/lib/supabase';

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 8;
const ipHits = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

function isRateLimited(ip: string, now = Date.now()): boolean {
  const existing = ipHits.get(ip) ?? [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    const oldest = ipHits.keys().next().value;
    if (oldest) ipHits.delete(oldest);
  }
  return false;
}

interface RedaccionInput {
  kind?: string;
  title?: string;
  summary?: string;
  eventDateLabel?: string;
  locationOrZone?: string;
  accessOrPrice?: string;
  sourceUrl?: string;
  contactName?: string;
  contactWhatsapp?: string;
  contactEmail?: string;
  hasMediaToShare?: boolean;
  website?: string;
}

export async function POST(request: Request) {
  let body: RedaccionInput;
  try {
    body = (await request.json()) as RedaccionInput;
  } catch {
    return NextResponse.json({ ok: false, error: 'Formato JSON inválido.' }, { status: 400 });
  }

  // Honeypot anti-spam
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      mode: 'whatsapp_only',
      submissionId: null,
      whatsappHref: whatsappUrl('Hola Mataderos.ar, quiero acercar una propuesta editorial.')
    });
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Recibimos varios envíos seguidos. Escribinos directo por WhatsApp para pasarnos el dato.',
        whatsappHref: whatsappUrl('Hola Mataderos.ar, quiero enviar un evento o dato para la redacción.')
      },
      { status: 429 }
    );
  }

  const kind = body.kind === 'noticia' ? 'noticia' : 'evento';
  const title = String(body.title ?? '').trim().slice(0, 140);
  const summary = String(body.summary ?? '').trim().slice(0, 1200);
  const eventDateLabel = String(body.eventDateLabel ?? '').trim().slice(0, 100) || null;
  const locationOrZone = String(body.locationOrZone ?? '').trim().slice(0, 140);
  const accessOrPrice = String(body.accessOrPrice ?? '').trim().slice(0, 100) || null;
  const sourceUrl = String(body.sourceUrl ?? '').trim().slice(0, 300) || null;
  const contactName = String(body.contactName ?? '').trim().slice(0, 80);
  const contactWhatsapp = normalizeWhatsappAr(String(body.contactWhatsapp ?? ''));
  const rawEmail = String(body.contactEmail ?? '').trim().toLowerCase().slice(0, 120);
  const contactEmail = rawEmail.length > 0 ? rawEmail : null;
  const hasMediaToShare = Boolean(body.hasMediaToShare);

  const fieldErrors: Record<string, string> = {};
  if (title.length < 4) {
    fieldErrors.title = 'Ingresá un título claro (al menos 4 caracteres).';
  }
  if (summary.length < 12) {
    fieldErrors.summary = 'Contanos un poco más de qué se trata (mínimo 12 caracteres).';
  }
  if (locationOrZone.length < 3) {
    fieldErrors.locationOrZone = 'Indicá la dirección, club, plaza o esquina del barrio.';
  }
  if (kind === 'evento' && (!eventDateLabel || eventDateLabel.length < 3)) {
    fieldErrors.eventDateLabel = 'Indicá fecha y horario aproximado del evento.';
  }
  if (contactName.length < 2) {
    fieldErrors.contactName = 'Ingresá tu nombre o el de la institución.';
  }
  if (contactWhatsapp.length < 8) {
    fieldErrors.contactWhatsapp = 'Dejanos un WhatsApp válido por si necesitamos pedirte fotos o validar datos.';
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
    fieldErrors.contactEmail = 'Si dejás un mail, revisá que tenga formato válido.';
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    return NextResponse.json(
      { ok: false, error: firstError, fieldErrors },
      { status: 400 }
    );
  }

  const waLines = [
    kind === 'evento'
      ? `Hola Redacción Mataderos.ar! Envié un evento desde el formulario:`
      : `Hola Redacción Mataderos.ar! Envié un dato o noticia desde el formulario:`,
    `• Título: ${title}`,
    `• Lugar: ${locationOrZone}`,
    ...(eventDateLabel ? [`• Fecha / cuándo: ${eventDateLabel}`] : []),
    `• Contacto: ${contactName}`,
    ...(hasMediaToShare ? ['• Tengo fotos o flyer propio para adjuntar en este chat.'] : [])
  ];
  const whatsappHref = whatsappUrl(waLines.join('\n'));

  const writeCtx = getSupabaseWriteContext();
  if (writeCtx) {
    const row = {
      kind,
      title,
      summary,
      event_date_label: eventDateLabel,
      location_or_zone: locationOrZone,
      access_or_price: accessOrPrice,
      source_url: sourceUrl,
      contact_name: contactName,
      contact_whatsapp: contactWhatsapp,
      contact_email: contactEmail,
      has_media_to_share: hasMediaToShare,
      status: 'pending_review'
    };

    try {
      if (writeCtx.isServiceRole) {
        const res = await writeCtx.client
          .from('redaccion_submissions')
          .insert(row)
          .select('id')
          .maybeSingle();
        if (!res.error) {
          return NextResponse.json(
            {
              ok: true,
              mode: 'db',
              submissionId: res.data?.id ? String(res.data.id) : null,
              whatsappHref
            },
            { status: 201 }
          );
        }
      } else {
        const res = await writeCtx.client.from('redaccion_submissions').insert(row);
        if (!res.error) {
          return NextResponse.json(
            {
              ok: true,
              mode: 'db',
              submissionId: null,
              whatsappHref
            },
            { status: 201 }
          );
        }
      }
    } catch {
      // Fallback limpio a handoff por WhatsApp si la tabla aún no fue migrada
    }
  }

  return NextResponse.json({
    ok: true,
    mode: 'whatsapp_only',
    submissionId: null,
    whatsappHref
  });
}
