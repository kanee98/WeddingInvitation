import type { CSSProperties, ReactNode } from 'react';
import { getThemePalette, normalizeThemeId } from '../config/presets';
import { getThemeCssProperties } from '../hooks/useEventConfig';
import type { EventConfig } from '../types/event';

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
  const safeThemeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(safeThemeId);
  const motif = palette.motif ?? 'heart-pearl';
  const layoutVariant = config.layoutVariant ?? palette.layoutVariant;
  const cardShape = palette.cardShape ?? 'classic';
  const useGoldFoil = palette.tier === 'signature' || palette.mode === 'dark';
  const vars: CSSProperties | undefined = scopedVars
    ? getThemeCssProperties(safeThemeId, config.customColors)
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
