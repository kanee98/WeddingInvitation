import { motion } from 'framer-motion';
import type { EventType, ParticleStyle } from '../types/event';
import { PETAL_SPRITE_URLS } from '../config/themeArtworks';

interface FlowerPetalsProps {
  active: boolean;
  eventType: EventType;
  particleStyle?: ParticleStyle;
  contained?: boolean;
}

interface PetalSpec {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  swayDuration: number;
  rotateStart: number;
  rotateEnd: number;
  opacity: number;
  variant: 0 | 1 | 2 | 3;
}

const CONTINUOUS_PETALS: PetalSpec[] = [
  { id: 1, left: '4%', size: 16, duration: 13.5, delay: 0.0, sway: 28, swayDuration: 3.8, rotateStart: -20, rotateEnd: 140, opacity: 0.68, variant: 0 },
  { id: 2, left: '10%', size: 12, duration: 17.0, delay: 1.4, sway: -24, swayDuration: 4.4, rotateStart: 30, rotateEnd: -120, opacity: 0.55, variant: 1 },
  { id: 3, left: '16%', size: 18, duration: 14.5, delay: 0.5, sway: 32, swayDuration: 4.1, rotateStart: 10, rotateEnd: 170, opacity: 0.65, variant: 2 },
  { id: 4, left: '23%', size: 13, duration: 18.5, delay: 3.2, sway: -22, swayDuration: 5.0, rotateStart: -45, rotateEnd: 95, opacity: 0.52, variant: 3 },
  { id: 5, left: '29%', size: 15, duration: 15.0, delay: 0.9, sway: 26, swayDuration: 3.9, rotateStart: 25, rotateEnd: -140, opacity: 0.64, variant: 0 },
  { id: 6, left: '36%', size: 11, duration: 19.5, delay: 4.8, sway: -28, swayDuration: 4.8, rotateStart: 0, rotateEnd: 160, opacity: 0.48, variant: 1 },
  { id: 7, left: '43%', size: 17, duration: 14.0, delay: 2.1, sway: 30, swayDuration: 4.2, rotateStart: -15, rotateEnd: 130, opacity: 0.62, variant: 2 },
  { id: 8, left: '50%', size: 13, duration: 16.5, delay: 0.3, sway: -26, swayDuration: 4.6, rotateStart: 40, rotateEnd: -110, opacity: 0.58, variant: 0 },
  { id: 9, left: '57%', size: 16, duration: 15.5, delay: 5.4, sway: 24, swayDuration: 4.0, rotateStart: -30, rotateEnd: 150, opacity: 0.62, variant: 3 },
  { id: 10, left: '63%', size: 12, duration: 18.0, delay: 1.7, sway: -30, swayDuration: 4.7, rotateStart: 15, rotateEnd: -135, opacity: 0.52, variant: 1 },
  { id: 11, left: '70%', size: 18, duration: 13.8, delay: 3.9, sway: 34, swayDuration: 3.9, rotateStart: -10, rotateEnd: 165, opacity: 0.66, variant: 2 },
  { id: 12, left: '76%', size: 14, duration: 17.2, delay: 0.7, sway: -24, swayDuration: 4.5, rotateStart: 35, rotateEnd: -125, opacity: 0.56, variant: 0 },
  { id: 13, left: '83%', size: 16, duration: 14.8, delay: 2.8, sway: 28, swayDuration: 4.2, rotateStart: -25, rotateEnd: 145, opacity: 0.64, variant: 1 },
  { id: 14, left: '89%', size: 12, duration: 19.0, delay: 6.1, sway: -22, swayDuration: 5.1, rotateStart: 20, rotateEnd: -115, opacity: 0.5, variant: 3 },
  { id: 15, left: '94%', size: 15, duration: 15.8, delay: 1.1, sway: 26, swayDuration: 4.3, rotateStart: -35, rotateEnd: 155, opacity: 0.6, variant: 2 },
  { id: 16, left: '97%', size: 13, duration: 16.8, delay: 4.2, sway: -26, swayDuration: 4.6, rotateStart: 12, rotateEnd: -130, opacity: 0.54, variant: 0 },
];

// Celebratory radial burst petals erupting from behind the envelope seal on click
const ENVELOPE_BURST_PETALS = [
  { id: 'b1', x: -210, yPeak: -180, yEnd: 380, size: 20, rot: -145, delay: 0.02, variant: 1 as const },
  { id: 'b2', x: -165, yPeak: -230, yEnd: 340, size: 17, rot: 120, delay: 0.05, variant: 0 as const },
  { id: 'b3', x: -110, yPeak: -260, yEnd: 410, size: 22, rot: -95, delay: 0.0, variant: 2 as const },
  { id: 'b4', x: -65, yPeak: -280, yEnd: 360, size: 16, rot: 155, delay: 0.08, variant: 3 as const },
  { id: 'b5', x: -20, yPeak: -295, yEnd: 420, size: 19, rot: -110, delay: 0.03, variant: 0 as const },
  { id: 'b6', x: 30, yPeak: -290, yEnd: 390, size: 21, rot: 135, delay: 0.04, variant: 1 as const },
  { id: 'b7', x: 80, yPeak: -265, yEnd: 365, size: 18, rot: -130, delay: 0.07, variant: 2 as const },
  { id: 'b8', x: 130, yPeak: -235, yEnd: 410, size: 20, rot: 110, delay: 0.01, variant: 0 as const },
  { id: 'b9', x: 180, yPeak: -195, yEnd: 350, size: 17, rot: -160, delay: 0.06, variant: 3 as const },
  { id: 'b10', x: 225, yPeak: -160, yEnd: 395, size: 22, rot: 140, delay: 0.03, variant: 1 as const },
  { id: 'b11', x: -140, yPeak: -145, yEnd: 320, size: 15, rot: 85, delay: 0.12, variant: 2 as const },
  { id: 'b12', x: 145, yPeak: -150, yEnd: 335, size: 16, rot: -90, delay: 0.14, variant: 0 as const },
  { id: 'b13', x: -50, yPeak: -210, yEnd: 375, size: 18, rot: 175, delay: 0.1, variant: 1 as const },
  { id: 'b14', x: 55, yPeak: -215, yEnd: 380, size: 17, rot: -120, delay: 0.11, variant: 3 as const },
];

