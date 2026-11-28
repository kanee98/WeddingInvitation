# Bespoke Digital Stationery Suite — Wedding & Birthday Invitation Platform

A luxury, production-ready online invitation platform built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion**. Crafted to feel like **fine cotton-rag digital stationery** (3D wax-seal envelope opening, cathedral-arch photo mats, double-hairline letterpress cards, scroll-drawn golden timelines, and whisper-quiet floating navigation) rather than a conventional website.

Built for designers and agencies delivering custom **Wedding** and **Milestone Birthday** invitations to real clients—with a **100% Hidden Customization Studio URL** and **Real-Time Google Sheets RSVP Sync**.

---

## Guest URLs vs. Hidden Designer Studio URL

| Purpose | URL Format | Who Sees It |
| :--- | :--- | :--- |
| **Pure Guest Invitation** | `https://yourdomain.com/` | Guests — zero builder buttons, zero website clutter |
| **Personalized Family/Guest Link** | `https://yourdomain.com/?guest=Priya%20%26%20Aarav` | Specific guest — addresses the 3D envelope & hero directly to them |
| **Hidden Designer Studio** | `https://yourdomain.com/#/studio` *(or `/?studio=true`)* | **Only You** — unlocks Wedding/Birthday presets, full editors, Google Sheets setup & export |

---

## Connecting RSVPs to a Client-Shareable Google Sheet (60 Seconds)

Every RSVP confirmation (Name, Attendance, Party Size, Phone/WhatsApp, Email, Menu Choice, Dietary Notes, Song Request, Personal Wish) writes directly into a Google Sheet owned by you—complete with an automatic **Summary Dashboard** tab so you can share the sheet link directly with your client!

1. Create a blank [Google Sheet](https://sheets.new) for your client (e.g., *"Elena & Julian — Wedding RSVPs"*).
2. In the Google Sheet, click **Extensions → Apps Script**.
3. Copy the script from **[scripts/google-sheets-rsvp.gs](./scripts/google-sheets-rsvp.gs)** (or click **Copy Google Apps Script** inside `#/studio` → **Sheets** tab), replace any default code, and click **Save**.
4. Click **Deploy → New deployment**:
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Click **Deploy**, authorize once, and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
6. Open your Hidden Studio (`/#/studio` → **Sheets** tab):
   - Paste the **Web app URL** into **1. Google Apps Script Web App URL**.
   - Click **Share** in your Google Sheet (*Anyone with the link → Viewer*), copy the Google Sheet link, and paste it into **2. Client Google Sheet Link** so you can open or copy it for your client anytime.
   - Click **Send Test RSVP Row to Google Sheet** — verify the sample row & Summary Dashboard appear instantly!

---

## Workflow for Client Projects

1. **Run Locally:**
   ```bash
   npm install
   npm run dev
   ```
2. **Open Hidden Studio:** Visit `http://localhost:5173/#/studio`.
3. **Customize Everything:**
   - **Theme Tab:** Choose **Wedding Suite** or **Birthday Soirée**, pick one of 5 luxury palettes (*Ivory & Champagne Gold*, *Tuscan Sage & Linen*, *Dusty Rose & Editorial Silk*, *Midnight Soirée & Gold*, *Espresso & Amber Glow*), and toggle sections.
   - **Names / Timeline / Venue / Photos Tabs:** Edit wording, dates, story chapters, order of events, venue map, dress code color swatches, FAQs, and upload or link client photography.
   - **Sheets Tab:** Attach the client's Google Sheet Web App URL & shareable Sheet link.
4. **Publish for Your Client (**`Share` **Tab):**
   - Click **Download `event.ts`** and replace `src/config/event.ts`.
   - Run `npm run build` and deploy `dist/` to **Vercel**, **Netlify**, **Cloudflare Pages**, or a custom client domain (`elenaandjulian.com`).
   - Send your client:
     1. Their clean live invitation URL (`https://elenaandjulian.com/`)
     2. Their live **Google Sheet View Link** so they can watch RSVPs & headcount roll in live!
