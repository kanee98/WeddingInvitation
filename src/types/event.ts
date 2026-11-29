export type EventType = 'kandyan-wedding' | 'wedding' | 'birthday';

/**
 * Complete 60-template catalog matching https://invitation.lk/templates in exact order.
 */
export type ThemeId =
  | 'ivory-nilame'
  | 'ivory-heart'
  | 'church-arrival'
  | 'ivory-heart-homecoming'
  | 'ivory-noor'
  | 'nilame-traditional'
  | 'mandalaa-lotus'
  | 'ariya-sinhala'
  | 'chapel-vows'
  | 'kandyan-classic'
  | 'ivory-seal'
  | 'sage-seal'
  | 'scarlet-seal'
  | 'sky-to-shangrila'
  | 'blush-seal'
  | 'cobalt-seal'
  | 'celeste-seal'
  | 'obsidian-seal'
  | 'velvet-homecoming'
  | 'ceylon-traditional'
  | 'pearl-lace'
  | 'ceylon-rustic'
  | 'lucky-day'
  | 'find-your-seat'
  | 'sindoor-bliss'
  | 'eucalyptus-seal'
  | 'golden-seal'
  | 'winter-waltz'
  | 'palm-drive'
  | 'emerald-nikah'
  | 'maroon-nikah'
  | 'midnight-nikah'
  | 'ivory-nikah'
  | 'sage-envelope'
  | 'rose-getaway'
  | 'ruby-seal'
  | 'amethyst-seal'
  | 'silver-seal'
  | 'pastel-seal'
  | 'onyx-seal'
  | 'sapphire-seal'
  | 'garnet-twine'
  | 'mocha-seal'
  | 'pink-watercolor'
  | 'serenity-nikah'
  | 'azure-veil'
  | 'emerald-envelope'
  | 'mandapam'
  | 'autumn-seal'
  | 'kumkum-seal'
  | 'manjal-seal'
  | 'mayil-seal'
  | 'neelambari-seal'
  | 'eternal-noir'
  | 'modern-bloom'
  | 'hydrangea-lace'
  | 'wings-of-honour'
  | 'confetti-pop'
  | 'noir-photobooth'
  | 'colombo-popup';

export type TemplateStyleCategory =
  | 'traditional'
  | 'seal-envelope'
  | 'floral'
  | 'modern'
  | 'hindu-tamil'
  | 'islamic'
  | 'church';

export type TemplateTier = 'essential' | 'signature';

export type DesignMotif =
  | 'heart-pearl'
  | 'kandyan-mandala'
  | 'chapel-rose'
  | 'foiled-peony'
  | 'botanical-seal'
  | 'nikah-arabesque'
  | 'hindu-zari'
  | 'ceylon-border'
  | 'beeralu-lace'
  | 'rustic-twine'
  | 'watercolor-wash'
  | 'airforce-dossier'
  | 'modern-interactive';

export type LayoutVariant =
  | 'storybook-hearth'
  | 'mandala-bilingual'
  | 'chapel-rose'
  | 'foiled-seal-atelier'
  | 'sky-shangrila'
  | 'ceylon-monarch'
  | 'mandapam-kovil'
  | 'watercolor-editorial'
  | 'lucky-slot'
  | 'seat-companion'
  | 'palm-drive'
  | 'wings-of-honour'
  | 'confetti-birthday'
  | 'noir-photobooth'
  | 'colombo-popup';

export type IntroStyle =
  | 'heart-seal-gate'
  | 'four-flap-seal'
  | 'mandala-bilingual'
  | 'chapel-doors'
  | 'rustic-twine'
  | 'classified-dossier'
  | 'gift-box-pop'
  | 'top-flap-foil'
  | 'velvet-curtain'
  | 'none';

export type ParticleStyle = 'rose-lotus' | 'gold-dust' | 'jasmine-white' | 'none';

export interface CustomThemeColors {
  bg?: string;
  surface?: string;
  accent?: string;
  ink?: string;
  seal?: string;
}

export interface ClientPermissions {
  packageName: string;
  showRsvpStats: boolean;
  showOpenTracking: boolean;
  allowCsvExport: boolean;
  allowGuestLinkGenerator: boolean;
  allowQuickContentEdits: boolean;
}

