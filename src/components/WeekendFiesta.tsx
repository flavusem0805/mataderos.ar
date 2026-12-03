'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const FIESTA_PALETTE = [
  '#1E5631', // Verde Chicago
  '#2E7D4B', // Verde feria luminoso
  '#F3E9D2', // Pampa
  '#B5502D', // Ladrillo
  '#6FA8DC', // Celeste bandera
  '#D0A259'  // Dorado cuero
];

type ParticleShape = 'rect' | 'ribbon' | 'diamond';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  shape: ParticleShape;
  angle: number;
  vAngle: number;
  flip: number;
  vFlip: number;
  wobble: number;
  wobbleSpeed: number;
  gravity: number;
  drag: number;
  age: number;
  maxAge: number;
}

function createBurstParticles(width: number, height: number, mode: 'cannons' | 'canopy'): ConfettiParticle[] {
  const list: ConfettiParticle[] = [];
  const mobile = width < 768;

  if (mode === 'cannons') {
    const count = mobile ? 56 : 92;
    for (let i = 0; i < count; i += 1) {
      const fromLeft = i % 3 === 0;
      const fromRight = i % 3 === 1;
      const x = fromLeft
        ? width * (0.04 + Math.random() * 0.14)
        : fromRight
          ? width * (0.82 + Math.random() * 0.14)
          : width * (0.12 + Math.random() * 0.76);
      const y = fromLeft || fromRight ? height * (0.14 + Math.random() * 0.24) : -14 - Math.random() * 70;
      const vx = fromLeft
        ? 3.2 + Math.random() * 5.8
        : fromRight
          ? -(3.2 + Math.random() * 5.8)
          : (Math.random() - 0.5) * 3.4;
      const vy = fromLeft || fromRight ? -(2.2 + Math.random() * 5.4) : 1.6 + Math.random() * 3.8;
      const roll = Math.random();
      const shape: ParticleShape = roll < 0.62 ? 'rect' : roll < 0.86 ? 'ribbon' : 'diamond';
      list.push({
        x,
        y,
        vx,
        vy,
        w: shape === 'ribbon' ? 4 + Math.random() * 2.5 : 8 + Math.random() * 7,
        h: shape === 'ribbon' ? 18 + Math.random() * 12 : 5 + Math.random() * 5,
        color: FIESTA_PALETTE[Math.floor(Math.random() * FIESTA_PALETTE.length)],
        shape,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 0.16,
        flip: Math.random() * Math.PI * 2,
        vFlip: 0.08 + Math.random() * 0.14,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.04 + Math.random() * 0.05,
        gravity: 0.085 + Math.random() * 0.055,
        drag: 0.986,
        age: 0,
        maxAge: 3.4 + Math.random() * 1.9
      });
    }
    return list;
  }

  const canopyCount = mobile ? 34 : 56;
  for (let i = 0; i < canopyCount; i += 1) {
    const roll = Math.random();
    const shape: ParticleShape = roll < 0.6 ? 'rect' : roll < 0.85 ? 'ribbon' : 'diamond';
    list.push({
      x: width * (0.03 + Math.random() * 0.94),
      y: -16 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 1.4 + Math.random() * 2.8,
      w: shape === 'ribbon' ? 4 + Math.random() * 2 : 7 + Math.random() * 7,
      h: shape === 'ribbon' ? 16 + Math.random() * 12 : 5 + Math.random() * 4.5,
      color: FIESTA_PALETTE[Math.floor(Math.random() * FIESTA_PALETTE.length)],
      shape,
      angle: Math.random() * Math.PI * 2,
      vAngle: (Math.random() - 0.5) * 0.14,
      flip: Math.random() * Math.PI * 2,
      vFlip: 0.07 + Math.random() * 0.12,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.035 + Math.random() * 0.045,
      gravity: 0.065 + Math.random() * 0.045,
      drag: 0.99,
      age: 0,
      maxAge: 3.8 + Math.random() * 1.8
    });
  }
  return list;
}

/**
 * Papel picado y serpentinas con física 3D en Canvas 60fps (0 nodos DOM extra).
 * Arranca después del primer pintado para no afectar el LCP y se detiene al terminar.
 */
