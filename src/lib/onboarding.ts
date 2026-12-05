import {
  createSignedOnboardingToken,
  generateShortOnboardingToken,
  verifySignedOnboardingToken
} from './admin-auth';
import { portalUrl, whatsappUrl } from './contact';
import type { LocationType } from './emprendedores';
import {
  BUILT_IN_TAKEN_SLUGS,
  checkSlugAvailability,
  normalizeSlugByMode,
  normalizeWhatsappAr,
  publicAddressLabel,
  RESERVED_SLUGS,
  type SlugCheckResult,
  type SumateMode
} from './slugs';
import { fetchTakenSlugs, getSupabaseClient, getSupabaseWriteContext } from './supabase';

export interface OnboardingRecord {
  token: string;
  submissionId: string | null;
  mode: SumateMode;
  desiredPlan: string;
  displayName: string;
  slug: string;
  category: string;
  zoneOrFeria: string;
  locationType?: LocationType | null;
  addressOrPuesto: string;
  hoursSummary: string;
  tagline: string;
  whatsapp: string;
  contactEmail?: string;
  instagram?: string;
  clientNotes?: string;
  status: string;
  domainReservedUntil?: string | null;
  onboardingCompletedAt?: string | null;
  persistence: 'db' | 'signed_token';
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function mapSubmissionRow(row: Record<string, unknown>, fallbackToken: string): OnboardingRecord {
  const payload =
    row.payload && typeof row.payload === 'object'
      ? (row.payload as Record<string, unknown>)
      : {};
  const mode: SumateMode = row.mode === 'emprendedor' ? 'emprendedor' : 'comercio';
  const token =
    (typeof row.onboarding_token === 'string' && row.onboarding_token) ||
    (typeof payload.onboardingToken === 'string' && payload.onboardingToken) ||
    fallbackToken;

  return {
    token,
    submissionId: row.id ? String(row.id) : null,
    mode,
    desiredPlan: String(row.desired_plan ?? 'primera_ronda'),
    displayName: String(row.display_name ?? ''),
    slug: String(row.slug ?? ''),
    category: String(row.category ?? ''),
    zoneOrFeria: String(row.zone_or_feria ?? 'Mataderos · Comuna 9'),
    locationType: (row.location_type as LocationType | null) ?? null,
    addressOrPuesto: String(row.address_or_puesto ?? ''),
    hoursSummary: String(row.hours_summary ?? ''),
    tagline: String(row.tagline ?? ''),
    whatsapp: String(row.whatsapp ?? ''),
    contactEmail: row.contact_email ? String(row.contact_email) : undefined,
    instagram: row.instagram ? String(row.instagram) : undefined,
    clientNotes:
      (typeof row.client_notes === 'string' && row.client_notes) ||
      (typeof payload.clientNotes === 'string' ? payload.clientNotes : undefined),
    status: String(row.status ?? 'pending_review'),
    domainReservedUntil:
      (typeof row.domain_reserved_until === 'string' && row.domain_reserved_until) ||
      (typeof payload.domainReservedUntil === 'string' ? payload.domainReservedUntil : null),
    onboardingCompletedAt:
      (typeof row.onboarding_completed_at === 'string' && row.onboarding_completed_at) ||
      (typeof payload.onboardingCompletedAt === 'string' ? payload.onboardingCompletedAt : null),
    persistence: 'db'
  };
}

async function findSubmissionRowByToken(token: string): Promise<Record<string, unknown> | null> {
  const writeCtx = getSupabaseWriteContext();
  if (!writeCtx?.isServiceRole) return null;

  try {
    const byCol = await writeCtx.client
      .from('sumate_submissions')
      .select('*')
      .eq('onboarding_token', token)
      .maybeSingle();

    if (!byCol.error && byCol.data) {
      return byCol.data as Record<string, unknown>;
    }

    if (isUuid(token)) {
      const byId = await writeCtx.client
        .from('sumate_submissions')
        .select('*')
        .eq('id', token)
        .maybeSingle();
      if (!byId.error && byId.data) {
        return byId.data as Record<string, unknown>;
      }
    }

    // Compatibilidad si la migración 0003 aún no fue ejecutada
    const byPayload = await writeCtx.client
      .from('sumate_submissions')
      .select('*')
      .contains('payload', { onboardingToken: token })
      .maybeSingle();

    if (!byPayload.error && byPayload.data) {
      return byPayload.data as Record<string, unknown>;
    }
  } catch {
    return null;
  }

  return null;
}

export async function loadOnboardingByToken(rawToken: string): Promise<OnboardingRecord | null> {
  const token = decodeURIComponent(rawToken ?? '').trim();
  if (!token) return null;

  if (token.startsWith('s1.')) {
    const signed = verifySignedOnboardingToken(token);
    if (!signed) return null;

    if (signed.id) {
      const row = await findSubmissionRowByToken(signed.id);
      if (row) return mapSubmissionRow(row, token);
    }

    return {
      token,
      submissionId: signed.id ?? null,
      mode: signed.mode,
      desiredPlan: signed.desiredPlan ?? 'primera_ronda',
      displayName: signed.displayName,
      slug: signed.slug,
      category: signed.category,
      zoneOrFeria: signed.zoneOrFeria || 'Mataderos · Comuna 9',
      addressOrPuesto: signed.addressOrPuesto ?? '',
      hoursSummary: signed.hoursSummary ?? 'A coordinar',
      tagline: signed.tagline ?? '',
      whatsapp: signed.whatsapp,
      instagram: signed.instagram,
      clientNotes: signed.clientNotes,
      status: 'pending_review',
      domainReservedUntil: null,
      onboardingCompletedAt: null,
      persistence: 'signed_token'
    };
  }

  const row = await findSubmissionRowByToken(token);
  if (!row) return null;
  return mapSubmissionRow(row, token);
}

export async function checkSlugAvailabilityForToken(params: {
  rawSlug: string;
  mode: SumateMode;
  excludeToken?: string;
}): Promise<SlugCheckResult & { publicAddress: string; reservedBySelf: boolean }> {
  const { rawSlug, mode, excludeToken } = params;
  const normalizedCandidate = normalizeSlugByMode(rawSlug, mode);

  let ownSubmissionId: string | null = null;
  let ownSlug: string | null = null;

  if (excludeToken) {
    const existing = await loadOnboardingByToken(excludeToken);
    if (existing) {
      ownSubmissionId = existing.submissionId;
      ownSlug = existing.slug.toLowerCase();
    }
  }

  const writeCtx = getSupabaseWriteContext();
  const taken = new Set<string>(BUILT_IN_TAKEN_SLUGS);

  if (writeCtx?.isServiceRole) {
    try {
      const [reservedRes, bizRes, empRes, subRes] = await Promise.all([
        writeCtx.client.from('reserved_slugs').select('slug'),
        writeCtx.client.from('businesses').select('slug, status'),
        writeCtx.client.from('emprendedores').select('slug, status'),
        writeCtx.client
          .from('sumate_submissions')
          .select('id, slug, status, domain_reserved_until')
      ]);

      if (!reservedRes.error && Array.isArray(reservedRes.data)) {
        for (const r of reservedRes.data) {
          if (r.slug) taken.add(String(r.slug).toLowerCase());
        }
      }
      if (!bizRes.error && Array.isArray(bizRes.data)) {
        for (const b of bizRes.data) {
          if (b.slug && b.status !== 'archived') taken.add(String(b.slug).toLowerCase());
        }
      }
      if (!empRes.error && Array.isArray(empRes.data)) {
        for (const e of empRes.data) {
          if (e.slug && e.status !== 'rejected') taken.add(String(e.slug).toLowerCase());
        }
      }
      if (!subRes.error && Array.isArray(subRes.data)) {
        const nowMs = Date.now();
        for (const s of subRes.data) {
          if (ownSubmissionId && String(s.id) === ownSubmissionId) continue;
          if (s.status === 'rejected') continue;
          if (s.domain_reserved_until && Date.parse(String(s.domain_reserved_until)) < nowMs) {
            continue;
          }
          if (s.slug) taken.add(String(s.slug).toLowerCase());
        }
      }
    } catch {
      const fallback = await fetchTakenSlugs();
      for (const s of fallback) taken.add(s);
    }
  } else {
    const fallback = await fetchTakenSlugs();
    for (const s of fallback) taken.add(s);

    // En modo token firmado sin service_role, verificamos si el propio slug no pertenece a comercios/emprendedores
    if (ownSlug && normalizedCandidate && normalizedCandidate === ownSlug) {
      const supabase = getSupabaseClient();
      let collidesBuiltIn =
        RESERVED_SLUGS.has(ownSlug) || BUILT_IN_TAKEN_SLUGS.includes(ownSlug);

      if (!collidesBuiltIn && supabase) {
        try {
          const [b, e] = await Promise.all([
            supabase.from('businesses').select('slug').eq('slug', ownSlug).maybeSingle(),
            supabase.from('emprendedores').select('slug').eq('slug', ownSlug).maybeSingle()
          ]);
          if (b.data || e.data) collidesBuiltIn = true;
        } catch {
          // Conservador
        }
      }

      if (!collidesBuiltIn) {
        taken.delete(ownSlug);
      }
    }
  }

  const check = checkSlugAvailability(rawSlug, Array.from(taken), mode);
  const reservedBySelf = Boolean(ownSlug && check.available && check.slug === ownSlug);

  return {
    ...check,
    publicAddress: publicAddressLabel(check.slug, mode),
    reservedBySelf
  };
}

export interface OnboardingPatchInput {
  mode?: SumateMode;
  displayName?: string;
  slug?: string;
  category?: string;
  zoneOrFeria?: string;
  addressOrPuesto?: string;
  hoursSummary?: string;
  tagline?: string;
  whatsapp?: string;
  instagram?: string;
  clientNotes?: string;
}

export async function saveOnboardingByToken(
  rawToken: string,
  patch: OnboardingPatchInput
): Promise<
  | {
      ok: true;
      record: OnboardingRecord;
      nextToken: string;
      publicAddress: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
      fieldErrors?: Record<string, string>;
    }
> {
  const existing = await loadOnboardingByToken(rawToken);
  if (!existing) {
    return {
      ok: false,
      status: 404,
      error: 'Este enlace mágico ya venció o no corresponde a una solicitud activa.'
    };
  }

  const mode: SumateMode =
    patch.mode === 'emprendedor' || patch.mode === 'comercio' ? patch.mode : existing.mode;
  const displayName = String(patch.displayName ?? existing.displayName).trim().slice(0, 80);
  const category = String(patch.category ?? existing.category).trim().slice(0, 60);
  const zoneOrFeria =
    String(patch.zoneOrFeria ?? existing.zoneOrFeria).trim().slice(0, 80) ||
    'Mataderos · Comuna 9';
  const addressOrPuesto = String(patch.addressOrPuesto ?? existing.addressOrPuesto)
    .trim()
    .slice(0, 140);
  const hoursSummary = String(patch.hoursSummary ?? existing.hoursSummary).trim().slice(0, 120);
  const tagline = String(patch.tagline ?? existing.tagline).trim().slice(0, 280);
  const whatsapp = normalizeWhatsappAr(String(patch.whatsapp ?? existing.whatsapp));
  const instagram = String(patch.instagram ?? existing.instagram ?? '').trim().slice(0, 100) || undefined;
  const clientNotes =
    String(patch.clientNotes ?? existing.clientNotes ?? '').trim().slice(0, 600) || undefined;

  const fieldErrors: Record<string, string> = {};
  if (displayName.length < 2) {
    fieldErrors.displayName = 'Ingresá un nombre comercial de al menos 2 caracteres.';
  }
  if (category.length < 2) {
    fieldErrors.category = 'Indicá tu rubro o actividad.';
  }
  if (addressOrPuesto.length < 3) {
    fieldErrors.addressOrPuesto =
      mode === 'comercio'
        ? 'Indicá la dirección o cuadra del local en Mataderos.'
        : 'Indicá puesto, feria o zona de entrega.';
  }
  if (hoursSummary.length < 3) {
    fieldErrors.hoursSummary = 'Indicá los días y horarios aproximados.';
  }
  if (tagline.length < 8) {
    fieldErrors.tagline = 'Contá en al menos 8 caracteres qué ofrecés al barrio.';
  }
  if (whatsapp.length < 8) {
    fieldErrors.whatsapp = 'Ingresá un WhatsApp válido con código de área.';
  }

  const slugInput = String(patch.slug ?? (existing.slug || displayName));
  const slugResult = await checkSlugAvailabilityForToken({
    rawSlug: slugInput,
    mode,
    excludeToken: rawToken
  });

  if (!slugResult.available) {
    fieldErrors.slug =
      slugResult.reason === 'reserved'
        ? 'Ese subdominio o dirección está reservado por el portal.'
        : slugResult.reason === 'taken'
          ? 'Ese nombre web ya fue elegido por otro comercio o emprendimiento.'
          : 'Elegí al menos 3 letras o números sin espacios.';
  }

  const firstError = Object.values(fieldErrors)[0];
  if (firstError) {
    return {
      ok: false,
      status: 400,
      error: firstError,
      fieldErrors
    };
  }

  const nowIso = new Date().toISOString();
  const reservedUntilIso = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const updatedRecord: OnboardingRecord = {
    ...existing,
    mode,
    displayName,
    slug: slugResult.slug,
    category,
    zoneOrFeria,
    addressOrPuesto,
    hoursSummary,
    tagline,
    whatsapp,
    instagram,
    clientNotes,
    domainReservedUntil: reservedUntilIso,
    onboardingCompletedAt: nowIso
  };

  const writeCtx = getSupabaseWriteContext();
  if (existing.submissionId && writeCtx?.isServiceRole) {
    const mergedPayload = {
      kind: 'onboarding_updated',
      onboardingToken: existing.token,
      clientNotes,
      domainReservedUntil: reservedUntilIso,
      onboardingCompletedAt: nowIso
    };

    try {
      const fullUpdate = await writeCtx.client
        .from('sumate_submissions')
        .update({
          mode,
          display_name: displayName,
          slug: slugResult.slug,
          category,
          zone_or_feria: zoneOrFeria,
          address_or_puesto: addressOrPuesto,
          hours_summary: hoursSummary,
          tagline,
          whatsapp,
          instagram: instagram ?? null,
          client_notes: clientNotes ?? null,
          domain_reserved_until: reservedUntilIso,
          onboarding_completed_at: nowIso,
          payload: mergedPayload
        })
        .eq('id', existing.submissionId);

      if (fullUpdate.error && /client_notes|domain_reserved_until|onboarding_completed_at/i.test(fullUpdate.error.message)) {
        await writeCtx.client
          .from('sumate_submissions')
          .update({
            mode,
            display_name: displayName,
            slug: slugResult.slug,
            category,
            zone_or_feria: zoneOrFeria,
            address_or_puesto: addressOrPuesto,
            hours_summary: hoursSummary,
            tagline,
            whatsapp,
            instagram: instagram ?? null,
            payload: mergedPayload
          })
          .eq('id', existing.submissionId);
      }
    } catch {
      // Sigue con respuesta válida si la base tuvo un corte transitorio
    }
  }

  const nextToken =
    existing.persistence === 'signed_token'
      ? createSignedOnboardingToken({
          id: existing.submissionId ?? undefined,
          mode,
          desiredPlan: existing.desiredPlan,
          displayName,
          slug: slugResult.slug,
          category,
          zoneOrFeria,
          addressOrPuesto,
          hoursSummary,
          tagline,
          whatsapp,
          instagram,
          clientNotes
        })
      : existing.token;

  updatedRecord.token = nextToken;

  return {
    ok: true,
    record: updatedRecord,
    nextToken,
    publicAddress: slugResult.publicAddress
  };
}

export function buildOnboardingUrl(token: string): string {
  return portalUrl(`/onboarding/${encodeURIComponent(token)}`);
}

export function buildClientMagicLinkWhatsappHref(params: {
  clientWhatsapp: string;
  displayName: string;
  slug: string;
  mode: SumateMode;
  onboardingUrl: string;
}): string {
  const digits = normalizeWhatsappAr(params.clientWhatsapp);
  const addr = publicAddressLabel(params.slug, params.mode);
  const message = [
    `Hola! Desde Mataderos.ar preparamos el acceso para ${params.displayName}.`,
    `Ya podés entrar a reservar tu dirección (${addr}), revisar los datos y dejarnos comentarios de diseño acá:`,
    params.onboardingUrl,
    'Cuando quieras lo terminamos juntos por acá.'
  ].join('\n\n');

  if (!digits || digits.length < 8) {
    return whatsappUrl(message);
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export { generateShortOnboardingToken };