export type ScheduleIcon =
  | 'ceremony'
  | 'cocktail'
  | 'dinner'
  | 'music'
  | 'toast'
  | 'cake'
  | 'sparkle'
  | 'camera';

export interface ThemePalette {
  id: ThemeId;
  order: number;
  name: string;
  description: string;
  tier: TemplateTier;
  styleCategory: TemplateStyleCategory;
  eventCategory: 'wedding' | 'birthday';
  hasCoverPage: boolean;
  hasVideoOpening: boolean;
  hasGuestNames: boolean;
  /** Sacred cultural calligraphy or crest shown at top of cover & hero */
  sacredHeader?: 'sinhala' | 'bismillah' | 'pillaiyar' | 'cross' | 'slaf' | 'none';
  motif?: DesignMotif;
  layoutVariant: LayoutVariant;
  introStyle: IntroStyle;
  particleStyle: ParticleStyle;
  cardShape?: 'arch' | 'pill' | 'sharp' | 'classic';
  sourceLabel?: string;
  mode: 'light' | 'dark';
  swatches: [string, string, string];
  fonts: {
    serif: string;
    script: string;
    sans: string;
  };
  vars: {
    '--color-bg': string;
    '--color-surface': string;
    '--color-surface-alt': string;
    '--color-ink': string;
    '--color-muted': string;
    '--color-accent': string;
    '--color-accent-soft': string;
    '--color-border': string;
    '--color-envelope': string;
    '--color-envelope-flap': string;
    '--color-seal': string;
  };
}

export interface StoryChapter {
  id: string;
  year: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  location: string;
  description: string;
  icon: ScheduleIcon;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect?: 'landscape' | 'portrait' | 'square';
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface RegistryLink {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  badge?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface RsvpSubmission {
  id: string;
  submittedAt: string;
  fullName: string;
  email: string;
  phone: string;
  attending: 'yes' | 'no';
  guestCount: number;
  mealPreference: string;
  dietaryNotes: string;
  songRequest: string;
  message: string;
}

export interface EventConfig {
  eventType: EventType;
  themeId: ThemeId;
  layoutVariant?: LayoutVariant;
  introStyle?: IntroStyle;
  particleStyle?: ParticleStyle;
  customColors?: CustomThemeColors;
  clientPermissions?: ClientPermissions;
  meta: {
    pageTitle: string;
    description: string;
  };
  envelope: {
    enabled: boolean;
    sealMonogram: string;
    recipientDefault: string;
    headline: string;
    subline: string;
    buttonLabel: string;
  };
  hero: {
    eyebrow: string;
    primaryName: string;
    connector: string;
    secondaryName: string;
    subtitle: string;
    /** ISO-8601 date-time string used for countdown & calendar export, e.g. "2027-06-19T16:30:00" */
    dateISO: string;
    /** ISO-8601 end date-time for calendar invite */
    endDateISO: string;
    displayDate: string;
    displayTime: string;
    locationShort: string;
    backgroundImage: string;
    quote: string;
    quoteAuthor: string;
  };
  story: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    lead: string;
    chapters: StoryChapter[];
  };
  schedule: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    items: ScheduleItem[];
  };
  venue: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    name: string;
    addressLine1: string;
    addressLine2: string;
    description: string;
    image: string;
    /** Used to generate Google Maps / Apple Maps links and embedded map */
    mapQuery: string;
    parkingNote: string;
    accommodationNote: string;
  };
  gallery: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    photos: GalleryPhoto[];
  };
  dressCode: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    attireLabel: string;
    description: string;
    palette: ColorSwatch[];
    note: string;
  };
  registry: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    note: string;
    links: RegistryLink[];
  };
  faq: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    items: FaqItem[];
  };
  rsvp: {
    enabled: boolean;
    eyebrow: string;
    title: string;
    subtitle: string;
    deadline: string;
    maxGuestsPerParty: number;
    askPhone: boolean;
    whatsappNumber: string;
    whatsappHostLabel?: string;
    secondaryWhatsappNumber?: string;
    secondaryWhatsappLabel?: string;
    mealOptions: string[];
    askSongRequest: boolean;
    confirmationMessage: string;
  };
  music: {
    enabled: boolean;
    trackTitle: string;
    artist: string;
    audioUrl: string;
  };
  footer: {
    monogram: string;
    closingLine: string;
    hashtag: string;
    contactEmail: string;
    contactPhone: string;
  };
}
