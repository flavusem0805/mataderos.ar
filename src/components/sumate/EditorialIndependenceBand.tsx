import { ShieldCheck } from 'lucide-react';
import { SUMATE_INDEPENDENCE } from '@/content/sumate';

interface EditorialIndependenceBandProps {
  className?: string;
}

export function EditorialIndependenceBand({ className = '' }: EditorialIndependenceBandProps) {
  return (
    <section
      aria-labelledby="independencia-editorial-heading"
      className={`border-b border-carbon/15 bg-pampa py-8 sm:py-10 ${className}`.trim()}
    >
      <div className="editorial-container">
        <div className="border-l-4 border-chicago bg-pampa-surface p-5 sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-chicago/40 bg-pampa text-chicago">
              <ShieldCheck className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-wider text-chicago">
                {SUMATE_INDEPENDENCE.eyebrow}
              </p>
              <h2
                id="independencia-editorial-heading"
                className="mt-1 font-serif text-xl font-semibold text-carbon sm:text-2xl"
              >
                {SUMATE_INDEPENDENCE.title}
              </h2>
              <p className="mt-2 max-w-[70ch] text-base leading-relaxed text-carbon/85">
                {SUMATE_INDEPENDENCE.body}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
