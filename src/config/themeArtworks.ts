import type { EventConfig, ThemeId } from '../types/event';
import { getThemePalette, normalizeThemeId } from './presets';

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
  airforce: '/images/envelopes/wax-seal-airforce.png',
  pearl: '/images/envelopes/wax-seal-pearl.png',
  sage: '/images/envelopes/wax-seal-sage.png',
  blush: '/images/envelopes/wax-seal-blush.png',
  cobalt: '/images/envelopes/wax-seal-cobalt.png',
  celeste: '/images/envelopes/wax-seal-celeste.png',
  silver: '/images/envelopes/wax-seal-silver.png',
  amethyst: '/images/envelopes/wax-seal-amethyst.png',
  mocha: '/images/envelopes/wax-seal-mocha.png',
  terracotta: '/images/envelopes/wax-seal-terracotta.png',
  turmeric: '/images/envelopes/wax-seal-turmeric.png',
  peacock: '/images/envelopes/wax-seal-peacock.png',
  plum: '/images/envelopes/wax-seal-plum.png',
  pearlHeart: '/images/envelopes/wax-seal-pearl-heart.png',
  rubyHeart: '/images/envelopes/wax-seal-ruby-heart.png',
} as const;

export type WaxSealKey = keyof typeof WAX_SEAL_URLS;

export const EMBOSS_OVERLAY_URLS = {
  peony: '/images/envelopes/emboss-peony-sides.png',
  arabesque: '/images/envelopes/emboss-arabesque-sides.png',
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
  airforceNavy: '/images/themes/airforce-navy-texture.png',
  airforceWingsCrest: '/images/themes/airforce-wings-crest.png',
  silkRibbonBow: '/images/themes/silk-ribbon-bow.png',
} as const;

const THEME_SEAL_KEY: Record<ThemeId, WaxSealKey> = {
  "ivory-nilame": "pearlHeart",
  "ivory-heart": "pearlHeart",
  "church-arrival": "pearlHeart",
  "ivory-heart-homecoming": "rubyHeart",
  "ivory-noor": "pearlHeart",
  "nilame-traditional": "crimson",
  "mandalaa-lotus": "gold",
  "ariya-sinhala": "gold",
  "chapel-vows": "pearl",
  "kandyan-classic": "emerald",
  "ivory-seal": "pearl",
  "sage-seal": "pearl",
  "scarlet-seal": "crimson",
  "sky-to-shangrila": "airforce",
  "blush-seal": "blush",
  "cobalt-seal": "cobalt",
  "celeste-seal": "gold",
  "obsidian-seal": "gold",
  "velvet-homecoming": "gold",
  "ceylon-traditional": "gold",
  "pearl-lace": "pearl",
  "ceylon-rustic": "gold",
  "lucky-day": "amethyst",
  "find-your-seat": "sage",
  "sindoor-bliss": "turmeric",
  "eucalyptus-seal": "sage",
  "golden-seal": "gold",
  "winter-waltz": "celeste",
  "palm-drive": "sage",
  "emerald-nikah": "emerald",
  "maroon-nikah": "crimson",
  "midnight-nikah": "airforce",
  "ivory-nikah": "gold",
  "sage-envelope": "gold",
  "rose-getaway": "blush",
  "ruby-seal": "crimson",
  "amethyst-seal": "amethyst",
  "silver-seal": "silver",
  "pastel-seal": "blush",
  "onyx-seal": "obsidian",
  "sapphire-seal": "cobalt",
  "garnet-twine": "plum",
  "mocha-seal": "mocha",
  "pink-watercolor": "blush",
  "serenity-nikah": "cobalt",
  "azure-veil": "celeste",
  "emerald-envelope": "gold",
  "mandapam": "gold",
  "autumn-seal": "terracotta",
  "kumkum-seal": "crimson",
  "manjal-seal": "turmeric",
  "mayil-seal": "peacock",
  "neelambari-seal": "plum",
  "eternal-noir": "obsidian",
  "modern-bloom": "blush",
  "hydrangea-lace": "celeste",
  "wings-of-honour": "airforce",
  "confetti-pop": "gold",
  "noir-photobooth": "silver",
  "colombo-popup": "obsidian"
} as const;

export interface ResolvedThemeArtwork {
  cardTextureUrl: string;
  heroTextureUrl: string | null;
  scheduleTextureUrl: string | null;
  envelopeSurfaceUrl: string;
  embossOverlayUrl: string;
  waxSealUrl: string;
  waxSealKey: WaxSealKey;
  isHeartSeal: boolean;
  isLightWax: boolean;
  isDarkSurface: boolean;
  isMuhurtham: boolean;
  isBeeralu: boolean;
  isPeony: boolean;
  isMandala: boolean;
  isAirforce: boolean;
  showFlankingLamps: boolean;
  preserveEditorialHero: boolean;
}

