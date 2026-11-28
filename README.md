# Invitation Studio — Wedding & Birthday Invitation Template

A production-ready, editorial-grade invitation website template built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion**. Designed so a single clean codebase powers **Weddings**, **Milestone Birthdays**, **Anniversaries**, and **Evening Galas**.

## Highlights

- **Dual Built-in Presets**: Switch effortlessly between **Wedding** (*Elena & Julian*) and **Birthday** (*Maya's 30th Soirée*) modes—via config or one click in the header.
- **5 Luxury Color Palettes**: *Ivory & Champagne Gold*, *Tuscan Sage & Linen*, *Dusty Rose & Editorial Silk*, *Midnight Soirée & Gold*, and *Espresso & Amber Glow*.
- **Two Ways to Customize**:
  1. **Live In-Browser Customizer Studio** — Click **Customize** (or open `?edit=true`) to edit names, dates, venue, photos (URL or file upload), visible sections, and export a ready-to-drop `event.ts` file or shareable preview URL.
  2. **Single-File Config** — Edit `src/config/event.ts` directly for version-controlled updates.
- **Interactive Features**:
  - Tactile wax-seal **Envelope-Opening Intro Animation** (skippable & replayable).
  - **Personalized Guest Links** via query string: `?guest=Sarah%20%26%20Daniel` greets the guest on the envelope, hero badge, and pre-fills the RSVP form.
  - **Live Countdown Timer** + **Add-to-Calendar** (Google Calendar & `.ics` download for Apple/Outlook).
  - **Event Timeline / Schedule**, **Venue Showcase & Embedded Map** (with Google Maps & Apple Maps directions + parking/hotel notes).
  - **Editorial Photo Gallery** with keyboard-navigable fullscreen **Lightbox**.
  - **Dress Code with Color Swatches**, **Gift Registry / Wishlist**, and **FAQ Accordion**.
  - **Validated RSVP Form** with guest count, meal choices, dietary notes, song request, **Formspree / Webhook** support, local browser storage, and **CSV Export**.
  - **Optional Ambient Music Player** supporting any custom `.mp3` URL plus a built-in gentle Web Audio chamber-harp synthesizer fallback.

---

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL shown in your terminal.

---

## Customizing Your Event

### Option A: Visual Studio (Fastest)
1. Click **Customize** in the top navigation bar (or visit `http://localhost:5173/?edit=true`).
2. Switch between **Wedding** or **Birthday**, pick a color theme, update names, dates, venue, and upload or paste photos.
3. Go to the **Export** tab → click **Download `event.ts`**.
4. Replace `src/config/event.ts` with the downloaded file and place any local photos in `public/images/`.

### Option B: Edit `src/config/event.ts` Directly
Open `src/config/event.ts`. To use the Birthday template as your default:

```ts
import { BIRTHDAY_PRESET } from './presets';
import type { EventConfig } from '../types/event';

export const eventConfig: EventConfig = {
  ...BIRTHDAY_PRESET,
  hero: {
    ...BIRTHDAY_PRESET.hero,
    primaryName: 'Alex Rivera',
    eyebrow: 'Celebrating Forty Years',
    dateISO: '2027-11-20T19:00:00',
    displayDate: 'Saturday, November 20, 2027',
  },
};
```

### Connecting Live RSVPs (Formspree / Make / Zapier / Custom API)
Set `rsvp.webhookUrl` in `src/config/event.ts` (or in the Customizer → **Venue** tab):
1. Create a free form at [Formspree](https://formspree.io) (or any JSON webhook).
2. Paste your endpoint URL (e.g. `https://formspree.io/f/xyzabcde`) into `rsvp.webhookUrl`.
3. Every RSVP submission will POST structured JSON (`fullName`, `email`, `attending`, `guestCount`, `mealPreference`, `dietaryNotes`, `songRequest`, `message`).

### Personalized Guest Invite Links
Append `?guest=Guest+Name` to your deployed URL to personalize the envelope and hero greeting:
- `https://yourdomain.com/?guest=Sarah%20%26%20Daniel`
- Combine with preset preview: `https://yourdomain.com/?preset=birthday&guest=Jordan`
- Skip envelope intro: `https://yourdomain.com/?skipIntro=true`

---

## Building & Deploying

```bash
npm run build
```

This generates a static bundle in `dist/` with relative asset paths (`base: './'`) ready to deploy anywhere:
- **Vercel / Netlify / Cloudflare Pages**: Connect your repo; build command `npm run build`, output directory `dist`.
- **GitHub Pages**: Publish the `dist/` folder directly.
