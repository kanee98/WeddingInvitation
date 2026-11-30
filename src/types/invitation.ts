export type TemplateCategory =
  | 'traditional'
  | 'cinematic'
  | 'cultural-faith'
  | 'editorial-modern'
  | 'interactive-companion';

export type CeremonyArchetype =
  | 'poruwa'
  | 'nikah'
  | 'kovil'
  | 'church'
  | 'homecoming'
  | 'western'
  | 'military'
  | 'save-the-date'
  | 'companion';

export type GateMechanic =
  | 'mandala-wheel'
  | 'book-cover'
  | 'flight-radar'
  | 'satin-ribbon'
  | 'temple-doors'
  | 'arabesque-seal'
  | 'chapel-sunbeam'
  | 'tactical-briefing'
  | 'velvet-curtain'
  | 'architectural-slipcase'
  | 'champagne-shimmer'
  | 'direct-scroll';

export type LayoutArchitecture =
  | 'mandala-lotus'
  | 'nilame-storybook'
  | 'sky-journey'
  | 'rose-postcard'
  | 'kovil-mandapam'
  | 'nikah-arabesque'
  | 'chapel-triptych'
  | 'tactical-dossier'
  | 'vogue-noir'
  | 'colombo-diorama'
  | 'lucky-jackpot'
  | 'vip-concierge';

export type ParticlePreset = 'lotus' | 'rose' | 'jasmine' | 'gold' | 'none';

export interface InvitationPalette {
  mode: 'light' | 'dark';
  backdrop: string;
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
}

export interface TypographyPairing {
  display: string;
  script: string;
  serif: string;
  sans: string;
  mono?: string;
}

export interface OrnamentAssetSet {
  paperTexture: string;
  heroBackdrop?: string;
  waxSeal: string;
  sealFilter?: string;
  cornerFilter?: string;
  floralCorner?: string;
  dividerCrest: string;
  archFrame?: string;
  headerBanner?: string;
  embossOverlay?: string;
  heroShape: 'arch' | 'oval' | 'pill' | 'editorial' | 'minimal';
}

export interface InvitationEventItem {
  id: string;
  label: string;
  time: string;
  date: string;
  venueName: string;
  address: string;
  description: string;
  mapQuery: string;
}

export interface InvitationStoryMilestone {
  id: string;
  year: string;
  title: string;
  caption: string;
  image: string;
}

export interface InvitationSeatAssignment {
  guestName: string;
  tableName: string;
  tableNumber: string;
  seats: string;
  zone: string;
}

export interface InvitationContent {
  blessingTop?: string;
  blessingTranslation?: string;
  eyebrow: string;
  brideName: string;
  groomName: string;
  connector: string;
  brideParents?: string;
  groomParents?: string;
  invitationProse: string;
  dateISO: string;
  endDateISO: string;
  displayDate: string;
  displayTime: string;
  venueSummary: string;
  venueAddress: string;
  venueImage?: string;
  parkingNote?: string;
  accommodationNote?: string;
  mapQuery: string;
  heroImage: string;
  quote: string;
  quoteSource: string;
  storyLead: string;
  storyMilestones: InvitationStoryMilestone[];
  events: InvitationEventItem[];
  dressCodeTitle: string;
  dressCodeNote: string;
  dressSwatches: Array<{ name: string; hex: string }>;
  galleryPhotos: Array<{ id: string; src: string; caption: string }>;
  seatingList: InvitationSeatAssignment[];
  registryNote?: string;
  registryLinks?: Array<{ id: string; label: string; url: string }>;
  faqItems?: Array<{ id: string; question: string; answer: string }>;
  rsvpDeadline: string;
  whatsappNumber: string;
  secondaryWhatsappNumber?: string;
  mealOptions: string[];
  collectDietary?: boolean;
  collectSongRequest?: boolean;
  envelopeOverrides?: {
    enabled: boolean;
    monogram?: string;
    headline?: string;
    subtitle?: string;
    buttonLabel?: string;
    waxSealColor?: string;
  };
  sectionsEnabled: {
    story: boolean;
    schedule: boolean;
    venue: boolean;
    gallery: boolean;
    dressCode: boolean;
    registry: boolean;
    faq: boolean;
    rsvp: boolean;
  };
  monogram?: string;
  hashtag: string;
  closingBlessing: string;
}

export interface GuestContext {
  name: string;
  seats: number;
  hasExplicitGuest: boolean;
}

export interface InvitationTemplateConfig {
  id: string;
  order: number;
  name: string;
  tagline: string;
  architectureBadge: string;
  category: TemplateCategory;
  archetype: CeremonyArchetype;
  layout: LayoutArchitecture;
  particles: ParticlePreset;
  gate: GateMechanic;
  tier: 'essential' | 'signature';
  features: {
    coverPage: boolean;
    guestNames: boolean;
    music: boolean;
    bilingual?: 'sinhala' | 'tamil';
    seatFinder?: boolean;
    interactiveDate?: boolean;
    photoboothStrip?: boolean;
    popUpCard?: boolean;
  };
  palette: InvitationPalette;
  typography: TypographyPairing;
  ornaments: OrnamentAssetSet;
}