export function resolveThemeArtwork(
  config: Pick<EventConfig, 'themeId'> & Partial<Pick<EventConfig, 'layoutVariant'>>
): ResolvedThemeArtwork {
  const themeId = normalizeThemeId(config.themeId);
  const palette = getThemePalette(themeId);
  const sealKey: WaxSealKey = THEME_SEAL_KEY[themeId] ?? 'gold';
  const waxSealUrl = WAX_SEAL_URLS[sealKey];
  const isHeartSeal = sealKey === 'pearlHeart' || sealKey === 'rubyHeart';
  const isLightWax =
    sealKey === 'gold' ||
    sealKey === 'pearl' ||
    sealKey === 'sage' ||
    sealKey === 'blush' ||
    sealKey === 'celeste' ||
    sealKey === 'silver' ||
    sealKey === 'turmeric' ||
    sealKey === 'pearlHeart';

  const isDarkSurface = palette.mode === 'dark';
  const isMuhurtham = palette.styleCategory === 'hindu-tamil';
  const isBeeralu = themeId === 'pearl-lace' || themeId === 'hydrangea-lace';
  const isPeony = palette.motif === 'foiled-peony' || palette.styleCategory === 'floral';
  const isMandala = palette.motif === 'kandyan-mandala';
  const isAirforce = themeId === 'wings-of-honour';

  const embossOverlayUrl =
    palette.styleCategory === 'islamic' || palette.styleCategory === 'hindu-tamil'
      ? EMBOSS_OVERLAY_URLS.arabesque
      : EMBOSS_OVERLAY_URLS.peony;

  let cardTextureUrl: string = PAPER_LINEN_URL;
  let heroTextureUrl: string | null = null;
  let scheduleTextureUrl: string | null = PAPER_LINEN_URL;

  if (isAirforce || themeId === 'sky-to-shangrila' || themeId === 'midnight-nikah') {
    cardTextureUrl = THEME_CARD_TEXTURES.airforceNavy;
    heroTextureUrl = THEME_CARD_TEXTURES.airforceNavy;
    scheduleTextureUrl = THEME_CARD_TEXTURES.airforceNavy;
  } else if (themeId === 'emerald-nikah' || themeId === 'mayil-seal' || themeId === 'emerald-envelope') {
    cardTextureUrl = isDarkSurface ? THEME_CARD_TEXTURES.emeraldSilk : PAPER_LINEN_URL;
    heroTextureUrl = isDarkSurface ? THEME_CARD_TEXTURES.emeraldSilk : null;
  } else if (
    themeId === 'velvet-homecoming' ||
    themeId === 'maroon-nikah' ||
    themeId === 'kumkum-seal' ||
    themeId === 'neelambari-seal'
  ) {
    cardTextureUrl = THEME_CARD_TEXTURES.burgundyVelvet;
    heroTextureUrl = THEME_CARD_TEXTURES.burgundyVelvet;
  } else if (isDarkSurface) {
    cardTextureUrl = THEME_CARD_TEXTURES.midnightVelvet;
    heroTextureUrl = THEME_CARD_TEXTURES.midnightVelvet;
  } else if (themeId === 'mandapam' || themeId === 'sindoor-bliss') {
    heroTextureUrl = THEME_CARD_TEXTURES.muhurthamGopuram;
    scheduleTextureUrl = THEME_CARD_TEXTURES.muhurthamMandapam;
  } else if (isBeeralu) {
    heroTextureUrl = THEME_CARD_TEXTURES.beeraluLaceFrame;
  } else if (isMandala) {
    heroTextureUrl = THEME_CARD_TEXTURES.lotusMandala;
  } else if (isPeony) {
    heroTextureUrl = THEME_CARD_TEXTURES.goldenPeony;
  }

  return {
    cardTextureUrl,
    heroTextureUrl,
    scheduleTextureUrl,
    envelopeSurfaceUrl: cardTextureUrl,
    embossOverlayUrl,
    waxSealUrl,
    waxSealKey: sealKey,
    isHeartSeal,
    isLightWax,
    isDarkSurface,
    isMuhurtham,
    isBeeralu,
    isPeony,
    isMandala,
    isAirforce,
    showFlankingLamps: isMuhurtham,
    preserveEditorialHero: false,
  };
}
