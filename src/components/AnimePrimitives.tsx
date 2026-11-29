import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { animate, stagger, svg } from 'animejs';

/**
 * Staggered word/phrase reveal powered by Anime.js v4.
 * Wraps words cleanly so long names (e.g. "Kavindi & Dhananjaya") never clip on 390px mobile.
 */
export function AnimeRevealText({
  text,
  className = '',
  delayMs = 0,
  as = 'span',
}: {
  text: string;
  className?: string;
  delayMs?: number;
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3';
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const words = text.trim().split(/\s+/).filter(Boolean);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const targets = el.querySelectorAll<HTMLElement>('[data-anime-word]');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          animate(targets, {
            y: [22, 0],
            opacity: [0, 1],
            rotateZ: [1.5, 0],
            delay: stagger(55, { start: delayMs }),
            duration: 900,
            ease: 'outExpo',
          });
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [text, delayMs]);

  const Tag = as;
  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        rootRef.current = node;
      }}
      className={`inline-flex flex-wrap items-baseline justify-center gap-x-[0.26em] gap-y-1 max-w-full ${className}`}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block px-0.5 py-0.5 max-w-full">
          <span data-anime-word className="inline-block opacity-0 will-change-transform break-words">
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Self-drawing fine-line gold foil Air Force Sovereign Wings & Crossed Sabres SVG crest
 * animated via Anime.js v4 `svg.createDrawable`.
 */
