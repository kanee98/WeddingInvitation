import type {
  EventConfig,
  IntroStyle,
  LayoutVariant,
  ParticleStyle,
  ThemeId,
} from '../types/event';
import { KANDYAN_WEDDING_PRESET, WEDDING_PRESET } from './presets';

export interface SignatureTemplate {
  id: ThemeId;
  name: string;
  subtitle: string;
  category: 'cultural' | 'editorial' | 'gala';
  layoutVariant: LayoutVariant;
  introStyle: IntroStyle;
  particleStyle: ParticleStyle;
  /** Preview wire layout type rendered inside Studio template cards */
  wireframe: 'mandala' | 'lace-grid' | 'arch-split' | 'mural-arch' | 'pill-frame' | 'velvet' | 'parallax';
}

export const SIGNATURE_TEMPLATES: SignatureTemplate[] = [
  {
    id: 'lotus-mandala',
    name: 'Lotus Mandala Silk',
    subtitle: 'Ivory & gold lotus mandala sunburst gate, gold foil serif names & Poruwa glow',
    category: 'cultural',
    layoutVariant: 'lotus-mandala',
    introStyle: 'lotus-sunburst',
    particleStyle: 'gold-dust',
    wireframe: 'mandala',
  },
  {
    id: 'kandyan-mural',
    name: 'Kandyan Mural Heritage',
    subtitle: 'Traditional ochre & crimson heritage parallax with Udarata filigree & 3D wax seal',
    category: 'cultural',
    layoutVariant: 'classic-editorial',
    introStyle: 'envelope',
    particleStyle: 'rose-lotus',
    wireframe: 'parallax',
  },
  {
    id: 'golden-peony',
    name: 'Golden Peony Ribbon',
    subtitle: 'Silk ribbon reveal, tall gold-foil stacked typography & lush ivory-blush silk framing',
    category: 'editorial',
    layoutVariant: 'lotus-mandala',
    introStyle: 'silk-ribbon',
    particleStyle: 'rose-lotus',
    wireframe: 'mandala',
  },
  {
    id: 'beeralu-frame',
    name: 'Beeralu Lace Atelier',
    subtitle: 'Southern Sri Lankan diamond bobbin-lace viewport frame & crisp calendar date grid',
    category: 'cultural',
    layoutVariant: 'beeralu-letterpress',
    introStyle: 'envelope',
    particleStyle: 'jasmine-white',
    wireframe: 'lace-grid',
  },
  {
    id: 'muhurtham',
    name: 'Subha Muhurtham Temple',
    subtitle: 'Tamil Hindu Gopuram temple arch, Kolam divider filigree & Muhurtham ritual timings',
    category: 'cultural',
    layoutVariant: 'heritage-mural',
    introStyle: 'envelope',
    particleStyle: 'gold-dust',
    wireframe: 'mural-arch',
  },
  {
    id: 'airforce-sabre',
    name: 'Air Force Ceremonial Sabre',
    subtitle: 'Arch of Sabres heraldry, Barathea navy Bento dispatch & Officers’ Mess protocol',
    category: 'cultural',
    layoutVariant: 'airforce-mess',
    introStyle: 'silk-ribbon',
    particleStyle: 'gold-dust',
    wireframe: 'arch-split',
  },
  {
    id: 'terracotta-ivory',
    name: 'Terracotta Desert Seal',
    subtitle: 'Warm sand & terracotta clay editorial suite with arched portrait & wax-seal story',
    category: 'editorial',
    layoutVariant: 'cathedral-arch',
    introStyle: 'envelope',
    particleStyle: 'rose-lotus',
    wireframe: 'arch-split',
  },
  {
    id: 'plum-orchid',
    name: 'Plum & Orchid Arch',
    subtitle: 'Deep aubergine plum & soft orchid silk with cathedral arches & Date/Time/Forever bar',
    category: 'editorial',
    layoutVariant: 'cathedral-arch',
    introStyle: 'envelope',
    particleStyle: 'rose-lotus',
    wireframe: 'arch-split',
  },
  {
    id: 'sapphire-mint',
    name: 'Royal Sapphire Botanical',
    subtitle: 'Fresh mint mist ivory paired with royal sapphire navy, gold crests & dual-column hero',
    category: 'editorial',
    layoutVariant: 'royal-split',
    introStyle: 'envelope',
    particleStyle: 'jasmine-white',
    wireframe: 'arch-split',
  },
  {
    id: 'champagne-olive',
    name: 'Champagne & Olive Linen',
    subtitle: 'Raw oat linen parchment with antique olive brass trim & clean itinerary flow',
    category: 'editorial',
    layoutVariant: 'royal-split',
    introStyle: 'envelope',
    particleStyle: 'gold-dust',
    wireframe: 'arch-split',
  },
  {
    id: 'monochrome-minimal',
    name: 'Monochrome Noir Atelier',
    subtitle: 'Architectural black & crisp alabaster cathedral arches with geometric monogram gate',
    category: 'editorial',
    layoutVariant: 'cathedral-arch',
    introStyle: 'monogram-gate',
    particleStyle: 'none',
    wireframe: 'arch-split',
  },
  {
    id: 'emerald-peacock',
    name: 'Emerald Peacock Royal',
    subtitle: 'Deep emerald teal velvet framed in sculpted arches, animated vines & accommodation cards',
    category: 'gala',
    layoutVariant: 'royal-split',
    introStyle: 'envelope',
    particleStyle: 'gold-dust',
    wireframe: 'pill-frame',
  },
  {
    id: 'midnight-sapphire',
    name: 'Midnight Sapphire Silk',
    subtitle: 'Midnight blue luxury pill frames, satin ribbon unwrap & dual couple showcase',
    category: 'gala',
    layoutVariant: 'royal-split',
    introStyle: 'silk-ribbon',
    particleStyle: 'gold-dust',
    wireframe: 'pill-frame',
  },
  {
    id: 'royal-burgundy',
    name: 'Royal Crimson Velvet',
    subtitle: 'Regal burgundy velvet curtains, blush rose highlights & spun gold crest stage',
    category: 'gala',
    layoutVariant: 'velvet-curtain',
    introStyle: 'velvet-curtain',
    particleStyle: 'rose-lotus',
    wireframe: 'velvet',
  },
];

