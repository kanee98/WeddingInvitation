# Bespoke Digital Stationery Suite — Wedding & Birthday Invitation Platform

A luxury, production-ready online invitation platform built with **Vite + React + TypeScript + Tailwind CSS + Framer Motion**. Crafted to feel like **fine cotton-rag digital stationery** (3D wax-seal envelope opening, cathedral-arch photo mats, double-hairline letterpress cards, scroll-drawn golden timelines, and whisper-quiet floating navigation) rather than a conventional website.

Built for designers and agencies delivering custom **Sri Lankan Udarata Royal Wedding**, **Western Wedding**, and **Milestone Birthday** invitations to real clients—with a **100% Hidden Customization Studio URL** and **Direct-to-WhatsApp RSVP**.

---

## Guest URLs vs. Hidden Designer Studio URL

| Purpose | URL Format | Who Sees It |
| :--- | :--- | :--- |
| **Pure Guest Invitation** | `https://yourdomain.com/` | Guests — loads live Supabase config with zero builder buttons |
| **Multi-Client Event Slug** | `https://yourdomain.com/?event=couple-slug` | Separate client invitations hosted on one Vercel + Supabase project |
| **Personalized Family/Guest Link** | `https://yourdomain.com/?guest=Priya%20%26%20Aarav` | Specific guest — addresses the 3D envelope & hero directly to them |
| **Client Login Portal** | `https://yourdomain.com/#/client` *(or `/#/client?event=slug`)* | **Your Client (Couple/Host)** — PIN login to track live RSVPs, open analytics, export CSV & generate single/batch WhatsApp guest links |
| **Super Admin Studio** | `https://yourdomain.com/#/admin` *(or `/#/studio`)* | **Only You** — unlocks all 19 Cultural & Editorial Design Suites, client PIN setup, directory management & instant Supabase sync |

---

## Direct-to-WhatsApp RSVP Setup (10 Seconds)

Every RSVP confirmation (Guest/Family Name, Attendance, Seats Reserved, Menu Choice, Dietary Notes, Song Request, Personal Wishes) is formatted neatly and opens directly in **WhatsApp** ready to send in one tap:

1. Open your Hidden Studio (`/#/studio`) → click the **RSVP** tab.
2. Enter your client's **Primary WhatsApp Number** (e.g., `+94 77 123 4567` or `077 123 4567`) and side label (e.g., *Bride’s Family*).
3. *(Optional)* Add a **2nd WhatsApp Number** (e.g., *Groom’s Family*) so guests can choose which family side receives their RSVP.
4. Click **Test WhatsApp RSVP Message** to verify the formatted message opens cleanly in WhatsApp.

*(You can also test any WhatsApp number instantly in preview mode using `?wa=9477XXXXXXX`.)*

---

## Workflow for Client Projects

1. **Run Locally:**
   ```bash
   npm install
   npm run dev
   ```
2. **Open Hidden Studio:** Visit `http://localhost:5173/#/studio`.
3. **Customize Everything:**
   - **Theme Tab:** Choose **Kandyan Royal**, **Western**, or **Birthday**, pick a luxury palette, and toggle sections.
   - **Names / Timeline / Venue / Photos Tabs:** Edit wording, Nakath times, story chapters, order of events, venue map, dress code swatches, FAQs, and upload or link client photography.
   - **RSVP Tab:** Set the client's WhatsApp number(s), reply deadline, max party size, and menu options.
4. **Live RSVP Dashboard & Open Tracking (`Live` Tab):**
   - Every guest RSVP automatically records into Supabase (`public.rsvps`) alongside opening WhatsApp, and anonymous page/envelope opens track into `public.invitation_opens`.
   - Open the **Live** tab in `#/studio`, enter your `STUDIO_PASSCODE`, and see confirmed seat headcount, meal counts, unique opens, envelope unseal rate, personalized `?guest=` link opens, and 1-click CSV export.

5. **Publish Live to All Devices (`Share` Tab — Supabase Instant Cloud):**
   - **Instant Save Live (Recommended):** Enter your `STUDIO_PASSCODE` and click **Save Live to All Devices**. Updates sync to Supabase immediately (<1 second) so Incognito tabs and every phone see the changes right away—including uploaded images and MP3 audio stored in Supabase Storage.
   - **Multi-Client Events:** Enter any custom Event URL Slug (e.g. `nimal-kaveesha`) before saving to host unlimited client invitations under `/?event=nimal-kaveesha`.
   - **Manual Alternative:** Click **Download `event.ts`**, replace `src/config/event.ts`, and push to GitHub.

---

## One-Time Supabase + Vercel Cloud Setup

1. **Create a free Supabase project** at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run** (creates the `public.invitations` table and `invitation-media` storage bucket).
3. In **Vercel Project → Settings → Environment Variables**, add these 3 secrets:
   - `SUPABASE_URL` — Project Settings → API → Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API → `service_role` secret key
   - `STUDIO_PASSCODE` — any private password you choose to protect live Studio saves
4. Push to GitHub / Redeploy on Vercel. Now open `https://your-vercel-url/#/studio`, customize, and click **Save Live to All Devices**.
