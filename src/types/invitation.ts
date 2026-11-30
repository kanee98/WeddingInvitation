export type TemplateCategory =
  | 'traditional'
  | 'seal-envelope'
  | 'floral'
  | 'hindu-tamil'
  | 'islamic'
  | 'church'
  | 'modern-special';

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
  | 'wax-seal'
  | 'envelope-flap'
  | 'royal-doors'
  | 'arch-veil'
  | 'tactical-briefing'
  | 'direct-scroll';

export type LayoutArchitecture =
  | 'mandala-lotus'
  | 'sky-journey'
  | 'rose-postcard'
  | 'kovil-mandapam'
  | 'nikah-arabesque'
  | 'tactical-dossier'
  | 'storybook-seal';

export type ParticlePreset = 'lotus' | 'rose' | 'jasmine' | 'gold' | 'none';

export interface InvitationPalette {
  mode: 'light' | 'dark';
  /** Outer desktop ambient stage tint */
  backdrop: string;
  /** Primary card canvas color */
  canvas: string;
  /** Elevated card surface */
  surface: string;
  /** Secondary tinted card surface */
  surfaceAlt: string;
  /** Primary body/heading ink */
  ink: string;
  /** Muted subtitle/caption ink */
  muted: string;
  /** Primary metallic foil / accent hex */
  accent: string;
  /** Secondary highlight / foil sheen hex */
  foilLight: string;
  /** Envelope / gate surface hex */
  envelope: string;
  /** Envelope flap / door trim hex */
  envelopeFlap: string;
  /** Wax seal color hex */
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
  /** Optional CSS filter (`hue-rotate(...) saturate(...) brightness(...)`) applied to base raster seal/ornaments */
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
  rsvpDeadline: string;
  whatsappNumber: string;
  secondaryWhatsappNumber?: string;
  mealOptions: string[];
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
