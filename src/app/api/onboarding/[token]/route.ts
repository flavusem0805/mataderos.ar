import { NextResponse } from 'next/server';
import {
  loadOnboardingByToken,
  saveOnboardingByToken,
  type OnboardingPatchInput
} from '@/lib/onboarding';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const record = await loadOnboardingByToken(token);

  if (!record) {
    return NextResponse.json(
      { ok: false, error: 'Enlace mágico no encontrado o vencido.' },
      { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
    );
  }

  return NextResponse.json(
    { ok: true, record },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  let body: OnboardingPatchInput;
  try {
    body = (await request.json()) as OnboardingPatchInput;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Solicitud JSON inválida.' },
      { status: 400 }
    );
  }

  const result = await saveOnboardingByToken(token, body);
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.error,
        fieldErrors: result.fieldErrors
      },
      { status: result.status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      record: result.record,
      nextToken: result.nextToken,
      publicAddress: result.publicAddress
    },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
  );
}
