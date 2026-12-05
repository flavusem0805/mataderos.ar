'use client';

import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Camera,
  Check,
  Copy,
  Database,
  ExternalLink,
  Globe,
  Link2,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Sparkles,
  Users
} from 'lucide-react';
import type { AdminRedaccionItem, AdminSumateItem } from '@/app/api/admin/overview/route';
import {
  META_GRAPH_GUIDE,
  RADAR_ACCESS_LABELS,
  RADAR_CATEGORY_LABELS,
  type RadarSource,
  type RadarSourceCategory
} from '@/lib/radar-sources';
import type { SumateMode } from '@/lib/slugs';

interface AdminDashboardProps {
  initialConfigured: boolean;
  initialAuthenticated: boolean;
}

type AdminTab = 'radar' | 'clientes' | 'redaccion';

interface OverviewPayload {
  ok: boolean;
  diagnostics: {
    hasRawUrl: boolean;
    urlValid: boolean;
    hasRawPublicKey: boolean;
    publicKeyValid: boolean;
    hasRawSecretKey: boolean;
    secretKeyValid: boolean;
    hasServiceRole: boolean;
    tablesAvailable: {
      sumateSubmissions: boolean;
      redaccionSubmissions: boolean;
      radarSources: boolean;
      founderCohort: boolean;
    };
  };
  warnings: string[];
  founderCohort: { cap: number; granted: number; closedAt: string | null };
  submissions: AdminSumateItem[];
  redaccion: AdminRedaccionItem[];
  radarSources: RadarSource[];
}

interface ProbeOutcome {
  loading: boolean;
  probeStatus?: string;
  message?: string;
  pageTitle?: string | null;
  findings?: Array<{ label: string; kind: 'event' | 'heading'; alreadyInAgenda: boolean }>;
  error?: string;
}

const SUMATE_STATUS_LABELS: Record<string, string> = {
  pending_review: 'Pendiente',
  approved: 'Aprobado',
  rejected: 'Rechazado'
};

const REDACCION_STATUS_LABELS: Record<string, string> = {
  pending_review: 'Pendiente',
  in_progress: 'En revisión',
  published: 'Publicado',
  discarded: 'Descartado'
};

function formatDateShort(iso?: string | null): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Argentina/Buenos_Aires'
  }).format(parsed);
}

function buildAntigravityDraftBrief(item: AdminSumateItem): string {
  const folder = item.mode === 'comercio' ? `public/comercios/${item.slug}` : `public/emprendedores/${item.slug}`;
  return [
    `Armemos la página y el diseño a medida en Mataderos.ar para este cliente aprobado:`,
    `- Modalidad: ${item.mode === 'comercio' ? 'Comercio' : 'Emprendedor / Feriante'}`,
    `- Nombre: ${item.displayName}`,
    `- Subdominio reservado: https://${item.publicAddress} (slug: "${item.slug}")`,
    `- Rubro: ${item.category}`,
    `- Zona / Feria: ${item.zoneOrFeria}`,
    `- Dirección / Puesto: ${item.addressOrPuesto || item.zoneOrFeria}`,
    `- Horarios: ${item.hoursSummary}`,
    `- Propuesta: ${item.tagline}`,
    `- WhatsApp: +${item.whatsapp}`,
    ...(item.instagram ? [`- Instagram: ${item.instagram}`] : []),
    ...(item.clientNotes ? [`- Comentarios de diseño del cliente: ${item.clientNotes}`] : []),
    `- Carpeta sugerida para fotos optimizadas: ${folder}/`,
    `- Registro opcional de diseño a medida: src/components/comercios/custom-landings.tsx (CUSTOM_TENANT_LANDINGS['${item.slug}'])`
  ].join('\n');
}

