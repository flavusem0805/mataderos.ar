import { NextResponse } from 'next/server';
import {
  createSignedOnboardingToken,
  generateShortOnboardingToken,
  isRequestAdminAuthenticated
} from '@/lib/admin-auth';
import { whatsappUrl } from '@/lib/contact';
import {
  buildClientMagicLinkWhatsappHref,
  buildOnboardingUrl,
  checkSlugAvailabilityForToken
} from '@/lib/onboarding';
import { loadMergedRadarSources } from '@/lib/radar-server';
import {
  normalizeComercioSlug,
  normalizeEmprendedorSlug,
  normalizeWhatsappAr,
  publicAddressLabel,
  type SumateMode
} from '@/lib/slugs';
import { getSupabaseEnvDiagnostics, getSupabaseWriteContext } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export interface AdminSumateItem {
  id: string;
  mode: SumateMode;
  desiredPlan: string;
  displayName: string;
  slug: string;
  publicAddress: string;
  category: string;
  zoneOrFeria: string;
  addressOrPuesto: string;
  hoursSummary: string;
  tagline: string;
  whatsapp: string;
  instagram: string | null;
  status: string;
  reviewNote: string | null;
  clientNotes: string | null;
  domainReservedUntil: string | null;
  onboardingCompletedAt: string | null;
  onboardingToken: string;
  onboardingUrl: string;
  whatsappMagicLinkHref: string;
  createdAt: string;
}

export interface AdminRedaccionItem {
  id: string;
  kind: 'evento' | 'noticia';
  title: string;
  summary: string;
  eventDateLabel: string | null;
  locationOrZone: string;
  accessOrPrice: string | null;
  sourceUrl: string | null;
  contactName: string;
  contactWhatsapp: string;
  contactEmail: string | null;
  hasMediaToShare: boolean;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  contactWhatsappHref: string;
}

