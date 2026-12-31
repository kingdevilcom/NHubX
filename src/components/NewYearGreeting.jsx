import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useExperience } from '../context/ExperienceContext';

function readFirePalette() {
  const styles = getComputedStyle(document.documentElement);
  const parse = (name, fallback) => {
    const channels = styles.getPropertyValue(name).trim().split(/\s+/).map(Number);
    return channels.length === 3 && channels.every(Number.isFinite) ? channels : fallback;
  };
  return [
    parse('--fire-primary', [255, 60, 0]),
    parse('--fire-secondary', [255, 122, 0]),
    parse('--fire-hover', [249, 115, 22]),
  ];
}

function useDoodleFireworks(canvasRef, running) {
  useEffect(() => {
    if (!running) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const palette = readFirePalette();
    const hot = palette.map((channels) => channels.map((value) => Math.round(value + (255 - value) * 0.55)));
    let width = 0;
    let height = 0;
    let frame = 0;
    let rockets = [];
    let sparks = [];
    let elapsed = 0;
    let nextLaunchAt = 200;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      rockets.push({
        x: width * (0.06 + Math.random() * 0.88),
        y: height + 4,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(height * (0.013 + Math.random() * 0.006)),
        targetY: height * (0.12 + Math.random() * 0.4),
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    const explode = (rocket) => {
      const count = 32 + Math.floor(Math.random() * 12);
      const spread = Math.min(Math.max(height / 190, 0.8), 1.4);
      for (let index = 0; index < count; index += 1) {
        const angle = (Math.PI * 2 * index) / count + Math.random() * 0.18;
        const speed = (0.7 + Math.random() * 2.1) * spread;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          previousX: rocket.x,
          previousY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.014 + Math.random() * 0.014,
          size: 0.9 + Math.random() * 1.3,
          color: Math.random() < 0.35 ? hot[Math.floor(Math.random() * hot.length)] : rocket.color,
        });
      }
    };

    const draw = (time) => {
      const delta = Math.min((time - lastTime) / 16.67, 3);
      lastTime = time;
      elapsed += delta * 16.67;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (elapsed >= nextLaunchAt) {
        launch();
        nextLaunchAt = elapsed + 850 + Math.random() * 700;
      }

      rockets = rockets.filter((rocket) => {
        rocket.x += rocket.vx * delta;
        rocket.y += rocket.vy * delta;
        rocket.vy *= 0.994;
        const tailGradient = ctx.createLinearGradient(rocket.x, rocket.y, rocket.x, rocket.y + 16);
        tailGradient.addColorStop(0, `rgba(${hot[1].join(',')},0.85)`);
        tailGradient.addColorStop(1, `rgba(${rocket.color.join(',')},0)`);
        ctx.strokeStyle = tailGradient;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(rocket.x, rocket.y);
        ctx.lineTo(rocket.x - rocket.vx, rocket.y + 16);
        ctx.stroke();
        if (rocket.y <= rocket.targetY || rocket.vy > -0.35) {
          explode(rocket);
          return false;
        }
        return true;
      });

      sparks = sparks.filter((spark) => {
        spark.previousX = spark.x;
        spark.previousY = spark.y;
        spark.vx *= 0.974;
        spark.vy = spark.vy * 0.974 + 0.035 * delta;
        spark.x += spark.vx * delta;
        spark.y += spark.vy * delta;
        spark.life -= spark.decay * delta;
        if (spark.life <= 0) return false;
        ctx.strokeStyle = `rgba(${spark.color.join(',')},${Math.max(spark.life, 0).toFixed(3)})`;
        ctx.lineWidth = spark.size;
        ctx.beginPath();
        ctx.moveTo(spark.previousX, spark.previousY);
        ctx.lineTo(spark.x, spark.y);
        ctx.stroke();
        return true;
      });

      ctx.globalCompositeOperation = 'source-over';
      frame = requestAnimationFrame(draw);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    frame = requestAnimationFrame((time) => {
      lastTime = time;
      launch();
      draw(time);
    });

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [canvasRef, running]);
}

export default function NewYearGreeting() {
  const { newYear } = useExperience();
  const reduceMotion = useReducedMotion();
  const canvasRef = useRef(null);

  useDoodleFireworks(canvasRef, newYear.active && !reduceMotion);

  if (!newYear.active) return null;

  return (
    <section aria-label={`New Year ${newYear.year} greeting`} className="relative mx-auto mb-8 w-full max-w-2xl sm:mb-9">
      {reduceMotion ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 h-40 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgb(var(--fire-primary)/0.22),transparent_68%)]" />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-[min(100vw-1.5rem,720px)] -translate-x-1/2 -translate-y-1/2"
        />
      )}

      <p className="relative text-[11px] font-semibold uppercase tracking-[0.3em] text-nhubx-glow-secondary">
        NHubX wishes you a bright new year
      </p>
      <h2 className="relative mt-2 text-balance text-3xl font-black tracking-tight text-white sm:text-5xl">
        Happy New Year <span className="ny-fire-text">{newYear.year}</span>
      </h2>
      <p className="relative mx-auto mt-3 max-w-md text-pretty text-sm leading-relaxed text-gray-300 sm:text-base">
        More customers, steadier days, and a website that works as hard as you do.
      </p>
    </section>
  );
}
