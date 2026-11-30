import { useMemo } from 'react';
import { motion } from 'motion/react';
import type { ParticlePreset } from '../types/invitation';

interface AmbientParticlesProps {
  preset: ParticlePreset;
  active: boolean;
  contained?: boolean;
}

const SPRITE_MAP: Record<Exclude<ParticlePreset, 'none'>, string> = {
  lotus: '/images/petals/petal-lotus.png',
  rose: '/images/petals/petal-crimson.png',
  jasmine: '/images/petals/petal-jasmine.png',
  gold: '/images/petals/petal-gold.png',
};

export function AmbientParticles({
  preset,
  active,
  contained = false,
}: AmbientParticlesProps) {
  const items = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const seed = (idx * 37 + 13) % 100;
      return {
        id: idx,
        left: `${6 + ((idx * 8.1) % 88)}%`,
        size: preset === 'gold' ? 10 + (seed % 9) : 16 + (seed % 14),
        duration: 13 + (seed % 9),
        delay: (idx * 1.15) % 9,
        drift: (idx % 2 === 0 ? 1 : -1) * (18 + (seed % 24)),
        rotateStart: (seed * 3.6) % 360,
        opacity: preset === 'gold' ? 0.55 : 0.62,
      };
    });
  }, [preset]);

  if (!active || preset === 'none') return null;

  const sprite = SPRITE_MAP[preset];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-25 overflow-hidden ${
        contained ? 'absolute' : 'fixed mx-auto min-[480px]:max-w-[430px]'
      }`}
    >
      {items.map((p) => (
        <motion.img
          key={p.id}
          src={sprite}
          alt=""
          initial={{
            y: -40,
            x: 0,
            rotate: p.rotateStart,
            opacity: 0,
          }}
          animate={{
            y: ['0vh', '105vh'],
            x: [0, p.drift, -p.drift * 0.5, p.drift * 0.3],
            rotate: [p.rotateStart, p.rotateStart + 220],
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
          }}
          className="absolute top-0 select-none object-contain"
        />
      ))}
    </div>
  );
}
