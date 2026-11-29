export type EventType = 'kandyan-wedding' | 'wedding' | 'birthday';

export type ThemeId =
  | 'kandyan-royal'
  | 'lotus-mandala'
  | 'kandyan-mural'
  | 'golden-peony'
  | 'beeralu-frame'
  | 'muhurtham'
  | 'airforce-sabre'
  | 'royal-burgundy'
  | 'terracotta-ivory'
  | 'plum-orchid'
  | 'sapphire-mint'
  | 'champagne-olive'
  | 'monochrome-minimal'
  | 'emerald-peacock'
  | 'midnight-sapphire'
  | 'ivory-gold'
  | 'sage-estate'
  | 'rose-velvet'
  | 'midnight-noir'
  | 'champagne-soiree';

export type DesignMotif =
  | 'lotus-mandala'
  | 'kandyan-mural'
  | 'golden-peony'
  | 'beeralu-lace'
  | 'muhurtham-temple'
  | 'emerald-royal'
  | 'airforce-brass'
  | 'minimalist-modern'
  | 'classic-editorial';

export type LayoutVariant =
  | 'classic-editorial'
  | 'lotus-mandala'
  | 'heritage-mural'
  | 'beeralu-letterpress'
  | 'airforce-mess'
  | 'velvet-curtain'
  | 'cathedral-arch'
  | 'royal-split';

export type IntroStyle =
  | 'envelope'
  | 'silk-ribbon'
  | 'lotus-sunburst'
  | 'velvet-curtain'
  | 'monogram-gate'
  | 'scroll-herald';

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
  name: string;
  description: string;
  category?: 'cultural' | 'editorial' | 'gala';
  motif?: DesignMotif;
  layoutVariant?: LayoutVariant;
  introStyle?: IntroStyle;
  cardShape?: 'arch' | 'pill' | 'sharp' | 'classic';
  sourceLabel?: string;
  mode: 'light' | 'dark';
  swatches: [string, string, string];
  fonts?: {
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
    /**
     * Primary WhatsApp number (with country code, e.g. "+94 77 248 9100" or "077 248 9100")
     * where guest RSVP confirmations are sent directly via WhatsApp.
     */
    whatsappNumber: string;
    whatsappHostLabel?: string;
    /**
     * Optional second WhatsApp number (e.g. Groom's side / Planner WhatsApp)
     * so guests can choose which side to message.
     */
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
    /** Optional direct MP3/OGG URL. If left empty, plays built-in gentle Web Audio ambient chimes. */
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
