import type { Metadata } from 'next';
import Link from 'next/link';
import { NotaFrame } from '@/components/notas/NotaFrame';
import { GuidedOnboardingClient } from '@/components/onboarding/GuidedOnboardingClient';
import { whatsappUrl } from '@/lib/contact';
import { loadOnboardingByToken } from '@/lib/onboarding';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Configurá tu lugar y reservá tu dominio · Mataderos.ar',
  description:
    'Onboarding guiado para comercios, emprendedores y feriantes de Mataderos. Validá y reservá tu subdominio en línea.',
  robots: { index: false, follow: false }
};

export default async function OnboardingTokenPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const record = await loadOnboardingByToken(token);

  if (!record) {
    return (
      <NotaFrame>
        <section className="bg-pampa py-14">
          <div className="editorial-container max-w-2xl">
            <div className="border border-carbon bg-pampa-surface p-6 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-wider text-ladrillo-dark">
                Enlace no disponible
              </p>
              <h1 className="mt-2 font-display text-4xl font-semibold uppercase leading-none text-carbon">
                Este acceso venció o no existe
              </h1>
              <p className="mt-3 text-base leading-relaxed text-carbon/85">
                Si ya mostraste interés para sumarte a Mataderos.ar, pedinos un enlace nuevo por WhatsApp o cargá tu proyecto desde Sumate.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappUrl('Hola! Necesito un enlace de onboarding para mi proyecto en Mataderos.ar.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] bg-chicago px-5 text-base font-semibold text-pampa hover:bg-chicago-dark"
                >
                  Pedir nuevo enlace por WhatsApp
                </a>
                <Link
                  href="/sumate"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[4px] border border-carbon bg-pampa px-5 text-base font-semibold text-carbon hover:bg-carbon hover:text-pampa"
                >
                  Ir a Sumate
                </Link>
              </div>
            </div>
          </div>
        </section>
      </NotaFrame>
    );
  }

  return (
    <NotaFrame>
      <GuidedOnboardingClient initialRecord={record} />
    </NotaFrame>
  );
}
