import type { DesignMotif, EventConfig, LayoutVariant, ThemeId } from '../types/event';
import { THEME_PALETTES } from './presets';

export const PETAL_SPRITE_URLS = {
  crimson: '/images/petals/petal-crimson.png',
  lotus: '/images/petals/petal-lotus.png',
  jasmine: '/images/petals/petal-jasmine.png',
  gold: '/images/petals/petal-gold.png',
} as const;

export const WAX_SEAL_URLS = {
  gold: '/images/envelopes/wax-seal-gold.png',
  crimson: '/images/envelopes/wax-seal-crimson.png',
  emerald: '/images/envelopes/wax-seal-emerald.png',
  obsidian: '/images/envelopes/wax-seal-obsidian.png',
} as const;

export const PAPER_LINEN_URL = '/images/envelopes/paper-linen.png';

export const THEME_CARD_TEXTURES = {
  beeraluLaceFrame: '/images/themes/beeralu-lace-frame.png',
  goldenPeony: '/images/themes/golden-peony-backdrop.png',
  lotusMandala: '/images/themes/lotus-mandala-backdrop.png',
  emeraldSilk: '/images/themes/emerald-silk-texture.png',
  burgundyVelvet: '/images/themes/burgundy-velvet-texture.png',
  midnightVelvet: '/images/themes/midnight-velvet-texture.png',
  muhurthamGopuram: '/images/themes/muhurtham-gopuram.png',
  muhurthamMandapam: '/images/themes/muhurtham-mandapam.png',
  muhurthamVilakku: '/images/themes/muhurtham-vilakku.png',
} as const;

export interface ResolvedThemeArtwork {
  cardTextureUrl: string;
  heroTextureUrl: string | null;
  scheduleTextureUrl: string | null;
  envelopeSurfaceUrl: string;
  waxSealUrl: string;
  isDarkSurface: boolean;
  isMuhurtham: boolean;
  isBeeralu: boolean;
  isPeony: boolean;
  isMandala: boolean;
  showFlankingLamps: boolean;
  preserveEditorialHero: boolean;
}