export function AnimeAirForceCrest({ className = 'w-56 h-24' }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const goldId = `afGoldFoil_${rawId}`;
  const silverId = `afSilverBlade_${rawId}`;

  useEffect(() => {
    const root = svgRef.current;
    if (!root) return;
    const paths = root.querySelectorAll<SVGGeometryElement>('[data-draw]');
    if (!paths.length) return;

    const drawables = svg.createDrawable(paths);
    const anim = animate(drawables, {
      draw: ['0 0', '0 1'],
      opacity: [0.35, 1],
      delay: stagger(45),
      duration: 950,
      ease: 'outCubic',
    });

    const star = root.querySelector<HTMLElement>('[data-star]');
    if (star) {
      animate(star, {
        scale: [0.5, 1],
        opacity: [0, 1],
        rotate: [-20, 0],
        delay: 250,
        duration: 850,
        ease: 'outBack',
      });
    }

    return () => {
      anim.pause();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 360 130"
      fill="none"
      className={`select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8892D" />
          <stop offset="35%" stopColor="#F8E3A3" />
          <stop offset="55%" stopColor="#FFF5D6" />
          <stop offset="80%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A6F1E" />
        </linearGradient>
        <linearGradient id={silverId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94A8C4" />
          <stop offset="50%" stopColor="#F1F6FC" />
          <stop offset="100%" stopColor="#B8CAE0" />
        </linearGradient>
      </defs>

      {/* Crossed Ceremonial Officer Sabres */}
      <path
        data-draw
        d="M112 108 C148 82, 196 46, 248 14"
        stroke={`url(#${silverId})`}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M248 108 C212 82, 164 46, 112 14"
        stroke={`url(#${silverId})`}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {/* Gold Sabre Hilts & Handguards */}
      <path
        data-draw
        d="M98 118 L114 106 M108 101 C115 99, 120 105, 116 112"
        stroke={`url(#${goldId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M262 118 L246 106 M252 101 C245 99, 240 105, 244 112"
        stroke={`url(#${goldId})`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Left Sculpted Sovereign Aviator Wing */}
      <path
        data-draw
        d="M150 58 C114 48, 62 34, 16 26 C42 40, 88 52, 146 64"
        stroke={`url(#${goldId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M148 65 C112 58, 68 48, 32 42 C54 54, 96 63, 146 70"
        stroke={`url(#${goldId})`}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M148 71 C116 67, 78 60, 50 56 C70 66, 106 72, 148 76"
        stroke={`url(#${goldId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M150 77 C124 76, 94 72, 72 70 C90 78, 118 81, 152 81"
        stroke={`url(#${goldId})`}
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Right Sculpted Sovereign Aviator Wing */}
      <path
        data-draw
        d="M210 58 C246 48, 298 34, 344 26 C318 40, 272 52, 214 64"
        stroke={`url(#${goldId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M212 65 C248 58, 292 48, 328 42 C306 54, 264 63, 214 70"
        stroke={`url(#${goldId})`}
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M212 71 C244 67, 282 60, 310 56 C290 66, 254 72, 212 76"
        stroke={`url(#${goldId})`}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        data-draw
        d="M210 77 C236 76, 266 72, 288 70 C270 78, 242 81, 208 81"
        stroke={`url(#${goldId})`}
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Central Laurel Shield & Officer Star */}
      <circle
        data-draw
        cx="180"
        cy="66"
        r="24"
        fill="#08162E"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
      />
      <circle
        data-draw
        cx="180"
        cy="66"
        r="19"
        stroke={`url(#${goldId})`}
        strokeWidth="0.75"
        strokeDasharray="2 2"
      />
      <g data-star style={{ transformOrigin: '180px 66px' }}>
        <path
          d="M180 49 L183.8 61.2 L196 62 L185.8 68.8 L189.2 81 L180 73.2 L170.8 81 L174.2 68.8 L164 62 L176.2 61.2 Z"
          fill={`url(#${goldId})`}
        />
      </g>
      <path
        data-draw
        d="M180 30 L182.5 36 L180 39 L177.5 36 Z"
        stroke={`url(#${goldId})`}
        strokeWidth="1.2"
        fill={`url(#${goldId})`}
      />
    </svg>
  );
}

/**
 * Self-drawing Botanical / Filigree Divider powered by Anime.js v4 SVG line drawing.
 */
export function AnimeFiligreeDivider({ className = '' }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const root = svgRef.current;
    if (!root) return;
    const paths = root.querySelectorAll<SVGGeometryElement>('[data-filigree]');
    if (!paths.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          const drawables = svg.createDrawable(paths);
          animate(drawables, {
            draw: ['0 0', '0 1'],
            opacity: [0, 1],
            delay: stagger(110),
            duration: 1400,
            ease: 'outQuart',
          });
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 280 28"
      fill="none"
      className={`mx-auto w-48 h-6 text-[var(--color-accent)] select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <path
        data-filigree
        d="M12 14 H114 C122 14, 126 6, 134 6 C138 6, 140 10, 140 14"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        data-filigree
        d="M268 14 H166 C158 14, 154 6, 146 6 C142 6, 140 10, 140 14"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        data-filigree
        d="M126 14 C132 22, 148 22, 154 14"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <circle cx="140" cy="14" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Interactive 3D Perspective Tilt Card with subtle specular foil sheen.
 */
export function ParallaxTiltCard({
  children,
  className = '',
  style,
  maxTilt = 4.5,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  maxTilt?: number;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [glare, setGlare] = useState({ x: 50, y: 30, opacity: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rotY = (nx - 0.5) * maxTilt * 2;
    const rotX = (0.5 - ny) * maxTilt * 2;
    animate(el, {
      rotateX: rotX,
      rotateY: rotY,
      duration: 380,
      ease: 'outCubic',
    });
    setGlare({ x: nx * 100, y: ny * 100, opacity: 0.16 });
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    animate(el, {
      rotateX: 0,
      rotateY: 0,
      duration: 750,
      ease: 'outElastic(1, .6)',
    });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div style={{ perspective: '1400px' }} className="w-full flex justify-center">
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ transformStyle: 'preserve-3d', ...style }}
        className={`relative will-change-transform ${className}`}
      >
        {children}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,250,230,0.85), transparent 58%)`,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Scroll-driven vertical parallax wrapper that works in both normal window scroll
 * AND inside SuperAdminDashboard's scrollable preview container.
 */
export function ScrollDepthParallax({
  children,
  speed = -28,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Find nearest scrollable ancestor if inside Studio preview, plus window
    let scrollParent: HTMLElement | Window = window;
    let cursor: HTMLElement | null = el.parentElement;
    while (cursor) {
      const oy = window.getComputedStyle(cursor).overflowY;
      if (oy === 'auto' || oy === 'scroll') {
        scrollParent = cursor;
        break;
      }
      cursor = cursor.parentElement;
    }

    let rafId = 0;
    const update = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const clamped = Math.max(-1.2, Math.min(1.2, progress));
      ref.current.style.transform = `translate3d(0, ${(clamped * speed).toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    scrollParent.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      scrollParent.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
