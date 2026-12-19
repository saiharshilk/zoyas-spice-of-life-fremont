import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { business, isSet } from '../content/business';
import { openStatus, type OpenStatus } from './hours';

const REDUCED = '(prefers-reduced-motion: reduce)';
export const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;

export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
export const useReducedMotionPref = () => useMedia(REDUCED);

/** null while hours are TODO, and during the first render so the static HTML never goes stale. */
export function useOpenStatus(): OpenStatus | null {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const { hours, timezone } = business;
    if (!isSet(hours)) return;
    const tick = () => setStatus(openStatus(hours, new Date(), timezone));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return status;
}

export function useInView(ref: RefObject<Element | null>, rootMargin = '0px', once = false) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && once) io.disconnect();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, once]);
  return inView;
}

/** Can this device run the live scenes well? `?3d=force` overrides it for testing. */
let cached: boolean | undefined;
export function can3D(): boolean {
  if (cached !== undefined) return cached;
  if (prefersReducedMotion()) return false;
  const flag = new URLSearchParams(location.search).get('3d');
  if (flag === 'force') return (cached = true);
  if (flag === 'off') return (cached = false);
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return (cached = false);
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return (cached = false);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return (cached = !/swiftshader|llvmpipe|software|basic render/i.test(name));
  } catch {
    return (cached = false);
  }
}

/**
 * When to start downloading 3D code. Desktop: once the page has loaded and the browser is idle.
 * Touch devices: at the first touch, scroll or key press, so a quick visit stays light.
 */
let activation: Promise<void> | undefined;
export function whenActivated(): Promise<void> {
  return (activation ??= new Promise((resolve) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const idle = () =>
        'requestIdleCallback' in window
          ? requestIdleCallback(() => resolve(), { timeout: 2500 })
          : setTimeout(resolve, 600);
      if (document.readyState === 'complete') idle();
      else window.addEventListener('load', idle, { once: true });
      return;
    }
    const events = ['pointerdown', 'touchstart', 'scroll', 'keydown'] as const;
    const go = () => {
      events.forEach((e) => window.removeEventListener(e, go));
      resolve();
    };
    events.forEach((e) => window.addEventListener(e, go, { passive: true }));
  }));
}
