import { NextResponse } from 'next/server';
import { checkSlugAvailabilityForToken } from '@/lib/onboarding';
import type { SumateMode } from '@/lib/slugs';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug') ?? '';
  const modeParam = searchParams.get('mode');
  const excludeToken = searchParams.get('excludeToken') ?? undefined;
  const mode: SumateMode = modeParam === 'emprendedor' ? 'emprendedor' : 'comercio';

  const result = await checkSlugAvailabilityForToken({
    rawSlug: slug,
    mode,
    excludeToken
  });

  return NextResponse.json(
    {
      ok: true,
      ...result
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
