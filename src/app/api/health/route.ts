import { NextResponse } from 'next/server';
import { getSupabaseClient, getSupabaseEnvDiagnostics } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex'
};

export async function GET() {
  const ts = new Date().toISOString();
  const supabase = getSupabaseClient();

  if (!supabase) {
    return NextResponse.json(
      { ok: true, supabase: 'unconfigured', diagnostics: getSupabaseEnvDiagnostics(), ts },
      { status: 200, headers: HEADERS }
    );
  }

  try {
    const [bizRes, eventsRes, empRes] = await Promise.all([
      supabase.from('businesses').select('slug', { count: 'exact', head: true }),
      supabase
        .from('events')
        .select('id', { count: 'exact', head: true })
        .not('starts_at', 'is', null),
      supabase.from('emprendedores').select('slug', { count: 'exact', head: true })
    ]);

    const firstError = bizRes.error || eventsRes.error || empRes.error;
    if (firstError) {
      return NextResponse.json(
        { ok: false, supabase: 'error', message: firstError.message, ts },
        { status: 503, headers: HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        supabase: 'alive',
        tables: {
          businesses: bizRes.count ?? 0,
          datedEvents: eventsRes.count ?? 0,
          emprendedores: empRes.count ?? 0
        },
        agendaSource: (eventsRes.count ?? 0) > 0 ? 'supabase' : 'local-fallback',
        ts
      },
      { status: 200, headers: HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, supabase: 'unreachable', ts },
      { status: 503, headers: HEADERS }
    );
  }
}
