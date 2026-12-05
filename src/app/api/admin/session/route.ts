import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionCookieValue,
  isAdminPasswordConfigured,
  isRequestAdminAuthenticated,
  verifyAdminPassword
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configured = isAdminPasswordConfigured();
  const authenticated = configured ? await isRequestAdminAuthenticated() : false;
  return NextResponse.json(
    { ok: true, configured, authenticated },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
  );
}

export async function POST(request: Request) {
  if (!isAdminPasswordConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Falta configurar la variable ADMIN_PASSWORD en el entorno del servidor (Vercel o .env.local).'
      },
      { status: 503 }
    );
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ ok: false, error: 'Solicitud JSON inválida.' }, { status: 400 });
  }

  const password = String(body?.password ?? '');
  if (!verifyAdminPassword(password)) {
    return NextResponse.json(
      { ok: false, error: 'Clave incorrecta. Revisá la contraseña maestra.' },
      { status: 401 }
    );
  }

  const cookieValue = createAdminSessionCookieValue();
  if (!cookieValue) {
    return NextResponse.json(
      { ok: false, error: 'No se pudo generar la sesión de administrador.' },
      { status: 500 }
    );
  }

  const response = NextResponse.json(
    { ok: true, authenticated: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );

  response.cookies.set({
    name: ADMIN_SESSION_COOKIE_NAME,
    value: cookieValue,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 24 * 60 * 60
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { ok: true, authenticated: false },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  response.cookies.set({
    name: ADMIN_SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
  return response;
}
