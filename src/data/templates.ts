import type {
  CustomThemeColors,
  EventConfig,
  IntroStyle,
  LayoutVariant,
  ParticleStyle,
} from '../types/event';
import type {
  CeremonyArchetype,
  GateMechanic,
  InvitationContent,
  InvitationPalette,
  InvitationSeatAssignment,
  InvitationTemplateConfig,
  LayoutArchitecture,
  OrnamentAssetSet,
  ParticlePreset,
  TemplateCategory,
  TypographyPairing,
} from '../types/invitation';
import { isDarkHex } from '../utils/themeVars';

export const TEMPLATE_CATEGORIES: Array<{
  id: 'all' | TemplateCategory;
  label: string;
  shortLabel: string;
}> = [
  { id: 'all', label: 'All 12 Architectures', shortLabel: 'All (12)' },
  { id: 'traditional', label: 'Sri Lankan Heritage (2)', shortLabel: 'Heritage' },
  { id: 'cinematic', label: 'Cinematic Journeys (2)', shortLabel: 'Cinematic' },
  { id: 'cultural-faith', label: 'Kovil, Nikah & Chapel (3)', shortLabel: 'Faith & Sacred' },
  { id: 'editorial-modern', label: 'Vogue, SLAF & 3D Pop-Up (3)', shortLabel: 'Editorial & 3D' },
  { id: 'interactive-companion', label: 'Interactive Save-Date & Seats (2)', shortLabel: 'Interactive' },
];

export const STUDIO_COLOR_PRESETS: Array<{
  id: string;
  name: string;
  colors: Required<CustomThemeColors>;
}> = [
  {
    id: 'ivory-gold',
    name: 'Heirloom Ivory & Gold',
    colors: { bg: '#F9F3E5', surface: '#FFFDF8', accent: '#9A6F21', ink: '#3E2E18', seal: '#B58428' },
  },
  {
    id: 'velvet-emerald',
    name: 'Sovereign Emerald & Brass',
    colors: { bg: '#0B2E23', surface: '#123F31', accent: '#D4AF37', ink: '#F7F1E3', seal: '#14523E' },
  },
  {
    id: 'royal-burgundy',
    name: 'Velvet Burgundy & Foil',
    colors: { bg: '#3E0B15', surface: '#52111E', accent: '#DFB664', ink: '#FCF2E6', seal: '#7A1622' },
  },
  {
    id: 'midnight-cobalt',
    name: 'Midnight Cobalt & Champagne',
    colors: { bg: '#08142C', surface: '#102246', accent: '#D8A95B', ink: '#F4F7FC', seal: '#1B3E7A' },
  },
  {
    id: 'blush-rose',
    name: 'Dusty Blush & Roseberry',
    colors: { bg: '#FCF1ED', surface: '#FFFDFB', accent: '#B26370', ink: '#562931', seal: '#B26370' },
  },
  {
    id: 'botanical-sage',
    name: 'Eucalyptus Sage & Linen',
    colors: { bg: '#F4F6F0', surface: '#FFFFFF', accent: '#5E7454', ink: '#2F3B28', seal: '#6B7A5A' },
  },
  {
    id: 'powder-celeste',
    name: 'Celeste Blue & Antique Gold',
    colors: { bg: '#EEF4FA', surface: '#FFFFFF', accent: '#9C7A3C', ink: '#1F3349', seal: '#B88A38' },
  },
  {
    id: 'obsidian-noir',
    name: 'Obsidian Noir & Platinum',
    colors: { bg: '#0C0C0F', surface: '#17171C', accent: '#D8D2C5', ink: '#F5F5F7', seal: '#262422' },
  },
];

