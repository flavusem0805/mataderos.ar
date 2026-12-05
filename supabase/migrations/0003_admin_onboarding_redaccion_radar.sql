-- ============================================================================
-- Migración incremental 0003:
--   - Magic Link por WhatsApp + Reserva de subdominio en /sumate y /onboarding/[token]
--   - Buzón estructurado de Redacción Abierta (/redaccion -> /admin)
--   - Gestor de fuentes del Radar de Agenda (/admin + scripts/radar-agenda.mjs)
-- ============================================================================
-- Ejecutar DESPUÉS de `0001_emprendedores_y_sumate.sql` y `0002_produccion_mvp.sql`.
-- ============================================================================

-- 1. Ampliar `public.sumate_submissions` para onboarding guiado y reserva de dominio
alter table public.sumate_submissions
  add column if not exists onboarding_token text,
  add column if not exists domain_reserved_until timestamptz,
  add column if not exists client_notes text,
  add column if not exists onboarding_completed_at timestamptz;

create unique index if not exists idx_sumate_submissions_onboarding_token
  on public.sumate_submissions (onboarding_token)
  where onboarding_token is not null;

create index if not exists idx_sumate_submissions_reserved_until
  on public.sumate_submissions (domain_reserved_until);

-- Mantener `public.get_taken_slugs()` sincronizado (incluye dominios reservados en curso)
create or replace function public.get_taken_slugs()
returns table (slug text)
language sql
security definer
set search_path = public
as $$
  select lower(slug) as slug from public.reserved_slugs
  union
  select lower(slug) as slug from public.businesses where status <> 'archived'
  union
  select lower(slug) as slug from public.emprendedores where status <> 'rejected'
  union
  select lower(slug) as slug
  from public.sumate_submissions
  where status <> 'rejected'
    and (domain_reserved_until is null or domain_reserved_until >= now());
$$;

revoke all on function public.get_taken_slugs() from public;
grant execute on function public.get_taken_slugs() to anon, authenticated, service_role;

-- 2. Buzón estructurado de Redacción Abierta (sin Storage / archivos pesados)
create table if not exists public.redaccion_submissions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('evento', 'noticia')),
  title text not null,
  summary text not null,
  event_date_label text,
  location_or_zone text not null,
  access_or_price text,
  source_url text,
  contact_name text not null,
  contact_whatsapp text not null,
  contact_email text,
  has_media_to_share boolean not null default false,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'in_progress', 'published', 'discarded')),
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_redaccion_submissions_status
  on public.redaccion_submissions (status, created_at desc);

drop trigger if exists trg_redaccion_submissions_updated_at on public.redaccion_submissions;
create trigger trg_redaccion_submissions_updated_at
  before update on public.redaccion_submissions
  for each row execute function public.set_updated_at();

alter table public.redaccion_submissions enable row level security;

drop policy if exists "Envío público controlado de Redacción Abierta" on public.redaccion_submissions;
create policy "Envío público controlado de Redacción Abierta"
  on public.redaccion_submissions for insert
  with check (status = 'pending_review');

drop policy if exists "Gestión admin de Redacción Abierta" on public.redaccion_submissions;
create policy "Gestión admin de Redacción Abierta"
  on public.redaccion_submissions for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Catálogo dinámico de fuentes del Radar de Agenda
create table if not exists public.radar_sources (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug)),
  name text not null,
  category text not null
    check (category in ('cartelera_ticketera', 'gcba_oficial', 'sede_barrial', 'prensa_radar', 'red_social')),
  url text not null,
  social_handle text,
  access_mode text not null default 'http_public'
    check (access_mode in ('http_public', 'meta_api_or_manual', 'radar_interno')),
  frequency text not null default 'Semanal',
  coverage_notes text not null default '',
  editorial_rule text,
  is_active boolean not null default true,
  last_checked_at timestamptz,
  last_status text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_radar_sources_category
  on public.radar_sources (category, is_active);

drop trigger if exists trg_radar_sources_updated_at on public.radar_sources;
create trigger trg_radar_sources_updated_at
  before update on public.radar_sources
  for each row execute function public.set_updated_at();

alter table public.radar_sources enable row level security;

drop policy if exists "Gestión admin de fuentes Radar" on public.radar_sources;
create policy "Gestión admin de fuentes Radar"
  on public.radar_sources for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
