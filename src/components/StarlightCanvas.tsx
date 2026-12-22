import { useEffect, useRef } from 'react';

interface StarlightCanvasProps {
  isPlaying: boolean;
  pulseCount: number;
}

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  driftY: number;
  driftX: number;
  phase: number;
  isGold: boolean;
}

interface NoteSpark {
  x: number;
  y: number;
  vy: number;
  vx: number;
  life: number;
  maxLife: number;
  size: number;
}

export function StarlightCanvas({ isPlaying, pulseCount }: StarlightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sparksRef = useRef<NoteSpark[]>([]);
  const playingRef = useRef(isPlaying);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (pulseCount === 0) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    // Emit 2 delicate golden starlight sparks rising when a music-box tine plays
    for (let i = 0; i < 2; i++) {
      sparksRef.current.push({
        x: width * (0.2 + Math.random() * 0.6),
        y: height * (0.35 + Math.random() * 0.45),
        vy: -0.35 - Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.35,
        life: 0,
        maxLife: 110 + Math.random() * 70,
        size: 1.4 + Math.random() * 1.8,
      });
    }
    if (sparksRef.current.length > 48) {
      sparksRef.current.splice(0, sparksRef.current.length - 48);
    }
  }, [pulseCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = Math.min(95, Math.max(45, Math.floor((width * height) / 17000)));
    const stars: StarParticle[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.45,
      alpha: 0.16 + Math.random() * 0.48,
      twinkleSpeed: 0.004 + Math.random() * 0.011,
      driftY: 0.06 + Math.random() * 0.16,
      driftX: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      isGold: Math.random() < 0.24,
    }));

    let frameId = 0;
    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      time += 1;

      for (const star of stars) {
        if (!reducedMotion) {
          star.y += star.driftY * (playingRef.current ? 1.25 : 0.75);
          star.x += star.driftX;
          if (star.y > height + 4) {
            star.y = -4;
            star.x = Math.random() * width;
          }
          if (star.x < -4) star.x = width + 4;
          if (star.x > width + 4) star.x = -4;
        }

        const twinkle = reducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(time * star.twinkleSpeed + star.phase);
        const a = star.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.isGold
          ? `rgba(235, 202, 128, ${a})`
          : `rgba(202, 222, 248, ${a})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        for (let i = sparksRef.current.length - 1; i >= 0; i--) {
          const s = sparksRef.current[i];
          s.x += s.vx;
          s.y += s.vy;
          s.life += 1;
          if (s.life >= s.maxLife) {
            sparksRef.current.splice(i, 1);
            continue;
          }
          const t = s.life / s.maxLife;
          const opacity = Math.sin(t * Math.PI) * 0.65;

          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 3);
          grad.addColorStop(0, `rgba(240, 215, 159, ${opacity})`);
          grad.addColorStop(1, 'rgba(240, 215, 159, 0)');
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