const TYPO = {
  cinzelDeco: {
    display: "'Cinzel Decorative', 'Cinzel', Georgia, serif",
    script: "'Great Vibes', cursive",
    serif: "'Playfair Display', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  cinzelClassic: {
    display: "'Cinzel', Georgia, serif",
    script: "'Pinyon Script', cursive",
    serif: "'Cormorant Garamond', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  sinhalaHeritage: {
    display: "'Abhaya Libre', 'Noto Serif Sinhala', Georgia, serif",
    script: "'Great Vibes', cursive",
    serif: "'Cormorant Garamond', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  kovilSacred: {
    display: "'Cormorant Unicase', 'Cinzel', Georgia, serif",
    script: "'Great Vibes', cursive",
    serif: "'EB Garamond', 'Noto Serif Tamil', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  nikahRegal: {
    display: "'Cinzel Decorative', 'Amiri', Georgia, serif",
    script: "'Pinyon Script', cursive",
    serif: "'Amiri', 'Playfair Display', Georgia, serif",
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  editorialSerif: {
    display: "'Playfair Display', Georgia, serif",
    script: "'Allura', cursive",
    serif: "'Cormorant Garamond', Georgia, serif",
    sans: "'Jost', system-ui, sans-serif",
  },
  tacticalMono: {
    display: "'Cinzel', 'Playfair Display', Georgia, serif",
    script: "'Pinyon Script', cursive",
    serif: "'Playfair Display', Georgia, serif",
    sans: "'Montserrat', system-ui, sans-serif",
    mono: "'IBM Plex Mono', monospace",
  },
} satisfies Record<string, TypographyPairing>;

const ASSETS = {
  paperLight: '/assets/themes/paper-texture.webp',
  velvetMidnight: '/assets/themes/velvet-midnight.webp',
  silkEmerald: '/assets/themes/silk-emerald.webp',
  velvetBurgundy: '/assets/themes/velvet-burgundy.webp',
  baratheaNavy: '/assets/themes/barathea-navy.webp',
  laceFrame: '/assets/themes/lace-frame.webp',
  mandalaBackdrop: '/assets/themes/mandala-backdrop.webp',
  peonyBackdrop: '/assets/themes/peony-backdrop.webp',
  floralCorner: '/assets/themes/floral-corner.png',
  dividerCrest: '/assets/themes/divider-crest.png',
  archFrame: '/assets/themes/arch-frame.png',
  kandyanBorder: '/assets/themes/kandyan-border.png',
  kovilToran: '/assets/themes/kovil-toran.png',
  tacticalCrest: '/assets/themes/tactical-crest.png',
  vilakkuLamp: '/assets/themes/vilakku-lamp.png',
  sealGold: '/assets/themes/wax-seal-gold.png',
  sealCrimson: '/assets/themes/wax-seal-crimson.png',
  sealPearl: '/assets/themes/wax-seal-pearl.png',
  sealEmerald: '/assets/themes/wax-seal-emerald.png',
  sealCobalt: '/assets/themes/wax-seal-cobalt.png',
  sealObsidian: '/assets/themes/wax-seal-obsidian.png',
  sealHeart: '/assets/themes/wax-seal-heart.png',
  sealRubyHeart: '/assets/themes/wax-seal-ruby-heart.png',
  embossPeony: '/assets/themes/emboss-peony.png',
  embossArabesque: '/assets/themes/emboss-arabesque.png',
} as const;

interface MasterTemplateSeed {
  id: string;
  name: string;
  tagline: string;
  architectureBadge: string;
  category: TemplateCategory;
  archetype: CeremonyArchetype;
  layout: LayoutArchitecture;
  particles: ParticlePreset;
  gate: GateMechanic;
  tier: 'essential' | 'signature';
  mode?: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  accent: string;
  foilLight: string;
  envelope: string;
  envelopeFlap: string;
  seal: string;
  typo: TypographyPairing;
  ornaments: Partial<OrnamentAssetSet>;
  extraFeatures?: Partial<InvitationTemplateConfig['features']>;
}

/**
 * 12 Structurally Unique Master Architectures — ZERO color-only duplicates.
 * Every template has its own distinct opening gate, hero choreography, and section geometry.
 */
const MASTER_SEEDS: MasterTemplateSeed[] = [
  {
    id: 'golden-poruwa',
    name: 'Mandala Lotus',
    tagline: 'Rotating golden half-mandala, Sinhala/EN toggle, 2-column lineage & sculpted lotus couple',
    architectureBadge: 'Mandala & Lotus Pedestal',
    category: 'traditional',
    archetype: 'poruwa',
    layout: 'mandala-lotus',
    particles: 'lotus',
    gate: 'mandala-wheel',
    tier: 'signature',
    canvas: '#F9F3E5',
    surface: '#FFFDF8',
    surfaceAlt: '#F2E5C7',
    ink: '#4A3618',
    muted: '#78623F',
    accent: '#9A6F21',
    foilLight: '#E8CA78',
    envelope: '#F6EFE0',
    envelopeFlap: '#EADBC0',
    seal: '#9A6F21',
    typo: TYPO.sinhalaHeritage,
    extraFeatures: { bilingual: 'sinhala' },
    ornaments: {
      waxSeal: ASSETS.sealGold,
      heroBackdrop: ASSETS.mandalaBackdrop,
      headerBanner: ASSETS.kandyanBorder,
      heroShape: 'arch',
    },
  },
  {
    id: 'ivory-nilame',
    name: 'Royal Kandyan Storybook',
    tagline: '3D hardcover album open, Udarata Liya-Vela museum frame & zig-zag story chapters',
    architectureBadge: '3D Hardcover Album',
    category: 'traditional',
    archetype: 'poruwa',
    layout: 'nilame-storybook',
    particles: 'jasmine',
    gate: 'book-cover',
    tier: 'signature',
    canvas: '#F8F0E6',
    surface: '#FFFDF9',
    surfaceAlt: '#EFE4D4',
    ink: '#3A2E25',
    muted: '#6F5E50',
    accent: '#A98A4A',
    foilLight: '#E8D29B',
    envelope: '#F4EBE0',
    envelopeFlap: '#E8DAC6',
    seal: '#DFD9CE',
    typo: TYPO.cinzelClassic,
    ornaments: {
      waxSeal: ASSETS.sealHeart,
      heroBackdrop: ASSETS.laceFrame,
      headerBanner: ASSETS.kandyanBorder,
      heroShape: 'arch',
    },
  },
  {
    id: 'love-gate',
    name: 'Sky to Shangri-La',
    tagline: 'Flight radar gate, 3D zooming cabin window over clouds, sunset jet & boarding pass',
    architectureBadge: 'Aerial Cabin Journey',
    category: 'cinematic',
    archetype: 'western',
    layout: 'sky-journey',
    particles: 'gold',
    gate: 'flight-radar',
    tier: 'signature',
    mode: 'dark',
    canvas: '#08142C',
    surface: '#0E1F42',
    surfaceAlt: '#152B56',
    ink: '#F4F7FC',
    muted: '#9FB4D6',
    accent: '#D8A95B',
    foilLight: '#F5D99B',
    envelope: '#08142C',
    envelopeFlap: '#0D1E3F',
    seal: '#D8A95B',
    typo: TYPO.editorialSerif,
    ornaments: {
      paperTexture: ASSETS.baratheaNavy,
      waxSeal: ASSETS.sealGold,
      floralCorner: undefined,
      heroShape: 'pill',
    },
  },
  {
    id: 'garden-rose',
    name: 'Rose Getaway',
    tagline: 'Untying satin ribbon envelope, sunset waterfront convertible, 3D flip postcard & Polaroids',
    architectureBadge: '3D Postcard & Polaroids',
    category: 'cinematic',
    archetype: 'western',
    layout: 'rose-postcard',
    particles: 'rose',
    gate: 'satin-ribbon',
    tier: 'signature',
    canvas: '#FCF1ED',
    surface: '#FFFDFB',
    surfaceAlt: '#F6E2DC',
    ink: '#562931',
    muted: '#855860',
    accent: '#B26370',
    foilLight: '#F2C5CE',
    envelope: '#EACBC4',
    envelopeFlap: '#DFB9B0',
    seal: '#B26370',
    typo: TYPO.editorialSerif,
    ornaments: {
      waxSeal: ASSETS.sealRubyHeart,
      heroBackdrop: ASSETS.peonyBackdrop,
      heroShape: 'editorial',
    },
  },
  {
    id: 'temple-kolam',
    name: 'Temple Mandapam',
    tagline: 'Swinging teakwood Kovil doors, swaying jasmine-marigold pillars & brass Kuthu Vilakku',
    architectureBadge: 'Carved Kovil Pillars',
    category: 'cultural-faith',
    archetype: 'kovil',
    layout: 'kovil-mandapam',
    particles: 'jasmine',
    gate: 'temple-doors',
    tier: 'signature',
    canvas: '#FDF5E6',
    surface: '#FFFDF8',
    surfaceAlt: '#F6E6C8',
    ink: '#3C1B12',
    muted: '#784A3A',
    accent: '#B5701E',
    foilLight: '#F4C978',
    envelope: '#4A1E12',
    envelopeFlap: '#38150B',
    seal: '#C88A2E',
    typo: TYPO.kovilSacred,
    extraFeatures: { bilingual: 'tamil' },
    ornaments: {
      waxSeal: ASSETS.sealGold,
      heroBackdrop: ASSETS.mandalaBackdrop,
      headerBanner: ASSETS.kovilToran,
      heroShape: 'arch',
    },
  },
  {
    id: 'emerald-nikah',
    name: 'Sovereign Nikah',
    tagline: '8-point gold geometric star flaps, pointed Mughal Mihrab arch & twin Nikah/Walima sanctuary',
    architectureBadge: 'Mughal Mihrab Arch',
    category: 'cultural-faith',
    archetype: 'nikah',
    layout: 'nikah-arabesque',
    particles: 'gold',
    gate: 'arabesque-seal',
    tier: 'signature',
    mode: 'dark',
    canvas: '#0B2E23',
    surface: '#113D2F',
    surfaceAlt: '#184F3E',
    ink: '#F7F1E3',
    muted: '#B6CEC3',
    accent: '#D4AF37',
    foilLight: '#F6DD92',
    envelope: '#0E382A',
    envelopeFlap: '#0A291F',
    seal: '#14523E',
    typo: TYPO.nikahRegal,
    ornaments: {
      paperTexture: ASSETS.silkEmerald,
      waxSeal: ASSETS.sealEmerald,
      archFrame: ASSETS.archFrame,
      embossOverlay: ASSETS.embossArabesque,
      heroShape: 'arch',
    },
  },
  {
    id: 'chapel-vows',
    name: 'Cathedral & Chapel Vows',
    tagline: 'Gothic sanctuary doors parting on warm golden sunbeams & stained-light lancet triptych',
    architectureBadge: 'Gothic Lancet Triptych',
    category: 'cultural-faith',
    archetype: 'church',
    layout: 'chapel-triptych',
    particles: 'jasmine',
    gate: 'chapel-sunbeam',
    tier: 'essential',
    canvas: '#FAF8F4',
    surface: '#FFFFFF',
    surfaceAlt: '#EFEAE0',
    ink: '#2E2924',
    muted: '#6E655B',
    accent: '#9C7E48',
    foilLight: '#E8D3A4',
    envelope: '#EFE9DD',
    envelopeFlap: '#E2D9C7',
    seal: '#DFD9CE',
    typo: TYPO.cinzelClassic,
    ornaments: {
      waxSeal: ASSETS.sealPearl,
      heroBackdrop: ASSETS.laceFrame,
      archFrame: ASSETS.archFrame,
      heroShape: 'arch',
    },
  },
  {
    id: 'wings-of-honour',
    name: 'Wings of Honour',
    tagline: 'Classified SLAF dossier with slam-stamp DECLASSIFIED reveal, HUD telemetry & Sabre Arch log',
    architectureBadge: 'SLAF Tactical Briefing',
    category: 'editorial-modern',
    archetype: 'military',
    layout: 'tactical-dossier',
    particles: 'gold',
    gate: 'tactical-briefing',
    tier: 'signature',
    mode: 'dark',
    canvas: '#08152B',
    surface: '#0F2744',
    surfaceAlt: '#16355C',
    ink: '#F5F8FC',
    muted: '#AFC2DC',
    accent: '#D4B87A',
    foilLight: '#F4DFAA',
    envelope: '#D8C29D',
    envelopeFlap: '#C4AB82',
    seal: '#1B3E7A',
    typo: TYPO.tacticalMono,
    ornaments: {
      paperTexture: ASSETS.baratheaNavy,
      waxSeal: ASSETS.sealCobalt,
      headerBanner: ASSETS.tacticalCrest,
      floralCorner: undefined,
      heroShape: 'arch',
    },
  },
  {
    id: 'noir-photobooth',
    name: 'Vogue Editorial & Noir Booth',
    tagline: 'Velvet stage curtains, full-bleed magazine masthead cover & live printing 3-frame photo strip',
    architectureBadge: 'Magazine + Photo Booth',
    category: 'editorial-modern',
    archetype: 'western',
    layout: 'vogue-noir',
    particles: 'gold',
    gate: 'velvet-curtain',
    tier: 'signature',
    mode: 'dark',
    canvas: '#0B0B0E',
    surface: '#15151A',
    surfaceAlt: '#202028',
    ink: '#F6F5F2',
    muted: '#A6A49E',
    accent: '#DFC99B',
    foilLight: '#FFFFFF',
    envelope: '#18141A',
    envelopeFlap: '#241D28',
    seal: '#262422',
    typo: TYPO.editorialSerif,
    extraFeatures: { photoboothStrip: true },
    ornaments: {
      paperTexture: ASSETS.velvetMidnight,
      waxSeal: ASSETS.sealObsidian,
      floralCorner: undefined,
      heroShape: 'editorial',
    },
  },
  {
    id: 'colombo-pop-up',
    name: 'Colombo 3D Pop-Up Diorama',
    tagline: 'Sliding architectural slipcase, touch-tilt 4-plane 3D pop-up diorama & modern bento grid',
    architectureBadge: 'Interactive 3D Diorama',
    category: 'editorial-modern',
    archetype: 'western',
    layout: 'colombo-diorama',
    particles: 'none',
    gate: 'architectural-slipcase',
    tier: 'signature',
    canvas: '#F2EFE9',
    surface: '#FFFFFF',
    surfaceAlt: '#E5E0D6',
    ink: '#1A1A1A',
    muted: '#5E5B55',
    accent: '#8C6D3F',
    foilLight: '#DFC79C',
    envelope: '#171717',
    envelopeFlap: '#262626',
    seal: '#262422',
    typo: TYPO.cinzelClassic,
    extraFeatures: { popUpCard: true },
    ornaments: {
      waxSeal: ASSETS.sealObsidian,
      floralCorner: undefined,
      heroShape: 'minimal',
    },
  },
  {
    id: 'lucky-day',
    name: 'Lucky Day Spin-The-Date',
    tagline: 'Champagne shimmer curtain & interactive 3-reel spinning slot drum that locks onto your date',
    architectureBadge: 'Spinning Date Reels',
    category: 'interactive-companion',
    archetype: 'save-the-date',
    layout: 'lucky-jackpot',
    particles: 'gold',
    gate: 'champagne-shimmer',
    tier: 'essential',
    canvas: '#FBF4FA',
    surface: '#FFFFFF',
    surfaceAlt: '#F2E2F0',
    ink: '#43284A',
    muted: '#785A80',
    accent: '#AD5C86',
    foilLight: '#ECC68A',
    envelope: '#E8D3E6',
    envelopeFlap: '#DABED8',
    seal: '#754694',
    typo: TYPO.editorialSerif,
    extraFeatures: { interactiveDate: true },
    ornaments: {
      waxSeal: ASSETS.sealPearl,
      heroShape: 'oval',
    },
  },
  {
    id: 'find-your-seat',
    name: 'VIP Reception Seat Concierge',
    tagline: 'Instant live guest surname search engine with animated gold-foil table escort place cards',
    architectureBadge: 'Live Table Search App',
    category: 'interactive-companion',
    archetype: 'companion',
    layout: 'vip-concierge',
    particles: 'gold',
    gate: 'direct-scroll',
    tier: 'essential',
    canvas: '#F6F7F2',
    surface: '#FFFFFF',
    surfaceAlt: '#E8ECE2',
    ink: '#293524',
    muted: '#606E59',
    accent: '#5A724E',
    foilLight: '#C9D8BE',
    envelope: '#E4E9DF',
    envelopeFlap: '#D3DDD0',
    seal: '#5A724E',
    typo: TYPO.cinzelClassic,
    extraFeatures: { seatFinder: true },
    ornaments: {
      waxSeal: ASSETS.sealEmerald,
      floralCorner: undefined,
      heroShape: 'minimal',
    },
  },
];

export const INVITATION_TEMPLATES: InvitationTemplateConfig[] = MASTER_SEEDS.map((raw, idx) => {
  const mode = raw.mode ?? 'light';
  const coverPage = raw.gate !== 'direct-scroll';
  return {
    id: raw.id,
    order: idx + 1,
    name: raw.name,
    tagline: raw.tagline,
    architectureBadge: raw.architectureBadge,
    category: raw.category,
    archetype: raw.archetype,
    layout: raw.layout,
    particles: raw.particles,
    gate: raw.gate,
    tier: raw.tier,
    features: {
      coverPage,
      guestNames: true,
      music: true,
      ...raw.extraFeatures,
    },
    palette: {
      mode,
      backdrop: mode === 'dark' ? '#06080E' : raw.surfaceAlt,
      canvas: raw.canvas,
      surface: raw.surface,
      surfaceAlt: raw.surfaceAlt,
      ink: raw.ink,
      muted: raw.muted,
      accent: raw.accent,
      foilLight: raw.foilLight,
      envelope: raw.envelope,
      envelopeFlap: raw.envelopeFlap,
      seal: raw.seal,
    },
    typography: raw.typo,
    ornaments: {
      paperTexture: raw.ornaments.paperTexture ?? ASSETS.paperLight,
      waxSeal: raw.ornaments.waxSeal ?? ASSETS.sealGold,
      dividerCrest: raw.ornaments.dividerCrest ?? ASSETS.dividerCrest,
      archFrame: raw.ornaments.archFrame ?? ASSETS.archFrame,
      floralCorner:
        'floralCorner' in raw.ornaments ? raw.ornaments.floralCorner : ASSETS.floralCorner,
      heroBackdrop: raw.ornaments.heroBackdrop,
      headerBanner: raw.ornaments.headerBanner,
      embossOverlay: raw.ornaments.embossOverlay,
      sealFilter: raw.ornaments.sealFilter,
      cornerFilter: raw.ornaments.cornerFilter,
      heroShape: raw.ornaments.heroShape ?? 'arch',
    },
  };
});

/**
 * Maps all historical/alias slugs cleanly onto our 12 structurally distinct architectures
 * so existing saved Supabase slugs & sample URLs never break.
 */
const ALIAS_TO_TEMPLATE_ID: Record<string, string> = {
  // Mandala Lotus aliases
  'mandalaa-lotus': 'golden-poruwa',
  'lotus-mandala': 'golden-poruwa',
  'ariya-sinhala': 'golden-poruwa',
  'ceylon-traditional': 'golden-poruwa',
  // Royal Kandyan Storybook aliases
  'kandyan-royal': 'ivory-nilame',
  'nilame-traditional': 'ivory-nilame',
  'kandyan-classic': 'ivory-nilame',
  'ceylon-rustic': 'ivory-nilame',
  'kandyan-mural': 'ivory-nilame',
  // Sky to Shangri-La aliases
  'sky-to-shangrila': 'love-gate',
  'palm-drive': 'love-gate',
  // Rose Getaway aliases
  'rose-getaway': 'garden-rose',
  'ivory-heart': 'garden-rose',
  'ivory-heart-homecoming': 'garden-rose',
  'modern-bloom': 'garden-rose',
  'pink-watercolor': 'garden-rose',
  'hydrangea-lace': 'garden-rose',
  'tropical-ceylon': 'garden-rose',
  'blush-envelope': 'garden-rose',
  'blush-seal': 'garden-rose',
  'golden-peony': 'garden-rose',
  // Temple Mandapam aliases
  mandapam: 'temple-kolam',
  muhurtham: 'temple-kolam',
  'sindoor-bliss': 'temple-kolam',
  'kumkum-seal': 'temple-kolam',
  'manjal-seal': 'temple-kolam',
  'mayil-seal': 'temple-kolam',
  'neelambari-seal': 'temple-kolam',
  // Sovereign Nikah aliases
  'ivory-noor': 'emerald-nikah',
  'maroon-nikah': 'emerald-nikah',
  'midnight-nikah': 'emerald-nikah',
  'ivory-nikah': 'emerald-nikah',
  'azure-veil': 'emerald-nikah',
  'serenity-nikah': 'emerald-nikah',
  // Cathedral & Chapel aliases
  'church-arrival': 'chapel-vows',
  'cathedral-grace': 'chapel-vows',
  'white-lily-mass': 'chapel-vows',
  'pearl-lace': 'chapel-vows',
  'beeralu-frame': 'chapel-vows',
  // Tactical Aviation aliases
  'airforce-sabre': 'wings-of-honour',
  // Vogue Editorial & Noir aliases
  'eternal-noir': 'noir-photobooth',
  'obsidian-seal': 'noir-photobooth',
  'onyx-seal': 'noir-photobooth',
  'velvet-homecoming': 'noir-photobooth',
  'royal-burgundy': 'noir-photobooth',
  // Colombo 3D Pop-Up & Seal aliases
  'colombo-popup': 'colombo-pop-up',
  'ivory-seal': 'ivory-nilame',
  'sage-seal': 'chapel-vows',
  'eucalyptus-seal': 'chapel-vows',
  'scarlet-seal': 'garden-rose',
  'ruby-seal': 'garden-rose',
  'cobalt-seal': 'love-gate',
  'sapphire-seal': 'love-gate',
  'celeste-seal': 'chapel-vows',
  'winter-waltz': 'chapel-vows',
  'amethyst-seal': 'lucky-day',
  'silver-seal': 'colombo-pop-up',
  'pastel-seal': 'garden-rose',
  'golden-seal': 'golden-poruwa',
  'burgundy-seal': 'noir-photobooth',
  'garnet-twine': 'noir-photobooth',
  'champagne-seal': 'chapel-vows',
  'mocha-seal': 'chapel-vows',
  'terracotta-seal': 'garden-rose',
  'autumn-seal': 'garden-rose',
  'navy-seal': 'love-gate',
  'plum-seal': 'noir-photobooth',
  'olive-seal': 'find-your-seat',
  'sage-envelope': 'chapel-vows',
  'emerald-envelope': 'emerald-nikah',
  'ivory-envelope': 'chapel-vows',
  'crimson-envelope': 'garden-rose',
  'royal-gold-envelope': 'golden-poruwa',
  'confetti-pop': 'lucky-day',
};

const LAYOUT_VARIANT_TO_ARCHITECTURE: Partial<Record<LayoutVariant, LayoutArchitecture>> = {
  'mandala-bilingual': 'mandala-lotus',
  'storybook-hearth': 'nilame-storybook',
  'sky-shangrila': 'sky-journey',
  'palm-drive': 'sky-journey',
  'watercolor-editorial': 'rose-postcard',
  'mandapam-kovil': 'kovil-mandapam',
  'foiled-seal-atelier': 'nikah-arabesque',
  'chapel-rose': 'chapel-triptych',
  'ceylon-monarch': 'nilame-storybook',
  'wings-of-honour': 'tactical-dossier',
  'noir-photobooth': 'vogue-noir',
  'colombo-popup': 'colombo-diorama',
  'lucky-slot': 'lucky-jackpot',
  'confetti-birthday': 'lucky-jackpot',
  'seat-companion': 'vip-concierge',
};

const PARTICLE_STYLE_MAP: Record<ParticleStyle, ParticlePreset> = {
  'rose-lotus': 'rose',
  'gold-dust': 'gold',
  'jasmine-white': 'jasmine',
  none: 'none',
};

const INTRO_STYLE_TO_GATE: Partial<Record<IntroStyle, GateMechanic>> = {
  'mandala-bilingual': 'mandala-wheel',
  'heart-seal-gate': 'book-cover',
  'four-flap-seal': 'arabesque-seal',
  'chapel-doors': 'chapel-sunbeam',
  'rustic-twine': 'satin-ribbon',
  'classified-dossier': 'tactical-briefing',
  'gift-box-pop': 'champagne-shimmer',
  'top-flap-foil': 'architectural-slipcase',
  'velvet-curtain': 'velvet-curtain',
  none: 'direct-scroll',
};

export function normalizeTemplateId(raw?: string | null): string {
  if (!raw) return 'golden-poruwa';
  const cleaned = raw.trim().toLowerCase();
  if (INVITATION_TEMPLATES.some((t) => t.id === cleaned)) {
    return cleaned;
  }
  return ALIAS_TO_TEMPLATE_ID[cleaned] ?? 'golden-poruwa';
}

export function getTemplateById(raw?: string | null): InvitationTemplateConfig {
  const id = normalizeTemplateId(raw);
  return INVITATION_TEMPLATES.find((t) => t.id === id) ?? INVITATION_TEMPLATES[0];
}

/**
 * Applies live Studio customizations (`customColors`, `layoutVariant`, `particleStyle`, `envelope.enabled`)
 * directly onto the resolved template config so EVERY control in Super Admin Studio updates live!
 */
export function resolveCustomizedTemplate(
  baseTemplate: InvitationTemplateConfig,
  liveConfig?: EventConfig | null
): InvitationTemplateConfig {
  if (!liveConfig) return baseTemplate;

  const custom = liveConfig.customColors;
  const nextCanvas = custom?.bg || baseTemplate.palette.canvas;
  const nextSurface = custom?.surface || baseTemplate.palette.surface;
  const nextAccent = custom?.accent || baseTemplate.palette.accent;
  const nextInk = custom?.ink || baseTemplate.palette.ink;
  const nextSeal = custom?.seal || baseTemplate.palette.seal;
  const nextMode: 'light' | 'dark' = custom?.bg
    ? isDarkHex(custom.bg)
      ? 'dark'
      : 'light'
    : baseTemplate.palette.mode;

  const nextPalette: InvitationPalette = custom
    ? {
        ...baseTemplate.palette,
        mode: nextMode,
        backdrop: nextMode === 'dark' ? '#06080E' : nextSurface,
        canvas: nextCanvas,
        surface: nextSurface,
        surfaceAlt: `color-mix(in srgb, ${nextAccent} 12%, ${nextSurface})`,
        ink: nextInk,
        muted: `color-mix(in srgb, ${nextInk} 68%, ${nextCanvas})`,
        accent: nextAccent,
        envelope: custom.bg || baseTemplate.palette.envelope,
        envelopeFlap: custom.surface || baseTemplate.palette.envelopeFlap,
        seal: nextSeal,
      }
    : baseTemplate.palette;

  // Honor explicit layoutVariant override if user switched page architecture in Studio
  const mappedLayout = liveConfig.layoutVariant
    ? LAYOUT_VARIANT_TO_ARCHITECTURE[liveConfig.layoutVariant]
    : undefined;

  const mappedParticles = liveConfig.particleStyle
    ? PARTICLE_STYLE_MAP[liveConfig.particleStyle]
    : undefined;

  const mappedGate = liveConfig.introStyle
    ? INTRO_STYLE_TO_GATE[liveConfig.introStyle]
    : undefined;

  return {
    ...baseTemplate,
    layout: mappedLayout ?? baseTemplate.layout,
    particles: mappedParticles ?? baseTemplate.particles,
    gate:
      liveConfig.envelope?.enabled === false
        ? 'direct-scroll'
        : mappedGate ?? baseTemplate.gate,
    palette: nextPalette,
  };
}

const DEFAULT_SEATING: InvitationSeatAssignment[] = [
  { guestName: 'Mr. & Mrs. Silva', tableName: 'Lotus Pavilion', tableNumber: '01', seats: 'Seats 1–2', zone: 'VIP Front Stage' },
  { guestName: 'Dr. & Mrs. Perera', tableName: 'Cinnamon Crest', tableNumber: '02', seats: 'Seats 3–4', zone: 'VIP Front Stage' },
  { guestName: 'Mr. & Mrs. Wijeratne', tableName: 'Sapphire Orchid', tableNumber: '03', seats: 'Seats 1–3', zone: 'Bride Family Wing' },
  { guestName: 'Air Cdre. & Mrs. Jayasuriya', tableName: 'Eagle Squadron', tableNumber: '04', seats: 'Seats 1–2', zone: 'Officers Honour Wing' },
  { guestName: 'Mr. & Mrs. Fernando', tableName: 'Emerald Palm', tableNumber: '05', seats: 'Seats 5–6', zone: 'Groom Family Wing' },
  { guestName: 'Mr. & Mrs. Jayawardena', tableName: 'Golden Jasmine', tableNumber: '06', seats: 'Seats 1–4', zone: 'Central Chandelier' },
  { guestName: 'Mr. & Mrs. Ratnayake', tableName: 'Ivory Gardenia', tableNumber: '07', seats: 'Seats 2–3', zone: 'Terrace Wing' },
  { guestName: 'Ms. Nethmi De Zoysa', tableName: 'Champagne Rose', tableNumber: '08', seats: 'Seat 4', zone: 'Friends Lounge' },
];

export function getArchetypeContent(template: InvitationTemplateConfig): InvitationContent {
  const baseGallery = [
    { id: 'g1', src: '/images/wedding-hero.jpg', caption: 'Golden Hour Portraits' },
    { id: 'g2', src: '/images/wedding-story.jpg', caption: 'A Quiet Promise' },
    { id: 'g3', src: '/images/wedding-reception.jpg', caption: 'Evening Candlelight' },
    { id: 'g4', src: '/images/wedding-venue.jpg', caption: 'The Grand Pavilion' },
  ];

  const kandyanGallery = [
    { id: 'kg1', src: '/images/kandyan-hero.jpg', caption: 'Sacred Udarata Heritage' },
    { id: 'kg2', src: '/images/kandyan-poruwa.jpg', caption: 'Subha Nakatha Blessings' },
    { id: 'kg3', src: '/images/kandyan-story.jpg', caption: 'Temple of the Tooth Dawn' },
    { id: 'kg4', src: '/images/kandyan-feast.jpg', caption: 'Royal Kandyan Banquet' },
  ];

  const allSectionsOn = {
    story: true,
    schedule: true,
    venue: true,
    gallery: true,
    dressCode: true,
    registry: false,
    faq: false,
    rsvp: true,
  };

  switch (template.archetype) {
    case 'poruwa':
      return {
        blessingTop: 'ආයුබෝවන් · Subha Mangalyaya',
        blessingTranslation: 'With the blessings of the Noble Triple Gem & both families',
        eyebrow: 'Udarata Rajakiya Mangalyaya',
        brideName: 'Kavindi',
        groomName: 'Dhananjaya',
        connector: '&',
        brideParents: 'Daughter of Mr. & Mrs. Mahinda Ratwatte',
        groomParents: 'Son of Mr. & Mrs. Asoka Wijeratne',
        invitationProse:
          'Together with our beloved parents, we solicit the honour of your gracious presence and blessings as we ascend the Sacred Kandyan Poruwa.',
        dateISO: '2027-08-19T09:18:00+05:30',
        endDateISO: '2027-08-19T16:30:00+05:30',
        displayDate: 'Thursday, 19 August 2027',
        displayTime: 'Poruwa Subha Nakatha · 9:18 AM',
        venueSummary: 'The Grand Kandyan Pavilion · Kandy',
        venueAddress: "89 Lady Gordon's Drive, Heerassagala Hills, Kandy",
        mapQuery: 'The Grand Kandyan Hotel, Kandy, Sri Lanka',
        heroImage: '/images/kandyan-hero.jpg',
        quote: 'Two lineages, one sacred pirith thread — bound in loving kindness across every lifetime.',
        quoteSource: 'Mangala Ashtaka Blessing',
        storyLead: 'From a quiet morning in Peradeniya to the sacred beat of Magul Bera drums.',
        storyMilestones: [
          { id: 'm1', year: '2022', title: 'First Meeting in Kandy', caption: 'Introduced through family friends during Esala season.', image: '/images/kandyan-story.jpg' },
          { id: 'm2', year: '2025', title: 'Auspicious Horoscope & Ring Exchange', caption: 'Both families gathered for tea, pirith, and joyful blessings.', image: '/images/kandyan-poruwa.jpg' },
          { id: 'm3', year: '2027', title: 'The Sacred Poruwa', caption: 'Uniting beneath the hand-carved Udarata canopy.', image: '/images/kandyan-hero.jpg' },
        ],
        events: [
          {
            id: 'e1',
            label: 'Poruwa Ceremony (Subha Nakatha)',
            time: '9:18 AM',
            date: '19 August 2027',
            venueName: 'Nelum Mandapaya · Grand Kandyan',
            address: "Lady Gordon's Drive, Kandy",
            description: 'Magul Bera welcome, Ashtaka blessings, Pirith Noola & Jayamangala Gatha.',
            mapQuery: 'The Grand Kandyan Hotel, Kandy, Sri Lanka',
          },
          {
            id: 'e2',
            label: 'Pahana Lighting & Royal Banquet',
            time: '12:30 PM',
            date: '19 August 2027',
            venueName: 'Sovereign Ballroom · Grand Kandyan',
            address: "Lady Gordon's Drive, Kandy",
            description: 'Ceremonial Kiribath table followed by the Udarata wedding luncheon.',
            mapQuery: 'The Grand Kandyan Hotel, Kandy, Sri Lanka',
          },
        ],
        dressCodeTitle: 'Udarata Traditional or Formal Lounge',
        dressCodeNote: 'Kandyan Osariya, silk sarees, Mul Anduma or tailored formalwear warmly welcomed.',
        dressSwatches: [
          { name: 'Tusker Ivory', hex: '#F6EFE2' },
          { name: 'Nilame Gold', hex: '#C59B43' },
          { name: 'Udarata Crimson', hex: '#7C1927' },
          { name: 'Kandyan Forest', hex: '#1F4533' },
        ],
        galleryPhotos: kandyanGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '25 July 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Royal Sri Lankan Rice & Curry Banquet', 'Western Grill Platter', 'Pure Vegetarian'],
        hashtag: '#KavindiWedsDhananjaya',
        closingBlessing: 'Theruwan Saranai — May the Noble Triple Gem bless you always.',
      };

    case 'nikah':
      return {
        blessingTop: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
        blessingTranslation: 'In the Name of Allah, the Most Gracious, the Most Merciful',
        eyebrow: 'Blessed Nikah & Walima',
        brideName: 'Aaliyah',
        groomName: 'Tariq',
        connector: '&',
        brideParents: 'Daughter of Mr. & Mrs. Imran Rahman',
        groomParents: 'Son of Mr. & Mrs. Farook Ismail',
        invitationProse:
          'Assalamu Alaikum Wa Rahmatullahi Wa Barakatuh. Together with our parents, we request the honour of your presence and du’as at our solemn Nikah and Walima.',
        dateISO: '2027-09-18T17:00:00+05:30',
        endDateISO: '2027-09-18T22:30:00+05:30',
        displayDate: 'Saturday, 18 September 2027',
        displayTime: 'Nikah Khutbah · 5:00 PM',
        venueSummary: 'Shangri-La Grand Ballroom · Colombo',
        venueAddress: '1 Galle Face, Colombo 02, Sri Lanka',
        mapQuery: 'Shangri-La Colombo, Sri Lanka',
        heroImage: '/images/wedding-hero.jpg',
        quote: 'And among His Signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts.',
        quoteSource: 'Surah Ar-Rum · 30:21',
        storyLead: 'Written in Qadr, united in faith, gratitude, and serenity.',
        storyMilestones: [
          { id: 'nm1', year: '2024', title: 'Families Unite', caption: 'A blessed introduction filled with warmth and prayers.', image: '/images/wedding-story.jpg' },
          { id: 'nm2', year: '2026', title: 'Engagement & Du’a', caption: 'Surrounded by elders in Colombo.', image: '/images/wedding-venue.jpg' },
          { id: 'nm3', year: '2027', title: 'Nikah & Walima', caption: 'Beginning our chapter together, Insha’Allah.', image: '/images/wedding-reception.jpg' },
        ],
        events: [
          {
            id: 'ne1',
            label: 'Solemn Nikah Ceremony',
            time: '5:00 PM',
            date: '18 September 2027',
            venueName: 'Lotus Court · Shangri-La Colombo',
            address: '1 Galle Face, Colombo 02',
            description: 'Recitation of the Holy Qur’an, Nikah Khutbah, Ijab-e-Qubool & collective Du’a.',
            mapQuery: 'Shangri-La Colombo, Sri Lanka',
          },
          {
            id: 'ne2',
            label: 'Walima Banquet Dinner',
            time: '7:30 PM',
            date: '18 September 2027',
            venueName: 'Grand Ballroom · Shangri-La Colombo',
            address: '1 Galle Face, Colombo 02',
            description: 'Reception of guests and celebratory Halal Mughlai & Lankan feast.',
            mapQuery: 'Shangri-La Colombo, Sri Lanka',
          },
        ],
        dressCodeTitle: 'Modest Formal & Eastern Regal',
        dressCodeNote: 'Embroidered sherwanis, abayas, silk sarees, or formal evening attire.',
        dressSwatches: [
          { name: 'Emerald Silk', hex: '#14523E' },
          { name: 'Champagne Gold', hex: '#D4AF37' },
          { name: 'Pearl Ivory', hex: '#F7F1E3' },
          { name: 'Midnight Navy', hex: '#102444' },
        ],
        galleryPhotos: baseGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '25 August 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Signature Halal Feast (Mutton Biriyani)', 'Grilled Seafood Platter (Halal)', 'Vegetarian Mezze'],
        hashtag: '#AaliyahAndTariqNikah',
        closingBlessing: 'Barakallahu Lakuma Wa Baraka Alaikuma Wa Jama’a Bainakuma Fi Khair.',
      };

    case 'kovil':
      return {
        blessingTop: 'உ · பிள்ளையார் துணை',
        blessingTranslation: 'Sri Pillaiyar Thunai · Subha Muhurtham',
        eyebrow: 'Thirukalyana Vaibhogam',
        brideName: 'Ananya',
        groomName: 'Karthik',
        connector: 'with',
        brideParents: 'Daughter of Mr. & Mrs. Sundaram Iyer',
        groomParents: 'Son of Mr. & Mrs. Rajan Krishnamurthy',
        invitationProse:
          'With the divine grace of Lord Ganesha and the blessings of our elders, we joyfully invite you to grace the auspicious Thirumangalyam Muhurtham.',
        dateISO: '2027-08-22T09:05:00+05:30',
        endDateISO: '2027-08-22T15:00:00+05:30',
        displayDate: 'Sunday, 22 August 2027',
        displayTime: '9:05 AM',
        venueSummary: 'Sri Kailasanathar Mandapam · Colombo',
        venueAddress: 'Captain’s Garden Kovil Precinct, Colombo 10',
        mapQuery: 'Sri Kailawasanathan Swami Devasthanam Kovil, Colombo',
        heroImage: '/images/wedding-hero.jpg',
        quote: 'Mangalyam Tantunanena Mama Jeevana Hetuna — With this sacred thread, we walk seven steps as eternal companions.',
        quoteSource: 'Saptapadi Vedic Vow',
        storyLead: 'Guided by Nadaswaram melodies, jasmine garlands, and ancestral grace.',
        storyMilestones: [
          { id: 'km1', year: '2024', title: 'First Filter Coffee', caption: 'A sunlit evening conversation in Bambalapitiya.', image: '/images/wedding-story.jpg' },
          { id: 'km2', year: '2026', title: 'Nichayathartham', caption: 'Silk pattu exchange and tambulam blessings.', image: '/images/wedding-venue.jpg' },
          { id: 'km3', year: '2027', title: 'Thirumangalyam', caption: 'Beneath the marigold mandapam at auspicious Muhurtham.', image: '/images/wedding-reception.jpg' },
        ],
        events: [
          {
            id: 'ke1',
            label: 'Gauri Puja, Kashi Yatra & Muhurtham',
            time: '9:05 AM',
            date: '22 August 2027',
            venueName: 'Sri Kailasanathar Raja Mandapam',
            address: 'Colombo 10',
            description: 'Nadaswaram mangala isai, Kanyadaanam, Mangalya Dharanam & Saptapadi.',
            mapQuery: 'Sri Kailawasanathan Swami Devasthanam Kovil, Colombo',
          },
          {
            id: 'ke2',
            label: 'Banana-Leaf Kalyana Sadhya',
            time: '12:00 PM',
            date: '22 August 2027',
            venueName: 'Kovil Annadhanam Hall',
            address: 'Colombo 10',
            description: 'Traditional 18-course festive vegetarian Sadhya with payasam.',
            mapQuery: 'Sri Kailawasanathan Swami Devasthanam Kovil, Colombo',
          },
        ],
        dressCodeTitle: 'Kanchipuram Pattu & Veshti Sattai',
        dressCodeNote: 'Rich Kanchipuram silk sarees, silk kurtas, or traditional veshti warmly encouraged.',
        dressSwatches: [
          { name: 'Kumkum Sindoor', hex: '#8E1722' },
          { name: 'Manjal Gold', hex: '#D89A1E' },
          { name: 'Mayil Peacock', hex: '#0F5C58' },
          { name: 'Jasmine Ivory', hex: '#FAF3E3' },
        ],
        galleryPhotos: baseGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '01 August 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Traditional Banana-Leaf Sadhya (Pure Veg)', 'Jain Pure Vegetarian'],
        hashtag: '#AnanyaWedsKarthik',
        closingBlessing: 'Subhamastu · May divine grace illuminate your home.',
      };

    case 'church':
      return {
        blessingTop: 'Holy Matrimony',
        blessingTranslation: 'Love bears all things, believes all things, hopes all things, endures all things',
        eyebrow: 'Sacrament of Holy Matrimony',
        brideName: 'Rachel',
        groomName: 'Julian',
        connector: '&',
        brideParents: 'Daughter of Mr. & Mrs. Jerome De Mel',
        groomParents: 'Son of Mr. & Mrs. Christopher Rodrigo',
        invitationProse:
          'Together with our families, we joyfully invite you to witness and celebrate our vows of Holy Matrimony followed by an evening reception.',
        dateISO: '2027-11-20T15:30:00+05:30',
        endDateISO: '2027-11-20T22:30:00+05:30',
        displayDate: 'Saturday, 20 November 2027',
        displayTime: 'Nuptial Mass · 3:30 PM',
        venueSummary: 'St. Theresa’s Church & Cinnamon Grand · Colombo',
        venueAddress: 'Thimbirigasyaya Road, Colombo 05',
        mapQuery: "St. Theresa's Church, Colombo 05, Sri Lanka",
        heroImage: '/images/wedding-hero.jpg',
        quote: 'Therefore what God has joined together, let no one separate.',
        quoteSource: 'Mark 10:9',
        storyLead: 'From choir loft harmonies to walking down the sunlit nave together.',
        storyMilestones: [
          { id: 'cm1', year: '2021', title: 'Sunday Choir', caption: 'Where a shared hymn Sheet sparked five years of laughter.', image: '/images/wedding-story.jpg' },
          { id: 'cm2', year: '2026', title: 'Proposal in Nuwara Eliya', caption: 'Misty cypress hills and a quiet yes.', image: '/images/wedding-venue.jpg' },
          { id: 'cm3', year: '2027', title: 'Chapel Vows', caption: 'Exchanging rings before God and our dearest family.', image: '/images/wedding-reception.jpg' },
        ],
        events: [
          {
            id: 'ce1',
            label: 'Solemn Nuptial Mass & Ring Exchange',
            time: '3:30 PM',
            date: '20 November 2027',
            venueName: 'St. Theresa’s Church',
            address: 'Colombo 05',
            description: 'Bridal procession, liturgy of matrimony, nuptial blessing & signing of the register.',
            mapQuery: "St. Theresa's Church, Colombo 05, Sri Lanka",
          },
          {
            id: 'ce2',
            label: 'Champagne Reception & Dinner Dance',
            time: '7:00 PM',
            date: '20 November 2027',
            venueName: 'Oak Room · Cinnamon Grand',
            address: '77 Galle Road, Colombo 03',
            description: 'First dance, wedding toast, gourmet dinner, and live band.',
            mapQuery: 'Cinnamon Grand Colombo, Sri Lanka',
          },
        ],
        dressCodeTitle: 'Black-Tie Optional & Pastel Evening',
        dressCodeNote: 'Dark lounge suits, floor-length evening gowns, or silk sarees.',
        dressSwatches: [
          { name: 'Lily Alabaster', hex: '#FAF8F4' },
          { name: 'Sanctuary Gold', hex: '#B89450' },
          { name: 'Eucalyptus Sage', hex: '#7C8E7A' },
          { name: 'Charcoal Tuxedo', hex: '#26282C' },
        ],
        galleryPhotos: baseGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '25 October 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Herb-Crusted Lamb & Roast Jus', 'Pan-Seared Modha Fillet', 'Wild Mushroom Wellington (Veg)'],
        hashtag: '#RachelAndJulian2027',
        closingBlessing: 'With grateful hearts, we look forward to celebrating with you.',
      };

    case 'military':
      return {
        blessingTop: 'PER ARDUA AD ASTRA · OPERATION BLUE WINGS',
        blessingTranslation: 'SLAF Ceremonial Matrimonial Dispatch // Clearance Level ∞',
        eyebrow: 'Ceremonial Service Wedding',
        brideName: 'Oshadi',
        groomName: 'Flt. Lt. Kasun',
        connector: '&',
        brideParents: 'Daughter of Mr. & Mrs. Rohana Senanayake',
        groomParents: 'Son of Air Cdre. & Mrs. Bandula Jayasuriya',
        invitationProse:
          'Together with our families, we request the honour of your presence as we unite beneath the Ceremonial Arch of Sabres and formation flypast.',
        dateISO: '2027-12-27T09:30:00+05:30',
        endDateISO: '2027-12-27T16:30:00+05:30',
        displayDate: 'Monday, 27 December 2027',
        displayTime: '0930 HRS · Guard of Honour',
        venueSummary: 'Eagles’ Lakeside Banquet & Convention Hall · Attidiya',
        venueAddress: 'SLAF Station Precinct, Attidiya, Sri Lanka',
        mapQuery: 'Eagles Lakeside Banquet and Convention Hall, Attidiya',
        heroImage: '/images/wedding-hero.jpg',
        quote: 'Through adversity to the stars — two wings flying in lifelong formation.',
        quoteSource: 'No. 5 Jet Squadron Toast',
        storyLead: 'From commissioning parade salutes to a lifetime flight plan.',
        storyMilestones: [
          { id: 'mm1', year: '2021', title: 'Wings Parade · China Bay', caption: 'Where an officer’s wings met an unforgettable smile.', image: '/images/wedding-story.jpg' },
          { id: 'mm2', year: '2025', title: 'Cleared for Takeoff', caption: 'A sunset proposal overlooking Trincomalee Harbour.', image: '/images/wedding-venue.jpg' },
          { id: 'mm3', year: '2027', title: 'Arch of Sabres', caption: 'Marching beneath drawn ceremonial swords as husband and wife.', image: '/images/wedding-reception.jpg' },
        ],
        events: [
          {
            id: 'me1',
            label: '0930 HRS — Ceremonial Poruwa & Sword Arch',
            time: '0930 HRS',
            date: '27 December 2027',
            venueName: 'Lakeside Lawn · Eagles’ Lakeside',
            address: 'Attidiya',
            description: 'Auspicious Poruwa rites followed by the full SLAF Officers’ Arch of Sabres.',
            mapQuery: 'Eagles Lakeside Banquet and Convention Hall, Attidiya',
          },
          {
            id: 'me2',
            label: '1230 HRS — Officers’ Gala Luncheon',
            time: '1230 HRS',
            date: '27 December 2027',
            venueName: 'Grand Squadron Hall · Eagles’ Lakeside',
            address: 'Attidiya',
            description: 'Ceremonial cake cutting with service sword, squadron toasts & banquet.',
            mapQuery: 'Eagles Lakeside Banquet and Convention Hall, Attidiya',
          },
        ],
        dressCodeTitle: 'Ceremonial No. 1 Tunic / Formal Lounge',
        dressCodeNote: 'Serving officers: Ceremonial Dress with medals. Civilian guests: Silk sarees or formal suits.',
        dressSwatches: [
          { name: 'Air Force Barathea', hex: '#0D2240' },
          { name: 'Sky Blue', hex: '#5D89BA' },
          { name: 'Sabre Gold', hex: '#D4B87A' },
          { name: 'Dress White', hex: '#F5F8FC' },
        ],
        galleryPhotos: baseGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '01 December 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Commanders’ Gala Buffet', 'Western Grilled Fillet', 'Vegetarian Platter'],
        hashtag: '#WingsOfKasunAndOshadi',
        closingBlessing: 'Clear skies, tailwinds, and our deepest gratitude for your presence.',
      };

    default:
      return {
        blessingTop:
          template.archetype === 'save-the-date'
            ? 'Save Our Date · Formal Invitation to Follow'
            : template.archetype === 'companion'
              ? 'Reception Concierge · Welcome to Our Celebration'
              : 'Together With Our Families',
        eyebrow:
          template.archetype === 'save-the-date'
            ? 'Save The Date'
            : template.archetype === 'companion'
              ? 'Find Your Table'
              : 'The Wedding Celebration Of',
        brideName: 'Nethmi',
        groomName: 'Rehan',
        connector: '&',
        brideParents: 'Daughter of Mr. & Mrs. Priyantha Jayawardena',
        groomParents: 'Son of Mr. & Mrs. Rohan Dias',
        invitationProse:
          'Together with our families, we warmly invite you to share in our joy as we exchange vows and celebrate beneath the evening lights.',
        dateISO: '2027-10-16T17:00:00+05:30',
        endDateISO: '2027-10-16T23:00:00+05:30',
        displayDate: 'Saturday, 16 October 2027',
        displayTime: '5:00 PM Onwards',
        venueSummary: 'Galle Face Hotel · Colombo',
        venueAddress: '2 Galle Road, Colombo 03, Sri Lanka',
        mapQuery: 'Galle Face Hotel, Colombo, Sri Lanka',
        heroImage: '/images/wedding-hero.jpg',
        quote: 'Whatever our souls are made of, yours and mine are the same.',
        quoteSource: 'Emily Brontë',
        storyLead: 'Five years of coffee dates, coastal drives, and building a home together.',
        storyMilestones: [
          { id: 'wm1', year: '2022', title: 'Galle Fort Sunset', caption: 'A chance conversation on the ramparts that never ended.', image: '/images/wedding-story.jpg' },
          { id: 'wm2', year: '2025', title: 'Under Southern Stars', caption: 'A quiet cliffside proposal in Mirissa.', image: '/images/wedding-venue.jpg' },
          { id: 'wm3', year: '2027', title: 'By the Ocean', caption: 'Celebrating with everyone we love at Galle Face.', image: '/images/wedding-reception.jpg' },
        ],
        events: [
          {
            id: 'we1',
            label: 'Sunset Vows & Champagne Lawn',
            time: '5:00 PM',
            date: '16 October 2027',
            venueName: 'Chequerboard Lawn · Galle Face Hotel',
            address: '2 Galle Road, Colombo 03',
            description: 'Oceanfront vows at golden hour accompanied by live strings.',
            mapQuery: 'Galle Face Hotel, Colombo, Sri Lanka',
          },
          {
            id: 'we2',
            label: 'Grand Ballroom Dinner & Dancing',
            time: '7:30 PM',
            date: '16 October 2027',
            venueName: 'Jubilee Ballroom · Galle Face Hotel',
            address: '2 Galle Road, Colombo 03',
            description: 'Champagne toasts, gourmet banquet, first dance, and celebration.',
            mapQuery: 'Galle Face Hotel, Colombo, Sri Lanka',
          },
        ],
        dressCodeTitle: 'Black-Tie Optional · Island Formal',
        dressCodeNote: 'Flowing silk sarees, floor-length gowns, or dark tailored lounge suits.',
        dressSwatches: [
          { name: 'Champagne Ivory', hex: '#F6F1E8' },
          { name: 'Burnished Gold', hex: '#B68D40' },
          { name: 'Dusty Rose', hex: '#C98C84' },
          { name: 'Espresso Charcoal', hex: '#2A2522' },
        ],
        galleryPhotos: baseGallery,
        seatingList: DEFAULT_SEATING,
        sectionsEnabled: allSectionsOn,
        rsvpDeadline: '20 September 2027',
        whatsappNumber: '+94 77 248 9100',
        mealOptions: ['Signature Gala Menu', 'Ocean Seafood Grill', 'Truffle Risotto (Vegetarian)'],
        hashtag: '#NethmiAndRehan2027',
        closingBlessing: 'With all our love — we cannot wait to celebrate with you.',
      };
  }
}