export function WeekendConfettiCanvas({
  active,
  burstKey
}: {
  active: boolean;
  burstKey: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number>(0);
  const [visible, setVisible] = useState(false);

  const launchLoop = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();

    if (rafRef.current !== null) return;
    lastTsRef.current = performance.now();

    const step = (ts: number) => {
      const dt = Math.min((ts - lastTsRef.current) / 16.666, 2.4);
      lastTsRef.current = ts;
      const w = window.innerWidth;
      const h = window.innerHeight;
      resize();
      ctx.clearRect(0, 0, w, h);

      const next: ConfettiParticle[] = [];
      for (const p of particlesRef.current) {
        p.age += dt / 60;
        if (p.age >= p.maxAge || p.y > h + 40) continue;

        p.wobble += p.wobbleSpeed * dt;
        p.vx = p.vx * Math.pow(p.drag, dt) + Math.sin(p.wobble) * 0.08 * dt;
        p.vy = Math.min(p.vy * Math.pow(p.drag, dt) + p.gravity * dt, 7.2);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.vAngle * dt;
        p.flip += p.vFlip * dt;

        const fadeStart = p.maxAge * 0.72;
        const alpha =
          p.age > fadeStart ? Math.max(0, 1 - (p.age - fadeStart) / (p.maxAge - fadeStart)) : 1;

        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        const scaleY = Math.max(0.18, Math.abs(Math.cos(p.flip)));
        ctx.scale(1, scaleY);
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.h);
          ctx.lineTo(p.w * 0.65, 0);
          ctx.lineTo(0, p.h);
          ctx.lineTo(-p.w * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        ctx.clearRect(0, 0, w, h);
        setVisible(false);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isInitial = burstKey === 0;
    const t1 = window.setTimeout(
      () => {
        setVisible(true);
        particlesRef.current.push(
          ...createBurstParticles(window.innerWidth, window.innerHeight, 'cannons')
        );
        window.requestAnimationFrame(launchLoop);
      },
      isInitial ? 520 : 16
    );

    const t2 = window.setTimeout(
      () => {
        setVisible(true);
        particlesRef.current.push(
          ...createBurstParticles(window.innerWidth, window.innerHeight, 'canopy')
        );
        window.requestAnimationFrame(launchLoop);
      },
      isInitial ? 1450 : 620
    );

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, burstKey]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[55] h-full w-full transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}

const BUNTING_FLAGS = [
  { x: 45, y: 12, color: '#1E5631', delay: '0s', dur: '3.1s' },
  { x: 135, y: 27, color: '#F3E9D2', delay: '0.25s', dur: '2.9s' },
  { x: 225, y: 36, color: '#B5502D', delay: '0.5s', dur: '3.4s' },
  { x: 315, y: 39, color: '#6FA8DC', delay: '0.15s', dur: '3.0s' },
  { x: 405, y: 34, color: '#1E5631', delay: '0.4s', dur: '3.3s' },
  { x: 495, y: 22, color: '#F3E9D2', delay: '0.65s', dur: '2.8s' },
  { x: 585, y: 8, color: '#B5502D', delay: '0.2s', dur: '3.2s' },
  { x: 675, y: 12, color: '#6FA8DC', delay: '0.55s', dur: '3.5s' },
  { x: 765, y: 28, color: '#1E5631', delay: '0.1s', dur: '2.9s' },
  { x: 855, y: 37, color: '#F3E9D2', delay: '0.45s', dur: '3.2s' },
  { x: 945, y: 39, color: '#B5502D', delay: '0.3s', dur: '3.0s' },
  { x: 1035, y: 33, color: '#6FA8DC', delay: '0.6s', dur: '3.4s' },
  { x: 1125, y: 21, color: '#8B5E3C', delay: '0.2s', dur: '2.8s' },
  { x: 1215, y: 10, color: '#F3E9D2', delay: '0.5s', dur: '3.1s' },
  { x: 1305, y: 18, color: '#1E5631', delay: '0.15s', dur: '3.3s' },
  { x: 1395, y: 9, color: '#B5502D', delay: '0.35s', dur: '2.9s' }
];

/**
 * Guirnalda de banderines estilo feria que flamea con la brisa en el borde superior del Hero.
 */
export function WeekendBunting() {
  return (
    <div
      aria-hidden="true"
      className="weekend-bunting-enter pointer-events-none absolute inset-x-0 top-[112px] z-20 overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 94"
        preserveAspectRatio="none"
        className="h-12 w-full sm:h-16 lg:h-20"
      >
        <path
          d="M 0 2 Q 300 54 615 4 Q 930 56 1230 8 Q 1335 28 1440 4"
          fill="none"
          stroke="rgba(243, 233, 210, 0.58)"
          strokeWidth="2"
        />
        {BUNTING_FLAGS.map((flag, idx) => (
          <g
            key={idx}
            className="weekend-bunting-flag"
            style={
              {
                '--sway-delay': flag.delay,
                '--sway-dur': flag.dur
              } as CSSProperties
            }
          >
            <polygon
              points={`${flag.x - 21},${flag.y} ${flag.x + 21},${flag.y} ${flag.x},${flag.y + 42}`}
              fill={flag.color}
              stroke="rgba(28, 28, 28, 0.38)"
              strokeWidth="1.2"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Marquesina cinética festiva entre Hero y Agenda en Modo Fin de Semana.
 */
export function WeekendMarquee({ items }: { items: string[] }) {
  const [held, setHeld] = useState(false);

  const renderSet = (hidden: boolean) => (
    <div className="weekend-marquee-set flex items-center" aria-hidden={hidden || undefined}>
      {items.map((label, idx) => (
        <span
          key={`${hidden ? 'b' : 'a'}-${idx}`}
          className="inline-flex items-center whitespace-nowrap px-4 py-3 font-display text-lg font-semibold uppercase tracking-wide sm:text-xl"
        >
          <span>{label}</span>
          <span className="ml-6 text-pampa/65" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      data-surface="dark"
      className="relative z-10 border-y-2 border-carbon bg-ladrillo-dark text-pampa"
    >
      <div
        className={`weekend-marquee w-full ${held ? 'is-held' : ''}`}
        role="region"
        aria-label="Pulso del fin de semana en Mataderos"
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
      >
        <div className="weekend-marquee-track">
          {renderSet(false)}
          {renderSet(true)}
        </div>
      </div>
    </div>
  );
}

/**
 * Entrada en cascada al scrollear para tarjetas y filas durante el Modo Fin de Semana.
 */
export function WeekendReveal({
  enabled,
  delayMs = 0,
  className = '',
  children
}: {
  enabled: boolean;
  delayMs?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(!enabled);

  useEffect(() => {
    if (!enabled) {
      setRevealed(true);
      return;
    }
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setRevealed(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);

    const fallback = window.setTimeout(() => setRevealed(true), 1200);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [enabled]);

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      data-revealed={revealed ? 'true' : 'false'}
      style={{ '--stagger': `${delayMs}ms` } as CSSProperties}
      className={`weekend-reveal ${className}`}
    >
      {children}
    </div>
  );
}
