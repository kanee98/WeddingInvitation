export type EventType = 'kandyan-wedding' | 'wedding' | 'birthday';

export type ThemeId =
  | 'kandyan-royal'
  | 'ivory-gold'
  | 'sage-estate'
  | 'rose-velvet'
  | 'midnight-noir'
  | 'champagne-soiree';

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
  mode: 'light' | 'dark';
  swatches: [string, string, string];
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
     * Google Apps Script Web App URL ("https://script.google.com/macros/s/.../exec")
     * Receives every RSVP confirmation directly into your Google Sheet in real time.
     */
    googleSheetWebAppUrl: string;
    /**
     * Optional shareable Google Sheet link ("https://docs.google.com/spreadsheets/d/...")
     * Saved for you in the Hidden Studio so you can open or share the live sheet with your client.
     */
    googleSheetViewUrl: string;
    /** Optional fallback Formspree / Make / Zapier JSON webhook URL */
    webhookUrl: string;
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
