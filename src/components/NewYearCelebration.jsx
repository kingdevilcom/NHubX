import { useCallback, useEffect, useRef, useState } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { useExperience } from '../context/ExperienceContext';

const SEEN_KEY = 'nhubx:new-year-2027-seen';

function hasSeenCelebration() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markCelebrationSeen() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Storage blocked: the celebration simply shows again on the next page.
  }
}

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

function useFireworks(canvasRef, running) {
  useEffect(() => {
    if (!running) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const palette = readFirePalette();
    const hot = palette.map((channels) => channels.map((value) => Math.round(value + (255 - value) * 0.55)));
    let width = 0;
    let height = 0;
    let scale = 1;
    let frame = 0;
    let rockets = [];
    let sparks = [];
    let nextLaunchAt = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    const burstUntil = 4200;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      scale = Math.min(Math.max(Math.min(width, height) / 720, 0.65), 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      rockets.push({
        x: width * (0.14 + Math.random() * 0.72),
        y: height + 8,
        vx: (Math.random() - 0.5) * 0.5 * scale,
        vy: -(height * (0.011 + Math.random() * 0.004)),
        targetY: height * (0.16 + Math.random() * 0.32),
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    const explode = (rocket) => {
      const count = 56 + Math.floor(Math.random() * 18);
      for (let index = 0; index < count; index += 1) {
        const angle = (Math.PI * 2 * index) / count + Math.random() * 0.16;
        const speed = (1.1 + Math.random() * 3.4) * scale;
        const channels = Math.random() < 0.32 ? hot[Math.floor(Math.random() * hot.length)] : rocket.color;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          previousX: rocket.x,
          previousY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1 + Math.random() * 1.6,
          color: channels,
        });
      }
    };

    const draw = (time) => {
      const delta = Math.min((time - lastTime) / 16.67, 3);
      lastTime = time;
      elapsed += delta * 16.67;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (elapsed >= nextLaunchAt && elapsed < burstUntil) {
        launch();
        if (Math.random() < 0.35) launch();
        nextLaunchAt = elapsed + 260 + Math.random() * 360;
      }

      rockets = rockets.filter((rocket) => {
        rocket.x += rocket.vx * delta;
        rocket.y += rocket.vy * delta;
        rocket.vy *= 0.992;
        const tailGradient = ctx.createLinearGradient(rocket.x, rocket.y, rocket.x, rocket.y + 18 * scale);
        tailGradient.addColorStop(0, `rgba(${hot[1].join(',')},0.9)`);
        tailGradient.addColorStop(1, `rgba(${rocket.color.join(',')},0)`);
        ctx.strokeStyle = tailGradient;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rocket.x, rocket.y);
        ctx.lineTo(rocket.x - rocket.vx, rocket.y + 18 * scale);
        ctx.stroke();
        if (rocket.y <= rocket.targetY || rocket.vy > -0.4) {
          explode(rocket);
          return false;
        }
        return true;
      });

      sparks = sparks.filter((spark) => {
        spark.previousX = spark.x;
        spark.previousY = spark.y;
        spark.vx *= 0.972;
        spark.vy = spark.vy * 0.972 + 0.055 * scale * delta;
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
      if (elapsed < burstUntil + 2400 || rockets.length || sparks.length) {
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame((time) => {
      lastTime = time;
      launch();
      draw(time);
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [canvasRef, running]);
}

export default function NewYearCelebration() {
  const { newYear } = useExperience();
  const reduceMotion = useReducedMotion();
  const [dismissed, setDismissed] = useState(hasSeenCelebration);
  const visible = newYear.active && !dismissed;
  const canvasRef = useRef(null);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);

  useFireworks(canvasRef, visible && !reduceMotion);

  const dismiss = useCallback(() => {
    markCelebrationSeen();
    setDismissed(true);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    previousFocus.current = document.activeElement;
    closeRef.current?.focus();
    const timer = window.setTimeout(dismiss, reduceMotion ? 4500 : 9000);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') dismiss();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus.current instanceof HTMLElement) previousFocus.current.focus();
    };
  }, [visible, reduceMotion, dismiss]);

  if (!visible) return null;

  return (
    <Motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Happy New Year ${newYear.year}`}
      onClick={dismiss}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-nhubx-bg-primary/90 px-4 backdrop-blur-sm"
    >
      {reduceMotion ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgb(var(--fire-primary)/0.28),transparent_65%)]" />
      ) : (
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-nhubx-bg-primary to-transparent" />

      <Motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.15, ease: 'easeOut' }}
        className="relative z-10 mx-auto max-w-xl text-center"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-nhubx-glow-secondary sm:text-xs">
          NHubX · Matara, Sri Lanka
        </p>
        <h2 className="mt-4 text-balance text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Happy New Year
        </h2>
        <p className="mt-1 bg-gradient-to-r from-nhubx-glow-primary via-nhubx-glow-secondary to-nhubx-glow-hover bg-clip-text text-6xl font-black leading-none tracking-tight text-transparent sm:text-8xl">
          {newYear.year}
        </p>
        <p className="mx-auto mt-5 max-w-sm text-pretty text-sm leading-relaxed text-gray-300 sm:text-base">
          Wishing you a bright, bold year ahead — thank you for building with us.
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={dismiss}
          className="mt-8 inline-flex items-center justify-center rounded-xl bg-nhubx-glow-primary px-6 py-3 text-sm font-bold text-black shadow-glow transition hover:bg-nhubx-glow-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nhubx-glow-primary"
        >
          Continue to site
        </button>
      </Motion.div>
    </Motion.div>
  );
}