export interface DesignTemplateStarter {
  themeId: ThemeId;
  label: string;
  tagline: string;
  applyStarter: (current: EventConfig) => EventConfig;
}

export const DESIGN_TEMPLATE_STARTERS: Partial<Record<ThemeId, DesignTemplateStarter>> = {
  'lotus-mandala': {
    themeId: 'lotus-mandala',
    label: 'Lotus Mandala Sinhala Suite',
    tagline: 'Sets sacred lotus mandala wording, gold dust particles & Poruwa Nakath timings',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'lotus-mandala',
      layoutVariant: 'lotus-mandala',
      introStyle: 'lotus-sunburst',
      particleStyle: 'gold-dust',
      hero: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.hero),
        eyebrow: 'Subha Mangala · Sacred Lotus Union',
        quote:
          '“As two sacred lotuses bloom in the morning sun, so do two hearts unite in eternal harmony.”',
      },
    }),
  },
  'kandyan-mural': {
    themeId: 'kandyan-mural',
    label: 'Kandyan Mural Heritage Suite',
    tagline: 'Sets heritage temple ochre tones & Udarata Poruwa ceremony timeline',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'kandyan-mural',
      layoutVariant: 'classic-editorial',
      introStyle: 'envelope',
      particleStyle: 'rose-lotus',
    }),
  },
  'golden-peony': {
    themeId: 'golden-peony',
    label: 'Golden Peony Ribbon Suite',
    tagline: 'Sets silk ribbon reveal, blush-gold floral tone & conservatory reception wording',
    applyStarter: () => ({
      ...structuredClone(WEDDING_PRESET),
      themeId: 'golden-peony',
      layoutVariant: 'lotus-mandala',
      introStyle: 'silk-ribbon',
      particleStyle: 'rose-lotus',
    }),
  },
  'beeralu-frame': {
    themeId: 'beeralu-frame',
    label: 'Beeralu Southern Lace Suite',
    tagline: 'Sets diamond bobbin-lace perimeter border, calendar grid & Galle heritage copy',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'beeralu-frame',
      layoutVariant: 'beeralu-letterpress',
      introStyle: 'envelope',
      particleStyle: 'jasmine-white',
      hero: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.hero),
        eyebrow: 'With Hearts Full of Love & Warmth',
        locationShort: 'Galle Fort · Sri Lanka',
      },
    }),
  },
  muhurtham: {
    themeId: 'muhurtham',
    label: 'Muhurtham Tamil Hindu Suite',
    tagline: 'Sets Pillaiyar blessing, Kovil Thirukalyana Muhurtham Nakshatra & Mandapam banquet',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'muhurtham',
      layoutVariant: 'heritage-mural',
      introStyle: 'envelope',
      particleStyle: 'gold-dust',
      meta: {
        pageTitle: 'Ananya & Karthik — Subha Muhurtham',
        description:
          'With Lord Ganesha’s blessings, join Ananya & Karthik for their Subha Muhurtham ceremony.',
      },
      envelope: {
        enabled: true,
        sealMonogram: 'A & K',
        recipientDefault: 'Dearly Beloved Family & Friends',
        headline: 'Sri Pillaiyar Thunai · Subha Muhurtham',
        subline: 'Two families joyfully invite you to bless the sacred Thali Muhurtham',
        buttonLabel: 'Open Muhurtham',
      },
      hero: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.hero),
        eyebrow: 'Aum Sivamayam · Subha Muhurtham',
        primaryName: 'Ananya',
        connector: '&',
        secondaryName: 'Karthik',
        subtitle:
          'With the blessings of elders and the divine grace of Lord Ganesha, we invite you to celebrate our sacred union.',
        locationShort: 'Colombo · Sri Lanka',
        quote: '“One auspicious moment ties two souls together for seven lifetimes.”',
        quoteAuthor: 'Subha Muhurtham Blessing',
      },
      schedule: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.schedule),
        eyebrow: 'Thirukalyana Vaibhogam',
        title: 'Auspicious Muhurtham Timings',
        subtitle: 'Sacred Kovil rituals followed by a traditional banana-leaf wedding feast.',
        items: [
          {
            id: 'muh-1',
            time: '7:45 AM',
            title: 'Mappillai Azhaippu & Nadaswaram',
            location: 'Temple Courtyard',
            description: 'Traditional welcome with rosewater, panner & temple music.',
            icon: 'music',
          },
          {
            id: 'muh-2',
            time: '9:05 AM',
            title: 'Subha Muhurtham (Thali Tying)',
            location: 'Main Mandapam',
            description: 'Sacred Mangalsutra tying accompanied by Akshathai blessings.',
            icon: 'ceremony',
          },
          {
            id: 'muh-3',
            time: '11:30 AM',
            title: 'Kalyana Virundhu (Banana-Leaf Feast)',
            location: 'Banquet Hall',
            description: 'Traditional pure vegetarian wedding feast served with family hospitality.',
            icon: 'dinner',
          },
        ],
      },
      dressCode: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.dressCode),
        enabled: true,
        eyebrow: 'Wedding Attire',
        title: 'Silk Sarees & Veshti',
        attireLabel: 'Traditional Silk & Festive',
        description:
          'Kanchipuram silks, temple jewellery, gold & festive South Asian attire warmly welcomed.',
        palette: [
          { name: 'Temple Gold', hex: '#B88A44' },
          { name: 'Kumkum Plum', hex: '#5C122B' },
          { name: 'Sandal Ivory', hex: '#FFF9EF' },
          { name: 'Kanchipuram Silk', hex: '#D49A3A' },
        ],
      },
      footer: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.footer),
        monogram: 'A & K',
        closingLine: 'Om Sri Ganeshaya Namah — Your presence is our cherished blessing.',
        hashtag: '#AnanyaWedsKarthik',
      },
    }),
  },
  'terracotta-ivory': {
    themeId: 'terracotta-ivory',
    label: 'Terracotta Warm Clay Suite',
    tagline: 'Sets warm terracotta palette, cathedral arch framing & intimate celebration copy',
    applyStarter: () => ({
      ...structuredClone(WEDDING_PRESET),
      themeId: 'terracotta-ivory',
      layoutVariant: 'cathedral-arch',
      introStyle: 'envelope',
      particleStyle: 'rose-lotus',
      hero: {
        ...structuredClone(WEDDING_PRESET.hero),
        eyebrow: 'Together With Their Families · Sacred Union',
        quote: '“Two souls bound in mercy, warmth, and everlasting devotion.”',
        quoteAuthor: 'Evening Blessing',
      },
      dressCode: {
        ...structuredClone(WEDDING_PRESET.dressCode),
        enabled: true,
        eyebrow: 'Attire Palette',
        title: 'Warm Clay, Cream & Gold',
        attireLabel: 'Formal Evening',
        description:
          'Formal eveningwear or flowing silk in warm terracotta, sand & ivory tones.',
        palette: [
          { name: 'Terracotta', hex: '#A84C2C' },
          { name: 'Warm Ivory', hex: '#F5EFE0' },
          { name: 'Espresso', hex: '#3D2B1F' },
          { name: 'Desert Rose', hex: '#C4714A' },
        ],
      },
    }),
  },
  'airforce-sabre': {
    themeId: 'airforce-sabre',
    label: 'Air Force Service Wedding Suite',
    tagline: 'Sets Squadron Guard of Honour, Arch of Sabres ceremony timetable & Officers Mess attire',
    applyStarter: () => ({
      ...structuredClone(WEDDING_PRESET),
      themeId: 'airforce-sabre',
      layoutVariant: 'airforce-mess',
      introStyle: 'silk-ribbon',
      particleStyle: 'gold-dust',
      meta: {
        pageTitle: 'Flt. Lt. Dilshan & Dr. Anuki — Air Force Service Wedding',
        description:
          'Join Flight Lieutenant Dilshan Rajapaksha & Dr. Anuki Perera for their Ceremonial Arch of Sabres Union.',
      },
      envelope: {
        enabled: true,
        sealMonogram: 'D & A',
        recipientDefault: 'Honored Officers, Family & Guests',
        headline: 'By Command of Honour & Devotion',
        subline: 'Two families and fellow aviators cordially invite you to our Ceremonial Union',
        buttonLabel: 'Open Ceremonial Dispatch',
      },
      hero: {
        ...structuredClone(WEDDING_PRESET.hero),
        eyebrow: 'Sri Lanka Air Force · Guard of Honour & Union',
        primaryName: 'Flt. Lt. Dilshan',
        connector: '&',
        secondaryName: 'Dr. Anuki',
        subtitle:
          'Under crossed ceremonial sabres and beside our dearest families, we invite you to share in the joy of our wedding celebration.',
        locationShort: 'Officers’ Mess · Colombo',
        quote: '“Through clear skies and solemn oath, two wings fly as one.”',
        quoteAuthor: 'Squadron Blessing',
      },
      schedule: {
        ...structuredClone(WEDDING_PRESET.schedule),
        eyebrow: 'Orders of Ceremony',
        title: 'Ceremonial Guard & Mess Banquet',
        subtitle: 'From Vows & Crossed Sabre Archway to evening Mess Toasts.',
        items: [
          {
            id: 'af-1',
            time: '3:30 PM',
            title: 'Arrival & Squadron Guard Lining',
            location: 'Garrison Chapel Forecourt',
            description: 'Guests take their seats as ceremonial colours are marshalled.',
            icon: 'ceremony',
          },
          {
            id: 'af-2',
            time: '4:00 PM',
            title: 'Marriage Vows & Arch of Sabres',
            location: 'St. Luke’s Air Force Chapel',
            description: 'Exchange of vows followed by the traditional Guard of Honour Sword Arch.',
            icon: 'sparkle',
          },
          {
            id: 'af-3',
            time: '6:30 PM',
            title: 'Loyal Toast & Mess Gala Banquet',
            location: 'Eagles’ Lakeside Officers’ Mess',
            description: 'Formal champagne toast, cake cutting by ceremonial sword & live orchestra.',
            icon: 'dinner',
          },
        ],
      },
      dressCode: {
        ...structuredClone(WEDDING_PRESET.dressCode),
        enabled: true,
        eyebrow: 'Official Dress Code',
        title: 'No. 1 Ceremonial Dress / Black Tie & Formal Saree',
        attireLabel: 'Mess Kit / Service Uniform / Formal Gala',
        description:
          'Service Personnel: No. 1A Ceremonial Blue or Mess Dress with miniature medals. Civilians: Lounge Suit, Evening Gown, or Kandyan/Ohoriya.',
        palette: [
          { name: 'Command Navy', hex: '#0B1D3A' },
          { name: 'Marshal Gold', hex: '#D4AF37' },
          { name: 'Sterling Wings', hex: '#D7E2F0' },
          { name: 'Ceremonial Ivory', hex: '#F4F7FC' },
        ],
        note: 'Miniature medals & decorations may be worn for the evening Officers’ Mess banquet.',
      },
      footer: {
        ...structuredClone(WEDDING_PRESET.footer),
        monogram: 'D & A',
        closingLine: 'Clear skies and eternal devotion — We look forward to celebrating with you.',
        hashtag: '#DilshanAndAnuki',
      },
    }),
  },
};