function normalizeAssetPath(src?: string): string {
  if (!src) return '/images/wedding-hero.jpg';
  if (src.startsWith('./')) return src.slice(1);
  return src;
}

/**
 * Merges 100% of live Supabase / Super Admin `EventConfig` customizations onto a template's defaults!
 */
export function resolveInvitationContent(
  template: InvitationTemplateConfig,
  liveConfig?: EventConfig | null,
  preferArchetypeDefaults = false
): InvitationContent {
  const defaults = getArchetypeContent(template);
  if (!liveConfig || preferArchetypeDefaults) {
    return defaults;
  }

  const isCustomCouple =
    Boolean(liveConfig.hero.primaryName) &&
    liveConfig.hero.primaryName.trim().toLowerCase() !== defaults.brideName.toLowerCase();

  return {
    ...defaults,
    brideParents: isCustomCouple ? undefined : defaults.brideParents,
    groomParents: isCustomCouple ? undefined : defaults.groomParents,
    eyebrow: liveConfig.hero.eyebrow || defaults.eyebrow,
    brideName: liveConfig.hero.primaryName || defaults.brideName,
    groomName: liveConfig.hero.secondaryName || defaults.groomName,
    connector: liveConfig.hero.connector || defaults.connector,
    invitationProse: liveConfig.hero.subtitle || defaults.invitationProse,
    dateISO: liveConfig.hero.dateISO || defaults.dateISO,
    endDateISO: liveConfig.hero.endDateISO || defaults.endDateISO,
    displayDate: liveConfig.hero.displayDate || defaults.displayDate,
    displayTime: liveConfig.hero.displayTime || defaults.displayTime,
    venueSummary: liveConfig.venue.name || defaults.venueSummary,
    venueAddress:
      `${liveConfig.venue.addressLine1}${liveConfig.venue.addressLine2 ? `, ${liveConfig.venue.addressLine2}` : ''}` ||
      defaults.venueAddress,
    venueImage: liveConfig.venue.image ? normalizeAssetPath(liveConfig.venue.image) : undefined,
    parkingNote: liveConfig.venue.parkingNote,
    accommodationNote: liveConfig.venue.accommodationNote,
    mapQuery: liveConfig.venue.mapQuery || defaults.mapQuery,
    heroImage: normalizeAssetPath(liveConfig.hero.backgroundImage),
    quote: liveConfig.hero.quote || defaults.quote,
    quoteSource: liveConfig.hero.quoteAuthor || defaults.quoteSource,
    storyLead: liveConfig.story.lead || defaults.storyLead,
    storyMilestones:
      liveConfig.story.chapters.length > 0
        ? liveConfig.story.chapters.map((c) => ({
            id: c.id,
            year: c.year,
            title: c.title,
            caption: c.description,
            image: normalizeAssetPath(c.image),
          }))
        : defaults.storyMilestones,
    events:
      liveConfig.schedule.items.length > 0
        ? liveConfig.schedule.items.map((item) => ({
            id: item.id,
            label: item.title,
            time: item.time,
            date: liveConfig.hero.displayDate,
            venueName: item.location || liveConfig.venue.name,
            address: liveConfig.venue.addressLine1,
            description: item.description,
            mapQuery: liveConfig.venue.mapQuery || liveConfig.venue.name,
          }))
        : defaults.events,
    dressCodeTitle: liveConfig.dressCode.title || defaults.dressCodeTitle,
    dressCodeNote: liveConfig.dressCode.description || defaults.dressCodeNote,
    dressSwatches:
      liveConfig.dressCode.palette.length > 0
        ? liveConfig.dressCode.palette
        : defaults.dressSwatches,
    galleryPhotos:
      liveConfig.gallery.photos.length > 0
        ? liveConfig.gallery.photos.map((p) => ({
            id: p.id,
            src: normalizeAssetPath(p.src),
            caption: p.caption,
          }))
        : defaults.galleryPhotos,
    registryNote: liveConfig.registry.note,
    registryLinks: liveConfig.registry.links.map((l) => ({
      id: l.id,
      label: l.title || l.subtitle || 'Registry',
      url: l.url,
    })),
    faqItems: liveConfig.faq.items,
    rsvpDeadline: liveConfig.rsvp.deadline || defaults.rsvpDeadline,
    whatsappNumber: liveConfig.rsvp.whatsappNumber || defaults.whatsappNumber,
    secondaryWhatsappNumber: liveConfig.rsvp.secondaryWhatsappNumber,
    mealOptions:
      liveConfig.rsvp.mealOptions.length > 0 ? liveConfig.rsvp.mealOptions : defaults.mealOptions,
    collectDietary: liveConfig.rsvp.mealOptions.length > 0,
    collectSongRequest: liveConfig.rsvp.askSongRequest,
    envelopeOverrides: {
      enabled: liveConfig.envelope.enabled,
      monogram: liveConfig.envelope.sealMonogram,
      headline: liveConfig.envelope.headline,
      subtitle: liveConfig.envelope.subline,
      buttonLabel: liveConfig.envelope.buttonLabel,
      waxSealColor: liveConfig.customColors?.seal,
    },
    sectionsEnabled: {
      story: liveConfig.story.enabled,
      schedule: liveConfig.schedule.enabled,
      venue: liveConfig.venue.enabled,
      gallery: liveConfig.gallery.enabled,
      dressCode: liveConfig.dressCode.enabled,
      registry: liveConfig.registry.enabled,
      faq: liveConfig.faq.enabled,
      rsvp: liveConfig.rsvp.enabled,
    },
    monogram: liveConfig.footer.monogram,
    hashtag: liveConfig.footer.hashtag || defaults.hashtag,
    closingBlessing: liveConfig.footer.closingLine || defaults.closingBlessing,
  };
}