function buildRedaccionContactHref(row: {
  kind: string;
  title: string;
  contactName: string;
  contactWhatsapp: string;
  hasMedia: boolean;
}): string {
  const digits = normalizeWhatsappAr(row.contactWhatsapp);
  const msg = row.hasMedia
    ? `Hola ${row.contactName}! Te escribimos desde la redacción de Mataderos.ar por tu ${row.kind} "${row.title}". ¿Nos podés pasar por acá las fotos o el flyer que nos mencionaste?`
    : `Hola ${row.contactName}! Te escribimos desde la redacción de Mataderos.ar por tu ${row.kind} "${row.title}" para confirmar algunos datos antes de publicarlo.`;

  if (!digits || digits.length < 8) {
    return whatsappUrl(msg);
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

function mapAdminSubmission(row: Record<string, unknown>): AdminSumateItem {
  const payload =
    row.payload && typeof row.payload === 'object'
      ? (row.payload as Record<string, unknown>)
      : {};
  const id = String(row.id ?? '');
  const mode: SumateMode = row.mode === 'emprendedor' ? 'emprendedor' : 'comercio';
  const displayName = String(row.display_name ?? '');
  const slug = String(row.slug ?? '');
  const category = String(row.category ?? '');
  const zoneOrFeria = String(row.zone_or_feria ?? 'Mataderos · Comuna 9');
  const addressOrPuesto = String(row.address_or_puesto ?? '');
  const hoursSummary = String(row.hours_summary ?? '');
  const tagline = String(row.tagline ?? '');
  const whatsapp = String(row.whatsapp ?? '');
  const instagram = row.instagram ? String(row.instagram) : null;
  const clientNotes =
    (typeof row.client_notes === 'string' && row.client_notes) ||
    (typeof payload.clientNotes === 'string' ? payload.clientNotes : null);

  const dbToken =
    (typeof row.onboarding_token === 'string' && row.onboarding_token) ||
    (typeof payload.onboardingToken === 'string' && payload.onboardingToken) ||
    null;

  const onboardingToken =
    dbToken ||
    createSignedOnboardingToken({
      id,
      mode,
      desiredPlan: String(row.desired_plan ?? 'primera_ronda'),
      displayName,
      slug,
      category,
      zoneOrFeria,
      addressOrPuesto,
      hoursSummary,
      tagline,
      whatsapp,
      instagram: instagram ?? undefined,
      clientNotes: clientNotes ?? undefined
    });

  const onboardingUrl = buildOnboardingUrl(onboardingToken);
  const whatsappMagicLinkHref = buildClientMagicLinkWhatsappHref({
    clientWhatsapp: whatsapp,
    displayName,
    slug,
    mode,
    onboardingUrl
  });

  return {
    id,
    mode,
    desiredPlan: String(row.desired_plan ?? 'primera_ronda'),
    displayName,
    slug,
    publicAddress: publicAddressLabel(slug, mode),
    category,
    zoneOrFeria,
    addressOrPuesto,
    hoursSummary,
    tagline,
    whatsapp,
    instagram,
    status: String(row.status ?? 'pending_review'),
    reviewNote: row.review_note ? String(row.review_note) : null,
    clientNotes,
    domainReservedUntil:
      (typeof row.domain_reserved_until === 'string' && row.domain_reserved_until) ||
      (typeof payload.domainReservedUntil === 'string' ? payload.domainReservedUntil : null),
    onboardingCompletedAt:
      (typeof row.onboarding_completed_at === 'string' && row.onboarding_completed_at) ||
      (typeof payload.onboardingCompletedAt === 'string' ? payload.onboardingCompletedAt : null),
    onboardingToken,
    onboardingUrl,
    whatsappMagicLinkHref,
    createdAt: String(row.created_at ?? '')
  };
}

export async function GET() {
  if (!(await isRequestAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 401 });
  }

  const writeCtx = getSupabaseWriteContext();
  const envDiag = getSupabaseEnvDiagnostics();
  const radarData = await loadMergedRadarSources();

  const tablesAvailable = {
    sumateSubmissions: false,
    redaccionSubmissions: false,
    radarSources: radarData.dbAvailable,
    founderCohort: false
  };

  let submissions: AdminSumateItem[] = [];
  let redaccion: AdminRedaccionItem[] = [];
  let founderCohort = { cap: 50, granted: 0, closedAt: null as string | null };
  const warnings: string[] = [];

  if (!writeCtx?.isServiceRole) {
    warnings.push(
      'Falta SUPABASE_SECRET_KEY (service role) en el entorno: el panel muestra fuentes del Radar en modo repo y permite generar Magic Links firmados, pero no leer tablas privadas.'
    );
  } else {
    const [sumateRes, redRes, cohortRes] = await Promise.allSettled([
      writeCtx.client
        .from('sumate_submissions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      writeCtx.client
        .from('redaccion_submissions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100),
      writeCtx.client.from('founder_cohort').select('*').eq('id', 1).maybeSingle()
    ]);

    if (sumateRes.status === 'fulfilled') {
      if (!sumateRes.value.error && Array.isArray(sumateRes.value.data)) {
        tablesAvailable.sumateSubmissions = true;
        submissions = (sumateRes.value.data as Record<string, unknown>[]).map(mapAdminSubmission);
      } else if (sumateRes.value.error) {
        warnings.push(`sumate_submissions: ${sumateRes.value.error.message}`);
      }
    }

    if (redRes.status === 'fulfilled') {
      if (!redRes.value.error && Array.isArray(redRes.value.data)) {
        tablesAvailable.redaccionSubmissions = true;
        redaccion = (redRes.value.data as Record<string, unknown>[]).map((row) => {
          const kind = row.kind === 'noticia' ? 'noticia' : 'evento';
          const title = String(row.title ?? '');
          const contactName = String(row.contact_name ?? '');
          const contactWhatsapp = String(row.contact_whatsapp ?? '');
          const hasMediaToShare = Boolean(row.has_media_to_share);
          return {
            id: String(row.id ?? ''),
            kind,
            title,
            summary: String(row.summary ?? ''),
            eventDateLabel: row.event_date_label ? String(row.event_date_label) : null,
            locationOrZone: String(row.location_or_zone ?? ''),
            accessOrPrice: row.access_or_price ? String(row.access_or_price) : null,
            sourceUrl: row.source_url ? String(row.source_url) : null,
            contactName,
            contactWhatsapp,
            contactEmail: row.contact_email ? String(row.contact_email) : null,
            hasMediaToShare,
            status: String(row.status ?? 'pending_review'),
            reviewNote: row.review_note ? String(row.review_note) : null,
            createdAt: String(row.created_at ?? ''),
            contactWhatsappHref: buildRedaccionContactHref({
              kind,
              title,
              contactName,
              contactWhatsapp,
              hasMedia: hasMediaToShare
            })
          };
        });
      } else if (redRes.value.error) {
        warnings.push(
          `redaccion_submissions aún no migrada (${redRes.value.error.message}). Ejecutá supabase/migrations/0003_admin_onboarding_redaccion_radar.sql en Supabase.`
        );
      }
    }

    if (cohortRes.status === 'fulfilled' && !cohortRes.value.error && cohortRes.value.data) {
      tablesAvailable.founderCohort = true;
      founderCohort = {
        cap: Number(cohortRes.value.data.cap ?? 50),
        granted: Number(cohortRes.value.data.granted ?? 0),
        closedAt: cohortRes.value.data.closed_at ? String(cohortRes.value.data.closed_at) : null
      };
    }
  }

  return NextResponse.json(
    {
      ok: true,
      diagnostics: {
        ...envDiag,
        hasServiceRole: Boolean(writeCtx?.isServiceRole),
        tablesAvailable
      },
      warnings,
      founderCohort,
      submissions,
      redaccion,
      radarSources: radarData.sources
    },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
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
  const writeCtx = getSupabaseWriteContext();

  if (action === 'create_magic_link') {
    const mode: SumateMode = body.mode === 'emprendedor' ? 'emprendedor' : 'comercio';
    const displayName = String(body.displayName ?? '').trim().slice(0, 80);
    const category = String(body.category ?? '').trim().slice(0, 60) || 'Comercio del barrio';
    const zoneOrFeria =
      String(body.zoneOrFeria ?? '').trim().slice(0, 80) || 'Mataderos · Comuna 9';
    const addressOrPuesto = String(body.addressOrPuesto ?? zoneOrFeria).trim().slice(0, 120);
    const whatsapp = normalizeWhatsappAr(String(body.whatsapp ?? ''));
    const rawSlugInput = String(body.desiredSlug ?? '').trim();
    const tagline =
      String(body.tagline ?? '').trim().slice(0, 240) ||
      'Acceso directo para completar tu página en Mataderos.ar.';

    if (displayName.length < 2) {
      return NextResponse.json(
        { ok: false, error: 'Ingresá el nombre del comercio o emprendimiento.' },
        { status: 400 }
      );
    }

    const baseSlug =
      rawSlugInput ||
      (mode === 'comercio'
        ? normalizeComercioSlug(displayName)
        : normalizeEmprendedorSlug(displayName)) ||
      'proyecto';

    const slugCheck = await checkSlugAvailabilityForToken({
      rawSlug: baseSlug,
      mode
    });

    const chosenSlug = slugCheck.available
      ? slugCheck.slug
      : !rawSlugInput && slugCheck.suggestions.length > 0
        ? slugCheck.suggestions[0]
        : null;

    if (!chosenSlug) {
      return NextResponse.json(
        {
          ok: false,
          error: `El subdominio "${slugCheck.slug}" ya está tomado o reservado.${
            slugCheck.suggestions.length > 0
              ? ` Sugerencias libres: ${slugCheck.suggestions.join(', ')}.`
              : ''
          }`
        },
        { status: 400 }
      );
    }

    const shortToken = generateShortOnboardingToken();
    const reservedUntilIso = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
    const desiredPlan = mode === 'comercio' ? 'ficha_gratuita' : 'fundadores';

    const signedToken = createSignedOnboardingToken({
      mode,
      desiredPlan,
      displayName,
      slug: chosenSlug,
      category,
      zoneOrFeria,
      addressOrPuesto,
      hoursSummary: 'A coordinar por WhatsApp',
      tagline,
      whatsapp
    });

    let persistedToDb = false;
    let activeToken = signedToken;
    let createdItem: AdminSumateItem | null = null;

    if (writeCtx?.isServiceRole) {
      const baseRow = {
        mode,
        desired_plan: desiredPlan,
        display_name: displayName,
        slug: chosenSlug,
        category,
        zone_or_feria: zoneOrFeria,
        location_type: mode === 'emprendedor' ? 'feria_puesto' : null,
        address_or_puesto: addressOrPuesto,
        hours_summary: 'A coordinar por WhatsApp',
        tagline,
        whatsapp: whatsapp || '5491135605731',
        instagram: null,
        has_pdf_catalog: false,
        accepted_terms: true,
        payload: {
          kind: 'admin_invite',
          onboardingToken: shortToken,
          domainReservedUntil: reservedUntilIso
        },
        status: 'pending_review'
      };

      try {
        let insertRes = await writeCtx.client
          .from('sumate_submissions')
          .insert({
            ...baseRow,
            onboarding_token: shortToken,
            domain_reserved_until: reservedUntilIso
          })
          .select('*')
          .maybeSingle();

        if (
          insertRes.error &&
          /onboarding_token|domain_reserved_until/i.test(insertRes.error.message)
        ) {
          insertRes = await writeCtx.client
            .from('sumate_submissions')
            .insert(baseRow)
            .select('*')
            .maybeSingle();
        }

        if (!insertRes.error && insertRes.data) {
          persistedToDb = true;
          activeToken = shortToken;
          createdItem = mapAdminSubmission(insertRes.data as Record<string, unknown>);
        }
      } catch {
        // Fallback limpio a signedToken
      }
    }

    const onboardingUrl = buildOnboardingUrl(activeToken);
    const whatsappMagicLinkHref = buildClientMagicLinkWhatsappHref({
      clientWhatsapp: whatsapp,
      displayName,
      slug: chosenSlug,
      mode,
      onboardingUrl
    });

    return NextResponse.json({
      ok: true,
      persistedToDb,
      onboardingToken: activeToken,
      onboardingUrl,
      whatsappMagicLinkHref,
      publicAddress: publicAddressLabel(chosenSlug, mode),
      submission: createdItem
    });
  }

  if (action === 'update_submission_status') {
    if (!writeCtx?.isServiceRole) {
      return NextResponse.json(
        { ok: false, error: 'Se requiere SUPABASE_SECRET_KEY para actualizar registros.' },
        { status: 503 }
      );
    }

    const id = String(body.id ?? '').trim();
    const status = String(body.status ?? '').trim();
    const reviewNote = String(body.reviewNote ?? '').trim() || null;

    if (!id || !['pending_review', 'approved', 'rejected'].includes(status)) {
      return NextResponse.json({ ok: false, error: 'Datos inválidos para actualizar.' }, { status: 400 });
    }

    let res = await writeCtx.client
      .from('sumate_submissions')
      .update({
        status,
        review_note: reviewNote,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', id);

    if (res.error && /review_note|reviewed_at/i.test(res.error.message)) {
      res = await writeCtx.client.from('sumate_submissions').update({ status }).eq('id', id);
    }

    if (res.error) {
      return NextResponse.json({ ok: false, error: res.error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  if (action === 'update_redaccion_status') {
    if (!writeCtx?.isServiceRole) {
      return NextResponse.json(
        { ok: false, error: 'Se requiere SUPABASE_SECRET_KEY para actualizar registros.' },
        { status: 503 }
      );
    }

    const id = String(body.id ?? '').trim();
    const status = String(body.status ?? '').trim();
    const reviewNote = String(body.reviewNote ?? '').trim() || null;

    if (!id || !['pending_review', 'in_progress', 'published', 'discarded'].includes(status)) {
      return NextResponse.json({ ok: false, error: 'Estado editorial inválido.' }, { status: 400 });
    }

    const res = await writeCtx.client
      .from('redaccion_submissions')
      .update({ status, review_note: reviewNote })
      .eq('id', id);

    if (res.error) {
      return NextResponse.json({ ok: false, error: res.error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: false, error: 'Acción desconocida.' }, { status: 400 });
}
