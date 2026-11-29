import type { EventConfig, ThemeId } from '../types/event';
import { KANDYAN_WEDDING_PRESET, WEDDING_PRESET } from './presets';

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
    tagline: 'Sets sacred lotus mandala palette, Nelum ivory accents & Poruwa Nakath wording',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'lotus-mandala',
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
    }),
  },
  'golden-peony': {
    themeId: 'golden-peony',
    label: 'Golden Peony Silk Suite',
    tagline: 'Sets blush-gold peony floral tone & luxury conservatory reception',
    applyStarter: () => ({
      ...structuredClone(WEDDING_PRESET),
      themeId: 'golden-peony',
    }),
  },
  'beeralu-frame': {
    themeId: 'beeralu-frame',
    label: 'Beeralu Southern Lace Suite',
    tagline: 'Sets coastal Galle heritage Beeralu diamond-lace border & letterpress palette',
    applyStarter: () => ({
      ...structuredClone(KANDYAN_WEDDING_PRESET),
      themeId: 'beeralu-frame',
      hero: {
        ...structuredClone(KANDYAN_WEDDING_PRESET.hero),
        eyebrow: 'Heirloom Letterpress Invitation · Southern Heritage',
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
        eyebrow: 'Sri Pillaiyar Thunai · Subha Muhurtham',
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
    label: 'Terracotta Nikah & Sunset Suite',
    tagline: 'Sets warm terracotta palette suited for Nikah / Walima or intimate vineyard vows',
    applyStarter: () => ({
      ...structuredClone(WEDDING_PRESET),
      themeId: 'terracotta-ivory',
      hero: {
        ...structuredClone(WEDDING_PRESET.hero),
        eyebrow: 'Bismillahir Rahmanir Rahim · Together Forever',
        quote: '“And We created you in pairs — bound in mercy, peace, and grace.”',
        quoteAuthor: 'Sacred Blessing',
      },
      dressCode: {
        ...structuredClone(WEDDING_PRESET.dressCode),
        enabled: true,
        eyebrow: 'Attire Palette',
        title: 'Warm Clay, Cream & Gold',
        attireLabel: 'Modest Formal Evening',
        description:
          'Formal modest eveningwear or cocktail silk in warm terracotta, sand & ivory tones.',
        palette: [
          { name: 'Terracotta', hex: '#A84C2C' },
          { name: 'Warm Ivory', hex: '#F5EFE0' },
          { name: 'Espresso', hex: '#3D2B1F' },
          { name: 'Desert Rose', hex: '#C4714A' },
        ],
      },
    }),
  },
};
