'use client';

import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SumateBuilder } from '@/components/sumate/SumateBuilder';
import type { SumateDesiredPlan, SumateMode } from '@/lib/slugs';

interface OptionalBuilderSectionProps {
  mode: SumateMode;
  takenSlugs: string[];
  initialName?: string;
  initialPlan?: SumateDesiredPlan;
  defaultOpen?: boolean;
}

export function OptionalBuilderSection({
  mode,
  takenSlugs,
  initialName = '',
  initialPlan,
  defaultOpen = false
}: OptionalBuilderSectionProps) {
  const [open, setOpen] = useState(defaultOpen || Boolean(initialName));

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#armar') {
      setOpen(true);
    }
  }, []);

  return (
    <section
      id="armar"
      aria-label="Probador interactivo de ficha"
      className="border-b border-carbon/15 bg-pampa py-7 sm:py-9"
    >
      <div className="editorial-container">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-chicago">
              Probador interactivo opcional
            </p>
            <p className="mt-1 font-serif text-lg font-semibold text-carbon sm:text-xl">
              ¿Querés jugar un minuto y ver cómo quedaría tu link en Mataderos.ar?
            </p>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="sumate-builder-panel"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[4px] border border-carbon bg-pampa-surface px-5 text-sm font-semibold text-carbon hover:bg-carbon hover:text-pampa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chicago sm:w-auto color-field"
          >
            <span>{open ? 'Ocultar probador' : 'Abrir probador interactivo'}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform motion-reduce:transition-none ${
                open ? 'rotate-180' : ''
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        {open && (
          <div id="sumate-builder-panel" className="sumate-tab-panel mt-6">
            <SumateBuilder
              mode={mode}
              takenSlugs={takenSlugs}
              initialName={initialName}
              initialPlan={initialPlan}
            />
          </div>
        )}
      </div>
    </section>
  );
}