export function AdminDashboard({
  initialConfigured,
  initialAuthenticated
}: AdminDashboardProps) {
  const [configured] = useState(initialConfigured);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('radar');
  const [loadingData, setLoadingData] = useState(false);
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Estado Tab 1: Radar
  const [radarSearch, setRadarSearch] = useState('');
  const [radarCategoryFilter, setRadarCategoryFilter] = useState<RadarSourceCategory | 'all'>('all');
  const [probeMap, setProbeMap] = useState<Record<string, ProbeOutcome>>({});
  const [showAddRadar, setShowAddRadar] = useState(false);
  const [newSrcName, setNewSrcName] = useState('');
  const [newSrcUrl, setNewSrcUrl] = useState('');
  const [newSrcCat, setNewSrcCat] = useState<RadarSourceCategory>('sede_barrial');
  const [newSrcHandle, setNewSrcHandle] = useState('');
  const [newSrcFreq, setNewSrcFreq] = useState('Semanal');
  const [newSrcNotes, setNewSrcNotes] = useState('');
  const [newSrcRule, setNewSrcRule] = useState('');
  const [addingRadar, setAddingRadar] = useState(false);
  const [addRadarResult, setAddRadarResult] = useState<{
    error?: string;
    markdownRow?: string;
    cliCommand?: string;
    persistedToDb?: boolean;
  } | null>(null);

  // Estado Tab 2: Magic Links y Clientes
  const [mlName, setMlName] = useState('');
  const [mlMode, setMlMode] = useState<SumateMode>('comercio');
  const [mlWhatsapp, setMlWhatsapp] = useState('');
  const [mlCategory, setMlCategory] = useState('');
  const [mlZone, setMlZone] = useState('Mataderos · Comuna 9');
  const [mlSlug, setMlSlug] = useState('');
  const [creatingMl, setCreatingMl] = useState(false);
  const [mlOutcome, setMlOutcome] = useState<{
    error?: string;
    onboardingUrl?: string;
    whatsappMagicLinkHref?: string;
    publicAddress?: string;
    persistedToDb?: boolean;
  } | null>(null);
  const [sumateFilter, setSumateFilter] = useState<string>('all');

  // Estado Tab 3: Redacción
  const [redaccionFilter, setRedaccionFilter] = useState<string>('all');

  const fetchOverview = useCallback(async () => {
    setLoadingData(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as OverviewPayload & { error?: string };
      if (!res.ok || !data.ok) {
        setLoadError(data.error ?? 'Error al cargar datos del panel.');
        return;
      }
      setOverview(data);
    } catch {
      setLoadError('No pudimos conectar con el panel de administración.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      void fetchOverview();
    }
  }, [authenticated, fetchOverview]);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2200);
    } catch {
      // Silencioso si el navegador bloquea clipboard
    }
  };

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error ?? 'No se pudo iniciar sesión.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('Error de red al validar la contraseña.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/session', { method: 'DELETE' });
    setAuthenticated(false);
    setOverview(null);
  };

  const handleProbeSource = async (source: RadarSource) => {
    setProbeMap((prev) => ({
      ...prev,
      [source.slug]: { loading: true }
    }));

    try {
      const res = await fetch('/api/admin/radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'probe_source',
          slug: source.slug,
          url: source.url
        })
      });
      const data = (await res.json()) as ProbeOutcome & { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setProbeMap((prev) => ({
          ...prev,
          [source.slug]: { loading: false, error: data.error ?? 'No se pudo consultar la URL.' }
        }));
        return;
      }
      setProbeMap((prev) => ({
        ...prev,
        [source.slug]: {
          loading: false,
          probeStatus: data.probeStatus,
          message: data.message,
          pageTitle: data.pageTitle,
          findings: data.findings ?? []
        }
      }));
    } catch {
      setProbeMap((prev) => ({
        ...prev,
        [source.slug]: { loading: false, error: 'Falla de conexión al relevar la fuente.' }
      }));
    }
  };

  const handleAddRadarSource = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAddingRadar(true);
    setAddRadarResult(null);

    try {
      const res = await fetch('/api/admin/radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_source',
          name: newSrcName,
          url: newSrcUrl,
          category: newSrcCat,
          socialHandle: newSrcHandle,
          frequency: newSrcFreq,
          coverageNotes: newSrcNotes,
          editorialRule: newSrcRule
        })
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        persistedToDb?: boolean;
        source?: RadarSource;
        markdownRow?: string;
        cliCommand?: string;
      };

      if (!res.ok || !data.ok) {
        setAddRadarResult({ error: data.error ?? 'No se pudo guardar la fuente.' });
        return;
      }

      setAddRadarResult({
        persistedToDb: data.persistedToDb,
        markdownRow: data.markdownRow,
        cliCommand: data.cliCommand
      });

      if (data.source) {
        setOverview((prev) =>
          prev
            ? {
                ...prev,
                radarSources: [data.source!, ...prev.radarSources.filter((s) => s.slug !== data.source!.slug)]
              }
            : prev
        );
      }
      setNewSrcName('');
      setNewSrcUrl('');
      setNewSrcHandle('');
      setNewSrcNotes('');
      setNewSrcRule('');
    } catch {
      setAddRadarResult({ error: 'Error de red al guardar la fuente.' });
    } finally {
      setAddingRadar(false);
    }
  };

  const handleCreateMagicLink = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCreatingMl(true);
    setMlOutcome(null);

    try {
      const res = await fetch('/api/admin/overview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_magic_link',
          displayName: mlName,
          mode: mlMode,
          whatsapp: mlWhatsapp,
          category: mlCategory,
          zoneOrFeria: mlZone,
          desiredSlug: mlSlug
        })
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        persistedToDb?: boolean;
        onboardingUrl?: string;
        whatsappMagicLinkHref?: string;
        publicAddress?: string;
        submission?: AdminSumateItem | null;
      };

      if (!res.ok || !data.ok) {
        setMlOutcome({ error: data.error ?? 'No pudimos generar el Magic Link.' });
        return;
      }

      setMlOutcome({
        persistedToDb: data.persistedToDb,
        onboardingUrl: data.onboardingUrl,
        whatsappMagicLinkHref: data.whatsappMagicLinkHref,
        publicAddress: data.publicAddress
      });

      if (data.submission) {
        setOverview((prev) =>
          prev ? { ...prev, submissions: [data.submission!, ...prev.submissions] } : prev
        );
      }

      setMlName('');
      setMlWhatsapp('');
      setMlSlug('');
    } catch {
      setMlOutcome({ error: 'Error de red al crear el acceso.' });
    } finally {
      setCreatingMl(false);
    }
  };

  const handleUpdateSumateStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_submission_status', id, status })
    });
    if (res.ok) {
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              submissions: prev.submissions.map((item) =>
                item.id === id ? { ...item, status } : item
              )
            }
          : prev
      );
    }
  };

  const handleUpdateRedaccionStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/overview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_redaccion_status', id, status })
    });
    if (res.ok) {
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              redaccion: prev.redaccion.map((item) =>
                item.id === id ? { ...item, status } : item
              )
            }
          : prev
      );
    }
  };

  const filteredRadar = useMemo(() => {
    const list = overview?.radarSources ?? [];
    const q = radarSearch.trim().toLowerCase();
    return list.filter((item) => {
      if (radarCategoryFilter !== 'all' && item.category !== radarCategoryFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.coverageNotes.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        (item.socialHandle ?? '').toLowerCase().includes(q)
      );
    });
  }, [overview?.radarSources, radarCategoryFilter, radarSearch]);

  const filteredSubmissions = useMemo(() => {
    const list = overview?.submissions ?? [];
    if (sumateFilter === 'all') return list;
    return list.filter((item) => item.status === sumateFilter);
  }, [overview?.submissions, sumateFilter]);

  const filteredRedaccion = useMemo(() => {
    const list = overview?.redaccion ?? [];
    if (redaccionFilter === 'all') return list;
    return list.filter((item) => item.status === redaccionFilter);
  }, [overview?.redaccion, redaccionFilter]);

  // Pantalla sin ADMIN_PASSWORD configurado
  if (!configured) {
    return (
      <section className="bg-pampa py-14">
        <div className="editorial-container max-w-2xl">
          <div className="border border-carbon bg-pampa-surface p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase text-ladrillo-dark">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Configuración inicial pendiente</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-semibold uppercase leading-none text-carbon">
              Panel de Administración Mataderos.ar
            </h1>
            <p className="mt-3 text-base leading-relaxed text-carbon/85">
              Para activar el acceso al panel necesitás definir la variable de entorno{' '}
              <code className="border border-carbon/20 bg-pampa px-1.5 py-0.5 font-mono text-sm">
                ADMIN_PASSWORD
              </code>{' '}
              en Vercel (Settings → Environment Variables) o en tu{' '}
              <code className="border border-carbon/20 bg-pampa px-1.5 py-0.5 font-mono text-sm">
                .env.local
              </code>{' '}
              con al menos 4 caracteres, y volver a desplegar.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Pantalla de login con clave maestra
  if (!authenticated) {
    return (
      <section className="bg-pampa py-14">
        <div className="editorial-container max-w-md">
          <div className="border border-carbon bg-pampa-surface p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Acceso interno · Mataderos.ar</span>
            </div>
            <h1 className="mt-2 font-display text-4xl font-semibold uppercase leading-none text-carbon">
              Panel Administrador
            </h1>
            <p className="mt-2 text-sm text-carbon/80">
              Ingresá tu clave maestra (<code>ADMIN_PASSWORD</code>) para gestionar el Radar de Agenda, Magic Links y el buzón de Redacción Abierta.
            </p>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label htmlFor="admin-password" className="block text-sm font-semibold text-carbon">
                  Contraseña maestra
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-4 text-base text-carbon"
                />
              </div>

              {authError && (
                <p role="alert" className="border border-ladrillo bg-pampa p-3 text-sm text-ladrillo-dark">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] bg-chicago px-5 text-base font-semibold text-pampa hover:bg-chicago-dark disabled:opacity-60"
              >
                {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Entrar al panel</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-pampa pb-16">
      {/* Cabecera Admin */}
      <section data-surface="dark" className="border-b-4 border-chicago bg-carbon text-pampa">
        <div className="editorial-container py-6 sm:py-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-pampa/75">
                Mesa operativa · Mataderos.ar
              </p>
              <h1 className="mt-1 font-display text-[clamp(2rem,5vw,3.5rem)] font-semibold uppercase leading-none text-pampa">
                Panel Administrador
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void fetchOverview()}
                disabled={loadingData}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-pampa/35 bg-pampa/10 px-4 font-mono text-xs font-semibold uppercase text-pampa hover:bg-pampa/20"
              >
                <RefreshCw className={`h-4 w-4 ${loadingData ? 'animate-spin' : ''}`} />
                <span>Actualizar</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-pampa/35 px-4 font-mono text-xs font-semibold uppercase text-pampa hover:bg-pampa hover:text-carbon"
              >
                <LogOut className="h-4 w-4" />
                <span>Salir</span>
              </button>
            </div>
          </div>

          {/* Barra de diagnóstico + métricas */}
          {overview && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-pampa/20 bg-pampa/5 p-3">
                <p className="font-mono text-[11px] uppercase text-pampa/70">Radar de fuentes</p>
                <p className="mt-1 font-display text-2xl font-semibold text-pampa">
                  {overview.radarSources.length} fuentes
                </p>
                <p className="font-mono text-xs text-pampa/75">
                  {overview.diagnostics.tablesAvailable.radarSources
                    ? 'Repo + Supabase sincronizado'
                    : 'Catálogo repo activo'}
                </p>
              </div>

              <div className="border border-pampa/20 bg-pampa/5 p-3">
                <p className="font-mono text-[11px] uppercase text-pampa/70">
                  Clientes / Sumate
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-pampa">
                  {overview.submissions.length} solicitudes
                </p>
                <p className="font-mono text-xs text-pampa/75">
                  {overview.submissions.filter((s) => s.status === 'pending_review').length} pendientes
                </p>
              </div>

              <div className="border border-pampa/20 bg-pampa/5 p-3">
                <p className="font-mono text-[11px] uppercase text-pampa/70">
                  Buzón Redacción
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-pampa">
                  {overview.redaccion.length} envíos
                </p>
                <p className="font-mono text-xs text-pampa/75">
                  {overview.redaccion.filter((r) => r.status === 'pending_review').length} por revisar
                </p>
              </div>

              <div className="border border-pampa/20 bg-pampa/5 p-3">
                <p className="font-mono text-[11px] uppercase text-pampa/70">
                  Supabase / Fundadores
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-pampa">
                  {overview.founderCohort.granted}/{overview.founderCohort.cap} cupos
                </p>
                <p className="flex items-center gap-1.5 font-mono text-xs text-pampa/75">
                  <Database className="h-3.5 w-3.5" />
                  <span>
                    {overview.diagnostics.hasServiceRole
                      ? 'Service role activo'
                      : 'Falta SUPABASE_SECRET_KEY'}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="editorial-container mt-6 space-y-6">
        {loadError && (
          <div role="alert" className="border border-ladrillo bg-pampa-surface p-4 text-sm text-ladrillo-dark">
            {loadError}
          </div>
        )}

        {overview?.warnings && overview.warnings.length > 0 && (
          <div className="border border-cuero bg-pampa-surface p-4 text-sm text-carbon">
            <p className="font-mono text-xs font-semibold uppercase text-cuero">
              Avisos de entorno / migraciones
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              {overview.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Navegación por pestañas */}
        <div className="flex flex-wrap gap-2 border-b border-carbon/20 pb-3" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'radar'}
            onClick={() => setActiveTab('radar')}
            className={`inline-flex min-h-[48px] items-center gap-2 border px-4 font-mono text-xs font-semibold uppercase sm:text-sm ${
              activeTab === 'radar'
                ? 'border-chicago bg-chicago text-pampa'
                : 'border-carbon/30 bg-pampa-surface text-carbon hover:border-carbon'
            }`}
          >
            <Radar className="h-4 w-4" aria-hidden="true" />
            <span>Radar de Agenda ({overview?.radarSources.length ?? 0})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'clientes'}
            onClick={() => setActiveTab('clientes')}
            className={`inline-flex min-h-[48px] items-center gap-2 border px-4 font-mono text-xs font-semibold uppercase sm:text-sm ${
              activeTab === 'clientes'
                ? 'border-chicago bg-chicago text-pampa'
                : 'border-carbon/30 bg-pampa-surface text-carbon hover:border-carbon'
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Magic Links y Subdominios ({overview?.submissions.length ?? 0})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'redaccion'}
            onClick={() => setActiveTab('redaccion')}
            className={`inline-flex min-h-[48px] items-center gap-2 border px-4 font-mono text-xs font-semibold uppercase sm:text-sm ${
              activeTab === 'redaccion'
                ? 'border-chicago bg-chicago text-pampa'
                : 'border-carbon/30 bg-pampa-surface text-carbon hover:border-carbon'
            }`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Buzón Redacción ({overview?.redaccion.length ?? 0})</span>
          </button>
        </div>

        {/* ================================================================ */}
        {/* TAB 1: RADAR DE AGENDA Y FUENTES (PUNTO 10)                      */}
        {/* ================================================================ */}
        {activeTab === 'radar' && (
          <section className="space-y-6" aria-label="Gestor de fuentes del Radar de Agenda">
            {/* Guía práctica sobre Instagram y Facebook */}
            <details className="border border-carbon/35 bg-pampa-surface p-5">
              <summary className="flex cursor-pointer items-center justify-between gap-3 font-display text-2xl font-semibold uppercase text-carbon">
                <span>{META_GRAPH_GUIDE.title}</span>
                <span className="font-mono text-xs font-semibold uppercase text-chicago">
                  Ver guía Meta API / Espejos
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-carbon/85 sm:text-base">
                {META_GRAPH_GUIDE.summary}
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {META_GRAPH_GUIDE.layers.map((layer) => (
                  <div key={layer.label} className="border border-carbon/20 bg-pampa p-4">
                    <p className="font-mono text-xs font-semibold uppercase text-chicago">
                      {layer.label}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-carbon/85">{layer.detail}</p>
                  </div>
                ))}
              </div>
            </details>

            {/* Barra de acciones del Radar */}
            <div className="flex flex-col gap-4 border border-carbon bg-pampa-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-semibold uppercase leading-none text-carbon">
                    Catálogo de Fuentes de Mataderos
                  </h2>
                  <p className="mt-1 text-sm text-carbon/80">
                    Sincronizado con <code>docs/fuentes-agenda-mataderos.md</code> y ejecutable por CLI con{' '}
                    <code>npm run radar:agenda</code>.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddRadar((v) => !v)}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago-dark"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{showAddRadar ? 'Cerrar formulario' : 'Sumar fuente nueva'}</span>
                </button>
              </div>

              {/* Formulario para añadir fuente nueva */}
              {showAddRadar && (
                <form
                  onSubmit={handleAddRadarSource}
                  className="space-y-4 border-t border-carbon/20 pt-5"
                >
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        Nombre de la fuente / espacio
                      </label>
                      <input
                        type="text"
                        required
                        value={newSrcName}
                        onChange={(e) => setNewSrcName(e.target.value)}
                        placeholder="Ej: Club Cárdenas o Passline Mataderos"
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        URL directa
                      </label>
                      <input
                        type="text"
                        required
                        value={newSrcUrl}
                        onChange={(e) => setNewSrcUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        Categoría
                      </label>
                      <select
                        value={newSrcCat}
                        onChange={(e) => setNewSrcCat(e.target.value as RadarSourceCategory)}
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      >
                        {Object.entries(RADAR_CATEGORY_LABELS).map(([k, label]) => (
                          <option key={k} value={k}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        Usuario IG/FB (opcional)
                      </label>
                      <input
                        type="text"
                        value={newSrcHandle}
                        onChange={(e) => setNewSrcHandle(e.target.value)}
                        placeholder="@usuario"
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        Frecuencia de consulta
                      </label>
                      <input
                        type="text"
                        value={newSrcFreq}
                        onChange={(e) => setNewSrcFreq(e.target.value)}
                        placeholder="Semanal / Quincenal"
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-carbon">
                        Precaución editorial (opcional)
                      </label>
                      <input
                        type="text"
                        value={newSrcRule}
                        onChange={(e) => setNewSrcRule(e.target.value)}
                        placeholder="Ej: Confirmar límite en Mataderos"
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-sm font-semibold text-carbon">
                        Qué agenda o información cubre
                      </label>
                      <input
                        type="text"
                        required
                        value={newSrcNotes}
                        onChange={(e) => setNewSrcNotes(e.target.value)}
                        placeholder="Ej: Peñas de los sábados, torneos deportivos y muestras vecinales"
                        className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={addingRadar}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-carbon px-5 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago"
                  >
                    {addingRadar ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    <span>Guardar en Radar y generar registro Markdown</span>
                  </button>

                  {addRadarResult?.error && (
                    <p className="text-sm text-ladrillo-dark">{addRadarResult.error}</p>
                  )}

                  {addRadarResult?.markdownRow && (
                    <div className="space-y-3 border border-chicago bg-pampa p-4 text-sm">
                      <p className="font-mono text-xs font-semibold uppercase text-chicago">
                        {addRadarResult.persistedToDb
                          ? 'Fuente guardada en Supabase y agregada al listado activo.'
                          : 'Fuente agregada a la vista actual (para fijar en el repo usá el comando o fila Markdown de abajo).'}
                      </p>
                      <div>
                        <p className="font-mono text-xs text-carbon/75">
                          Fila lista para <code>docs/fuentes-agenda-mataderos.md</code>:
                        </p>
                        <div className="mt-1 flex items-center justify-between gap-2 border border-carbon/25 bg-pampa-surface p-2 font-mono text-xs">
                          <code className="overflow-x-auto">{addRadarResult.markdownRow}</code>
                          <button
                            type="button"
                            onClick={() => void copyText('md-row', addRadarResult.markdownRow!)}
                            className="shrink-0 border border-carbon/35 px-2.5 py-1 hover:bg-carbon hover:text-pampa"
                          >
                            {copiedId === 'md-row' ? 'Copiado' : 'Copiar'}
                          </button>
                        </div>
                      </div>
                      {addRadarResult.cliCommand && (
                        <div>
                          <p className="font-mono text-xs text-carbon/75">
                            O agregala directo al repo corriendo:
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-2 border border-carbon/25 bg-pampa-surface p-2 font-mono text-xs">
                            <code className="overflow-x-auto">{addRadarResult.cliCommand}</code>
                            <button
                              type="button"
                              onClick={() => void copyText('cli-cmd', addRadarResult.cliCommand!)}
                              className="shrink-0 border border-carbon/35 px-2.5 py-1 hover:bg-carbon hover:text-pampa"
                            >
                              {copiedId === 'cli-cmd' ? 'Copiado' : 'Copiar'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </form>
              )}

              {/* Buscador + Filtros */}
              <div className="flex flex-col gap-3 border-t border-carbon/15 pt-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-carbon/50" />
                  <input
                    type="search"
                    value={radarSearch}
                    onChange={(e) => setRadarSearch(e.target.value)}
                    placeholder="Buscar fuente, @handle, sede o barrio..."
                    className="min-h-[44px] w-full rounded-[4px] border border-carbon/35 bg-pampa pl-9 pr-4 text-sm"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRadarCategoryFilter('all')}
                    className={`min-h-[40px] border px-3 font-mono text-xs uppercase ${
                      radarCategoryFilter === 'all'
                        ? 'border-carbon bg-carbon text-pampa'
                        : 'border-carbon/30 bg-pampa text-carbon'
                    }`}
                  >
                    Todas
                  </button>
                  {Object.entries(RADAR_CATEGORY_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setRadarCategoryFilter(key as RadarSourceCategory)}
                      className={`min-h-[40px] border px-3 font-mono text-xs uppercase ${
                        radarCategoryFilter === key
                          ? 'border-carbon bg-carbon text-pampa'
                          : 'border-carbon/30 bg-pampa text-carbon'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Listado de fuentes */}
            <div className="grid gap-4 md:grid-cols-2">
              {filteredRadar.map((src) => {
                const probe = probeMap[src.slug];
                return (
                  <article
                    key={src.slug}
                    className="flex flex-col justify-between border border-carbon/30 bg-pampa-surface p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase">
                        <span className="border border-carbon/25 bg-pampa px-2 py-0.5 font-semibold text-chicago">
                          {RADAR_CATEGORY_LABELS[src.category]}
                        </span>
                        <span className="text-carbon/70">{src.frequency}</span>
                      </div>

                      <h3 className="mt-2.5 font-display text-2xl font-semibold uppercase leading-tight text-carbon">
                        {src.name}
                      </h3>

                      <p className="mt-1 font-mono text-xs text-carbon/75">
                        {RADAR_ACCESS_LABELS[src.accessMode]}
                        {src.socialHandle ? ` · ${src.socialHandle}` : ''}
                      </p>

                      <p className="mt-2.5 text-sm leading-relaxed text-carbon/85">
                        {src.coverageNotes}
                      </p>

                      {src.editorialRule && (
                        <p className="mt-2 border-l-2 border-cuero pl-2.5 text-xs text-carbon/80">
                          <strong>Regla:</strong> {src.editorialRule}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-3 border-t border-carbon/15 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-carbon/35 bg-pampa px-3 font-mono text-xs font-semibold text-carbon hover:border-carbon"
                        >
                          <span>Abrir fuente</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleProbeSource(src)}
                          disabled={probe?.loading}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] bg-chicago px-3 font-mono text-xs font-semibold text-pampa hover:bg-chicago-dark disabled:opacity-60"
                        >
                          {probe?.loading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Radar className="h-3.5 w-3.5" />
                          )}
                          <span>Relevar en vivo</span>
                        </button>
                      </div>

                      {probe && !probe.loading && (
                        <div className="border border-carbon/20 bg-pampa p-3 text-xs">
                          {probe.error ? (
                            <p className="text-ladrillo-dark">{probe.error}</p>
                          ) : (
                            <div className="space-y-1.5">
                              <p className="font-mono font-semibold text-chicago">{probe.message}</p>
                              {probe.pageTitle && (
                                <p className="text-carbon/80">
                                  <strong>Título:</strong> {probe.pageTitle}
                                </p>
                              )}
                              {probe.findings && probe.findings.length > 0 && (
                                <ul className="space-y-1 pt-1">
                                  {probe.findings.map((f, idx) => (
                                    <li key={`${f.label}-${idx}`} className="flex items-start gap-2">
                                      <span
                                        className={`shrink-0 border px-1 font-mono text-[10px] uppercase ${
                                          f.alreadyInAgenda
                                            ? 'border-carbon/30 text-carbon/70'
                                            : 'border-chicago text-chicago font-semibold'
                                        }`}
                                      >
                                        {f.alreadyInAgenda ? 'En agenda' : 'Candidato'}
                                      </span>
                                      <span className="text-carbon/90">{f.label}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 2: CLIENTES, MAGIC LINKS Y SUBDOMINIOS (PUNTOS 1, 2 y 5)     */}
        {/* ================================================================ */}
        {activeTab === 'clientes' && (
          <section className="space-y-6" aria-label="Magic Links por WhatsApp y reservas de subdominio">
            {/* Generador de Magic Link al toque */}
            <div className="border border-carbon bg-pampa-surface p-5 sm:p-6">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-chicago">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Generador inmediato de Magic Link</span>
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold uppercase leading-tight text-carbon">
                Creá y mandá el acceso guiado por WhatsApp
              </h2>
              <p className="mt-1 text-sm text-carbon/80 sm:text-base">
                Cuando un comercio o feriante muestre intención, generás su link personal para que elija y reserve su subdominio en línea y deje comentarios para el diseño.
              </p>

              <form onSubmit={handleCreateMagicLink} className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-sm font-semibold text-carbon">
                    Nombre del comercio / proyecto
                  </label>
                  <input
                    type="text"
                    required
                    value={mlName}
                    onChange={(e) => setMlName(e.target.value)}
                    placeholder="Ej: Pizzería El Cedrón"
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-carbon">Modalidad</label>
                  <select
                    value={mlMode}
                    onChange={(e) => setMlMode(e.target.value as SumateMode)}
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                  >
                    <option value="comercio">Comercio (slug.mataderos.ar)</option>
                    <option value="emprendedor">Emprendedor / Feriante (/emprendedores/slug)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-carbon">
                    WhatsApp del cliente
                  </label>
                  <input
                    type="tel"
                    value={mlWhatsapp}
                    onChange={(e) => setMlWhatsapp(e.target.value)}
                    placeholder="Ej: 11 5555-1234"
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-carbon">Rubro</label>
                  <input
                    type="text"
                    value={mlCategory}
                    onChange={(e) => setMlCategory(e.target.value)}
                    placeholder="Ej: Gastronomía / Ferretería / Cuero"
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-carbon">Zona o feria</label>
                  <input
                    type="text"
                    value={mlZone}
                    onChange={(e) => setMlZone(e.target.value)}
                    placeholder="Ej: Av. Alberdi / Feria de Mataderos"
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-carbon">
                    Subdominio sugerido (opcional)
                  </label>
                  <input
                    type="text"
                    value={mlSlug}
                    onChange={(e) => setMlSlug(e.target.value)}
                    placeholder="Si lo dejás vacío se genera solo"
                    className="mt-1 min-h-[44px] w-full rounded-[4px] border border-carbon/40 bg-pampa px-3 font-mono text-sm"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <button
                    type="submit"
                    disabled={creatingMl}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-chicago px-5 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago-dark disabled:opacity-60"
                  >
                    {creatingMl ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                    <span>Generar Magic Link y reservar dominio</span>
                  </button>
                </div>
              </form>

              {mlOutcome?.error && (
                <p role="alert" className="mt-4 border border-ladrillo bg-pampa p-3 text-sm text-ladrillo-dark">
                  {mlOutcome.error}
                </p>
              )}

              {mlOutcome?.onboardingUrl && (
                <div className="mt-4 space-y-3 border border-chicago bg-pampa p-4">
                  <p className="font-mono text-xs font-semibold uppercase text-chicago">
                    <Check className="mr-1 inline h-4 w-4" />
                    Magic Link listo · Dirección reservada: https://{mlOutcome.publicAddress}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={mlOutcome.whatsappMagicLinkHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-chicago px-4 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago-dark"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Mandar Magic Link por WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => void copyText('ml-url', mlOutcome.onboardingUrl!)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-4 font-mono text-xs font-semibold uppercase text-carbon hover:bg-carbon hover:text-pampa"
                    >
                      <Copy className="h-4 w-4" />
                      <span>{copiedId === 'ml-url' ? 'Enlace copiado' : 'Copiar URL'}</span>
                    </button>

                    <Link
                      href={mlOutcome.onboardingUrl.replace(/^https?:\/\/[^/]+/, '')}
                      target="_blank"
                      className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs font-semibold uppercase text-chicago underline underline-offset-4"
                    >
                      <span>Abrir vista cliente</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Listado de solicitudes y reservas */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-2xl font-semibold uppercase text-carbon">
                  Solicitudes de /sumate y reservas activas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {(['all', 'pending_review', 'approved', 'rejected'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSumateFilter(st)}
                      className={`min-h-[38px] border px-3 font-mono text-xs uppercase ${
                        sumateFilter === st
                          ? 'border-carbon bg-carbon text-pampa'
                          : 'border-carbon/30 bg-pampa-surface text-carbon'
                      }`}
                    >
                      {st === 'all' ? 'Todas' : SUMATE_STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              {filteredSubmissions.length === 0 ? (
                <div className="border border-carbon/25 bg-pampa-surface p-6 text-sm text-carbon/75">
                  No hay solicitudes cargadas en esta vista todavía. Usá el generador de arriba o recibí altas desde <code>/sumate</code>.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredSubmissions.map((item) => (
                    <article
                      key={item.id}
                      className="border border-carbon/30 bg-pampa-surface p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
                            <span className="border border-carbon/25 bg-pampa px-2 py-0.5 font-semibold text-chicago">
                              {item.mode === 'comercio' ? 'Comercio' : 'Emprendedor'}
                            </span>
                            <span className="border border-carbon/25 px-2 py-0.5 text-carbon/80">
                              {SUMATE_STATUS_LABELS[item.status] ?? item.status}
                            </span>
                            <span className="text-carbon/65">
                              {formatDateShort(item.createdAt)}
                            </span>
                          </div>
                          <h4 className="mt-2 font-display text-2xl font-semibold uppercase leading-tight text-carbon">
                            {item.displayName}
                          </h4>
                          <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-chicago">
                            <Globe className="h-3.5 w-3.5" />
                            <span>https://{item.publicAddress}</span>
                            {item.domainReservedUntil && (
                              <span className="text-carbon/70 font-normal">
                                (reservado hasta {formatDateShort(item.domainReservedUntil)})
                              </span>
                            )}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <a
                            href={item.whatsappMagicLinkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] bg-chicago px-3 font-mono text-xs font-semibold text-pampa hover:bg-chicago-dark"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>Mandar Magic Link</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void copyText(item.id, item.onboardingUrl)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-carbon/35 bg-pampa px-3 font-mono text-xs font-semibold text-carbon hover:border-carbon"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            <span>{copiedId === item.id ? 'Copiado' : 'Copiar link'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid gap-2 border-y border-carbon/15 py-3 text-sm text-carbon/85 sm:grid-cols-2 lg:grid-cols-4">
                        <p>
                          <strong>Rubro:</strong> {item.category}
                        </p>
                        <p>
                          <strong>Lugar:</strong> {item.addressOrPuesto || item.zoneOrFeria}
                        </p>
                        <p>
                          <strong>Horarios:</strong> {item.hoursSummary}
                        </p>
                        <p>
                          <strong>WhatsApp:</strong> +{item.whatsapp}
                        </p>
                      </div>

                      {item.tagline && (
                        <p className="mt-2.5 text-sm text-carbon/85">
                          <strong>Propuesta:</strong> {item.tagline}
                        </p>
                      )}

                      {item.clientNotes && (
                        <div className="mt-2.5 border-l-4 border-chicago bg-pampa p-3 text-sm text-carbon">
                          <p className="font-mono text-xs font-semibold uppercase text-chicago">
                            Comentarios del cliente en onboarding
                            {item.onboardingCompletedAt
                              ? ` · completado ${formatDateShort(item.onboardingCompletedAt)}`
                              : ''}
                          </p>
                          <p className="mt-1">{item.clientNotes}</p>
                        </div>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            void copyText(`draft-${item.id}`, buildAntigravityDraftBrief(item))
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 border border-carbon bg-carbon px-3 font-mono text-xs font-semibold uppercase text-pampa hover:bg-chicago hover:border-chicago"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {copiedId === `draft-${item.id}`
                              ? 'Draft copiado para Antigravity'
                              : 'Copiar Draft para Antigravity'}
                          </span>
                        </button>
                        {item.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => void handleUpdateSumateStatus(item.id, 'approved')}
                            className="min-h-[38px] border border-chicago px-3 font-mono text-xs font-semibold uppercase text-chicago hover:bg-chicago hover:text-pampa"
                          >
                            Aprobar (estado interno)
                          </button>
                        )}
                        {item.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => void handleUpdateSumateStatus(item.id, 'rejected')}
                            className="min-h-[38px] border border-ladrillo/60 px-3 font-mono text-xs font-semibold uppercase text-ladrillo-dark hover:bg-ladrillo hover:text-pampa"
                          >
                            Rechazar / liberar slug
                          </button>
                        )}
                        {item.status !== 'pending_review' && (
                          <button
                            type="button"
                            onClick={() => void handleUpdateSumateStatus(item.id, 'pending_review')}
                            className="min-h-[38px] border border-carbon/35 px-3 font-mono text-xs uppercase text-carbon"
                          >
                            Volver a pendiente
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================ */}
        {/* TAB 3: BUZÓN REDACCIÓN ABIERTA (PUNTO 9)                         */}
        {/* ================================================================ */}
        {activeTab === 'redaccion' && (
          <section className="space-y-4" aria-label="Buzón de Redacción Abierta">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl font-semibold uppercase text-carbon">
                  Envíos de vecinos e instituciones (/redaccion)
                </h2>
                <p className="text-sm text-carbon/80">
                  Sin Storage de archivos: cuando marcan que tienen fotos o flyers, se los pedís en 1 clic por WhatsApp.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pending_review', 'in_progress', 'published', 'discarded'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setRedaccionFilter(st)}
                      className={`min-h-[38px] border px-3 font-mono text-xs uppercase ${
                        redaccionFilter === st
                          ? 'border-carbon bg-carbon text-pampa'
                          : 'border-carbon/30 bg-pampa-surface text-carbon'
                      }`}
                    >
                      {st === 'all' ? 'Todos' : REDACCION_STATUS_LABELS[st]}
                    </button>
                  )
                )}
              </div>
            </div>

            {filteredRedaccion.length === 0 ? (
              <div className="border border-carbon/25 bg-pampa-surface p-6 text-sm text-carbon/75">
                Todavía no hay envíos en esta vista. Podés probar el formulario desde{' '}
                <Link href="/redaccion#buzon-redaccion" className="text-chicago underline">
                  /redaccion
                </Link>
                .
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRedaccion.map((item) => (
                  <article
                    key={item.id}
                    className="border border-carbon/30 bg-pampa-surface p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase">
                          <span className="border border-carbon/25 bg-pampa px-2 py-0.5 font-semibold text-chicago">
                            {item.kind === 'evento' ? 'Evento' : 'Dato / Noticia'}
                          </span>
                          <span className="border border-carbon/25 px-2 py-0.5 text-carbon/80">
                            {REDACCION_STATUS_LABELS[item.status] ?? item.status}
                          </span>
                          {item.hasMediaToShare && (
                            <span className="inline-flex items-center gap-1 border border-chicago bg-pampa px-2 py-0.5 font-semibold text-chicago">
                              <Camera className="h-3 w-3" />
                              Tiene fotos / flyer para pedir
                            </span>
                          )}
                          <span className="text-carbon/65">
                            {formatDateShort(item.createdAt)}
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-2xl font-semibold uppercase leading-tight text-carbon">
                          {item.title}
                        </h3>
                      </div>

                      <a
                        href={item.contactWhatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[4px] bg-chicago px-4 font-mono text-xs font-semibold text-pampa hover:bg-chicago-dark"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>
                          {item.hasMediaToShare
                            ? 'Pedir fotos por WhatsApp'
                            : 'Contactar por WhatsApp'}
                        </span>
                      </a>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-carbon/90 sm:text-base">
                      {item.summary}
                    </p>

                    <div className="mt-3 grid gap-2 border-y border-carbon/15 py-3 text-sm text-carbon/85 sm:grid-cols-2 lg:grid-cols-4">
                      <p>
                        <strong>Fecha:</strong> {item.eventDateLabel ?? 'Sin especificar'}
                      </p>
                      <p>
                        <strong>Lugar:</strong> {item.locationOrZone}
                      </p>
                      <p>
                        <strong>Acceso / entrada:</strong> {item.accessOrPrice ?? 'Sin aclarar'}
                      </p>
                      <p>
                        <strong>Contacto:</strong> {item.contactName} (+{item.contactWhatsapp})
                      </p>
                    </div>

                    {item.sourceUrl && (
                      <p className="mt-2 text-xs text-carbon/80">
                        <strong>Fuente declarada:</strong>{' '}
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-chicago underline"
                        >
                          {item.sourceUrl}
                        </a>
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {(['in_progress', 'published', 'discarded'] as const).map((nextStatus) =>
                        item.status !== nextStatus ? (
                          <button
                            key={nextStatus}
                            type="button"
                            onClick={() => void handleUpdateRedaccionStatus(item.id, nextStatus)}
                            className="min-h-[38px] border border-carbon/35 px-3 font-mono text-xs uppercase text-carbon hover:border-chicago hover:text-chicago"
                          >
                            Marcar: {REDACCION_STATUS_LABELS[nextStatus]}
                          </button>
                        ) : null
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
