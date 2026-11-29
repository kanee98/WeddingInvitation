import type { CSSProperties, ReactNode } from 'react';
import { THEME_PALETTES } from '../config/presets';
import { getThemeCssProperties } from '../hooks/useEventConfig';
import type { EventConfig } from '../types/event';

const GOLD_FOIL_THEMES = new Set([
  'lotus-mandala',
  'golden-peony',
  'kandyan-mural',
  'kandyan-royal',
  'muhurtham',
  'airforce-sabre',
  'royal-burgundy',
  'emerald-peacock',
  'midnight-sapphire',
]);

interface InvitationCanvasShellProps {
  config: EventConfig;
  scopedVars?: boolean;
  children: ReactNode;
}

export function InvitationCanvasShell({
  config,
  scopedVars = false,
  children,
}: InvitationCanvasShellProps) {
  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const motif = palette.motif ?? 'classic-editorial';
  const layoutVariant =
    config.layoutVariant ?? palette.layoutVariant ?? 'classic-editorial';
  const cardShape = palette.cardShape ?? 'classic';
  const useGoldFoil = GOLD_FOIL_THEMES.has(config.themeId);
  const vars: CSSProperties | undefined = scopedVars
    ? getThemeCssProperties(config.themeId, config.customColors)
    : undefined;

  return (
    <div
      style={vars}
      data-theme-mode={palette.mode}
      data-design-motif={motif}
      data-layout-variant={layoutVariant}
      data-card-shape={cardShape}
      data-gold-foil={useGoldFoil ? 'true' : 'false'}
      className="@container relative min-h-full bg-[var(--color-bg)] paper-grain text-[var(--color-ink)] transition-colors duration-500"
    >
      {children}
    </div>
  );
}
