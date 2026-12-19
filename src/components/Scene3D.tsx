import { Component, Suspense, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { can3D, useInView, useReducedMotionPref, whenActivated } from '../lib/hooks';

export type SceneProps = { active: boolean; onReady: () => void };

/** If the scene throws (context lost, shader refused), the poster simply stays. */
class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Props<P> = {
  scene: ComponentType<SceneProps & P>;
  sceneProps: P;
  poster: ReactNode;
  label: string;
  className?: string;
  /** Where CSS steam sits on the poster, in %. Used only when the live scene cannot run. */
  steam: { x: number; y: number }[];
  onLive?: () => void;
  children?: ReactNode;
};

export function Scene3D<P extends object>({ scene: Scene, sceneProps, poster, label, className = '', steam, onLive, children }: Props<P>) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, '300px', true);
  const visible = useInView(ref);
  const reduced = useReducedMotionPref();
  const [status, setStatus] = useState<'poster' | 'loading' | 'live' | 'fallback'>('poster');
  const [awake, setAwake] = useState(true);

  useEffect(() => {
    if (!near) return;
    let on = true;
    if (!can3D()) {
      setStatus('fallback');
      return;
    }
    whenActivated().then(() => on && setStatus((s) => (s === 'poster' ? 'loading' : s)));
    return () => {
      on = false;
    };
  }, [near]);

  useEffect(() => {
    const onVis = () => setAwake(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const ready = useCallback(() => {
    setStatus('live');
    onLive?.();
  }, [onLive]);

  const mount = !reduced && (status === 'loading' || status === 'live');
  return (
    <div ref={ref} className={`relative isolate overflow-hidden ${className}`} data-scene={reduced ? 'poster' : status}>
      <div role="img" aria-label={label} className="absolute inset-0">
        <div className="absolute inset-0">{poster}</div>
        {status === 'fallback' && !reduced && steam.map((s, i) => (
          <span key={i} className="css-steam" style={{ insetInlineStart: `${s.x}%`, top: `${s.y}%`, animationDelay: `${i * -1.7}s` }} />
        ))}
        {mount && (
          <div className="absolute inset-0 transition-opacity duration-500" style={{ opacity: status === 'live' ? 1 : 0 }}>
            <Guard onFail={() => setStatus('fallback')}>
              <Suspense fallback={null}>
                <Scene {...sceneProps} active={visible && awake} onReady={ready} />
              </Suspense>
            </Guard>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