export function resolveThemeArtwork(
  config: Pick<EventConfig, 'themeId' | 'layoutVariant'> & { motif?: DesignMotif }
): ResolvedThemeArtwork {
  const palette = THEME_PALETTES[config.themeId] ?? THEME_PALETTES['ivory-gold'];
  const motif: DesignMotif = config.motif ?? palette.motif ?? 'classic-editorial';
  const layout: LayoutVariant = config.layoutVariant ?? palette.layoutVariant ?? 'classic-editorial';
  const themeId: ThemeId = config.themeId;

  // Preserve the signature Udarata Crimson & Sovereign Gold editorial experience intact
  if (themeId === 'kandyan-royal' && layout === 'classic-editorial') {
    return {
      cardTextureUrl: PAPER_LINEN_URL,
      heroTextureUrl: null,
      scheduleTextureUrl: null,
      envelopeSurfaceUrl: PAPER_LINEN_URL,
      waxSealUrl: WAX_SEAL_URLS.crimson,
      isDarkSurface: false,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: true,
    };
  }

  // Muhurtham Sacred Temple Scroll
  if (themeId === 'muhurtham' || motif === 'muhurtham-temple' || layout === 'heritage-mural') {
    return {
      cardTextureUrl: PAPER_LINEN_URL,
      heroTextureUrl: THEME_CARD_TEXTURES.muhurthamGopuram,
      scheduleTextureUrl: THEME_CARD_TEXTURES.muhurthamMandapam,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.muhurthamGopuram,
      waxSealUrl: WAX_SEAL_URLS.gold,
      isDarkSurface: false,
      isMuhurtham: true,
      isBeeralu: false,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: true,
      preserveEditorialHero: false,
    };
  }

  // Southern Beeralu Bobbin Lace Letterpress
  if (themeId === 'beeralu-frame' || motif === 'beeralu-lace' || layout === 'beeralu-letterpress') {
    return {
      cardTextureUrl: PAPER_LINEN_URL,
      heroTextureUrl: THEME_CARD_TEXTURES.beeraluLaceFrame,
      scheduleTextureUrl: PAPER_LINEN_URL,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.beeraluLaceFrame,
      waxSealUrl: WAX_SEAL_URLS.gold,
      isDarkSurface: false,
      isMuhurtham: false,
      isBeeralu: true,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Golden Peony & Soft Light Botanical Suites
  if (
    themeId === 'golden-peony' ||
    themeId === 'terracotta-ivory' ||
    themeId === 'champagne-olive' ||
    themeId === 'plum-orchid' ||
    themeId === 'rose-velvet' ||
    motif === 'golden-peony'
  ) {
    return {
      cardTextureUrl: PAPER_LINEN_URL,
      heroTextureUrl: THEME_CARD_TEXTURES.goldenPeony,
      scheduleTextureUrl: THEME_CARD_TEXTURES.goldenPeony,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.goldenPeony,
      waxSealUrl: WAX_SEAL_URLS.gold,
      isDarkSurface: false,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: true,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Sacred Lotus Mandala / Kandyan Mural Temple Foil
  if (
    themeId === 'lotus-mandala' ||
    themeId === 'kandyan-mural' ||
    motif === 'lotus-mandala' ||
    motif === 'kandyan-mural' ||
    layout === 'lotus-mandala'
  ) {
    return {
      cardTextureUrl: PAPER_LINEN_URL,
      heroTextureUrl: THEME_CARD_TEXTURES.lotusMandala,
      scheduleTextureUrl: THEME_CARD_TEXTURES.lotusMandala,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.lotusMandala,
      waxSealUrl: themeId === 'kandyan-mural' ? WAX_SEAL_URLS.crimson : WAX_SEAL_URLS.gold,
      isDarkSurface: false,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: false,
      isMandala: true,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Royal Emerald Kanchipuram Silk
  if (themeId === 'emerald-peacock' || motif === 'emerald-royal') {
    return {
      cardTextureUrl: THEME_CARD_TEXTURES.emeraldSilk,
      heroTextureUrl: THEME_CARD_TEXTURES.emeraldSilk,
      scheduleTextureUrl: THEME_CARD_TEXTURES.emeraldSilk,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.emeraldSilk,
      waxSealUrl: WAX_SEAL_URLS.emerald,
      isDarkSurface: true,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Royal Burgundy Velvet & Florentine Gold (dark-mode velvet suite)
  if (themeId === 'royal-burgundy') {
    return {
      cardTextureUrl: THEME_CARD_TEXTURES.burgundyVelvet,
      heroTextureUrl: THEME_CARD_TEXTURES.burgundyVelvet,
      scheduleTextureUrl: THEME_CARD_TEXTURES.burgundyVelvet,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.burgundyVelvet,
      waxSealUrl: WAX_SEAL_URLS.crimson,
      isDarkSurface: true,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Dark Obsidian / Sapphire / Noir Velvet
  if (
    themeId === 'midnight-noir' ||
    themeId === 'midnight-sapphire' ||
    themeId === 'champagne-soiree' ||
    palette.mode === 'dark'
  ) {
    return {
      cardTextureUrl: THEME_CARD_TEXTURES.midnightVelvet,
      heroTextureUrl: THEME_CARD_TEXTURES.midnightVelvet,
      scheduleTextureUrl: THEME_CARD_TEXTURES.midnightVelvet,
      envelopeSurfaceUrl: THEME_CARD_TEXTURES.midnightVelvet,
      waxSealUrl: WAX_SEAL_URLS.obsidian,
      isDarkSurface: true,
      isMuhurtham: false,
      isBeeralu: false,
      isPeony: false,
      isMandala: false,
      showFlankingLamps: false,
      preserveEditorialHero: false,
    };
  }

  // Classic Editorial / Ivory Gold / Sage / Mint / Monochrome Linen
  return {
    cardTextureUrl: PAPER_LINEN_URL,
    heroTextureUrl: null,
    scheduleTextureUrl: PAPER_LINEN_URL,
    envelopeSurfaceUrl: PAPER_LINEN_URL,
    waxSealUrl: WAX_SEAL_URLS.gold,
    isDarkSurface: false,
    isMuhurtham: false,
    isBeeralu: false,
    isPeony: false,
    isMandala: false,
    showFlankingLamps: false,
    preserveEditorialHero: true,
  };
}