function getPetalSpriteUrl(
  eventType: EventType,
  variant: 0 | 1 | 2 | 3,
  particleStyle: ParticleStyle = 'rose-lotus'
): string {
  if (particleStyle === 'gold-dust') {
    return PETAL_SPRITE_URLS.gold;
  }
  if (particleStyle === 'jasmine-white') {
    const jasmineMix = [
      PETAL_SPRITE_URLS.jasmine,
      PETAL_SPRITE_URLS.jasmine,
      PETAL_SPRITE_URLS.lotus,
      PETAL_SPRITE_URLS.gold,
    ] as const;
    return jasmineMix[variant];
  }
  if (eventType === 'birthday') {
    const birthdayMix = [
      PETAL_SPRITE_URLS.gold,
      PETAL_SPRITE_URLS.lotus,
      PETAL_SPRITE_URLS.jasmine,
      PETAL_SPRITE_URLS.crimson,
    ] as const;
    return birthdayMix[variant];
  }
  // Royal Wedding & Heritage mix: Jasmine Pichcha blossom, Blush Lotus petal, Crimson Velvet Rose & Gold Leaf
  const royalMix = [
    PETAL_SPRITE_URLS.jasmine,
    PETAL_SPRITE_URLS.lotus,
    PETAL_SPRITE_URLS.crimson,
    PETAL_SPRITE_URLS.gold,
  ] as const;
  return royalMix[variant];
}

function PetalShape({
  size,
  eventType,
  variant,
  particleStyle = 'rose-lotus',
}: {
  size: number;
  eventType: EventType;
  variant: 0 | 1 | 2 | 3;
  particleStyle?: ParticleStyle;
}) {
  if (particleStyle === 'gold-dust' && variant % 2 === 1) {
    const speckSize = Math.max(5, Math.round(size * 0.45));
    return (
      <span
        className="block rounded-full"
        style={{
          width: speckSize,
          height: speckSize,
          background: 'radial-gradient(circle at 30% 30%, #FFFDF2, #F2D584 60%, #B98A2F)',
          boxShadow: `0 0 ${speckSize + 5}px rgba(242, 213, 132, 0.85)`,
        }}
      />
    );
  }

  const spriteUrl = getPetalSpriteUrl(eventType, variant, particleStyle);
  const renderPx = Math.max(16, Math.round(size * 1.48));

  return (
    <img
      src={spriteUrl}
      alt=""
      aria-hidden="true"
      draggable={false}
      width={renderPx}
      height={renderPx}
      className="block pointer-events-none select-none object-contain"
      style={{
        width: renderPx,
        height: renderPx,
        filter: 'drop-shadow(0 3px 5px rgba(28, 16, 12, 0.22))',
      }}
    />
  );
}

/**
 * Continuous gentle flower petal rain across the invitation screen.
 * Starts smoothly once the envelope has been clicked.
 */
export function FlowerPetals({
  active,
  eventType,
  particleStyle = 'rose-lotus',
  contained = false,
}: FlowerPetalsProps) {
  if (!active || particleStyle === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${contained ? 'absolute' : 'fixed'} inset-0 z-30 overflow-hidden`}
    >
      {CONTINUOUS_PETALS.map((petal) => (
        <div
          key={petal.id}
          className="absolute -top-10"
          style={{
            left: petal.left,
            opacity: petal.opacity,
            animation: `petalFallLoop ${petal.duration}s linear ${petal.delay}s infinite`,
          }}
        >
          <div
            style={{
              ['--sway-x' as string]: `${petal.sway}px`,
              ['--rot-start' as string]: `${petal.rotateStart}deg`,
              ['--rot-end' as string]: `${petal.rotateEnd}deg`,
              animation: `petalFlutter ${petal.swayDuration}s ease-in-out ${petal.delay}s infinite alternate`,
            }}
          >
            <PetalShape
              size={petal.size}
              eventType={eventType}
              variant={petal.variant}
              particleStyle={particleStyle}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Celebratory flower petal burst erupting from the envelope & wax seal
 * at the exact moment the user clicks to unseal the invitation.
 */
export function EnvelopePetalBurst({
  active,
  eventType,
  particleStyle = 'rose-lotus',
}: {
  active: boolean;
  eventType: EventType;
  particleStyle?: ParticleStyle;
}) {
  if (!active || particleStyle === 'none') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[48%] z-50"
    >
      {ENVELOPE_BURST_PETALS.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0.25, opacity: 0, rotate: 0 }}
          animate={{
            x: [0, p.x * 0.65, p.x],
            y: [0, p.yPeak, p.yEnd],
            scale: [0.3, 1.08, 0.85],
            opacity: [0, 0.96, 0.85, 0],
            rotate: [0, p.rot * 0.5, p.rot],
          }}
          transition={{
            duration: 1.55,
            delay: p.delay,
            times: [0, 0.34, 1],
            ease: [0.18, 0.72, 0.32, 1],
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          <PetalShape
            size={p.size}
            eventType={eventType}
            variant={p.variant}
            particleStyle={particleStyle}
          />
        </motion.div>
      ))}
    </div>
  );
}

