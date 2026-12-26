# Victory House of Worship International — Website

Frontend-only React + TypeScript + Vite + Tailwind CSS website for **Victory House of Worship International** (No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria · `+234 803 689 9774`).

## Install, Build & Deploy (Vercel)

```bash
npm install
npm run dev     # local dev server
npm run build   # runs tsc && vite build
npm run preview # preview production bundle
```

`vercel.json` is pre-configured with an SPA rewrite so every route (`/live`, `/services`, `/sermons`, etc.) resolves cleanly on reload. Deploy by importing this repository into Vercel with default Vite settings (`dist` output directory).

## How to Edit Content

All editable content lives inside `/src/data/`:
- `src/data/siteConfig.ts` — Church details, contact phone/WhatsApp/email, navigation, social links, subscribe/contact endpoints, `live` stream configuration, and `notifications` push configuration.
- `src/data/content.ts` — Service schedule (including optional `dayOfWeek`, `startTime24`, `durationMinutes`), leadership, beliefs, history milestones, sermons (`youtubeId` and `audioUrl`), events, ministries, and giving bank details.
- `src/data/images.ts` — Image mapping (currently wired to the 11 original church photos stored in `public/assets/aistudio/`).

Every unverified item is marked with `[PLACEHOLDER]` text and styled with a dotted gold underline so church editors can spot it quickly.

## How to Go Live (On-Site YouTube Live Embed)

Open `src/data/siteConfig.ts` and update the `live` object:

1. **Find your YouTube Channel ID** (starts with `UC...`):
   - Sign in to YouTube → click your profile picture → **Settings** → **Advanced settings** → copy **Channel ID**.
2. **Enable embedding in YouTube Studio**:
   - In YouTube Studio, open your live stream or upload defaults → **Show more** → make sure **Allow embedding** is checked.
3. **Paste the Channel ID** into `siteConfig.live.youtubeChannelId`:
   ```ts
   live: {
     youtubeChannelId: 'UCxxxxxxxxxxxxxxxxxxxxxx',
     manualOverrideVideoId: '',
     isLiveOverride: null,
     chatEnabled: false,
   }
   ```
   The `/live` theatre embeds `https://www.youtube-nocookie.com/embed/live_stream?channel={YOUTUBE_CHANNEL_ID}&autoplay=0&rel=0&modestbranding=1&playsinline=1` behind a click-to-play facade so visitors watch without leaving the site.
4. **Using `isLiveOverride` and `manualOverrideVideoId`**:
   - `isLiveOverride: null` → automatically derives live status from verified `serviceSchedule` times in `content.ts`.
   - `isLiveOverride: true` → forces the **Live Now** red pulsing dot in the navbar, Home banner, and `/live` theatre.
   - `isLiveOverride: false` → forces the offline **Next Service** state.
   - `manualOverrideVideoId: 'VIDEO_ID'` → pins a specific scheduled stream or replay video ID (and enables optional collapsible YouTube live chat when `chatEnabled: true`).

## How Reminders Work (Site-Sent Web Push)

A static frontend cannot wake a closed browser on its own. True background alerts use a free third-party web push provider (**OneSignal** is wired by default behind `/src/lib/pushAdapter.ts`, using ONLY the public App ID — never secret REST API keys).

1. **Create a free OneSignal account**:
   - Add a **Web Push** app → choose **Typical Site** → set your live domain URL and icon `/pwa-192x192.png`.
   - Copy your **App ID** (public).
2. **Paste the public App ID** in `src/data/siteConfig.ts`:
   ```ts
   notifications: {
     enabled: true,
     pushProvider: 'onesignal',
     pushAppId: 'YOUR-PUBLIC-ONESIGNAL-APP-ID',
     titleTemplate: '[SERVICE NAME] starts in {minutes} minutes',
     bodyTemplate: 'Join us in person or watch live on our website.',
     whatsappChannelUrl: 'https://whatsapp.com/channel/...',
     defaultOffsetMinutes: 60,
   }
   ```
3. **Enable OneSignal's service worker hook** in `public/sw.js` by uncommenting/adding at line 1:
   ```js
   importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js');
   ```
4. **Segments & tags saved automatically**:
   - `service_<id>=true` (e.g. `service_sunday-worship=true`)
   - `lead=15`, `lead=60`, or `lead=1440`
5. **Schedule recurring alerts in the OneSignal dashboard**:
   - Create a segment targeting `service_sunday-worship = true` AND `lead = 60`.
   - Set Launch URL to `https://your-domain/live`.
   - Send/schedule your recurring "Service starting soon" push message.
6. **What works with the site closed**:
   - Once OneSignal is connected, subscribed Android/desktop/installed iOS browsers receive site-branded alerts even when closed.
   - Until then, the site honestly displays **"Alerts are being set up"** and offers working alternatives: local in-site alert banners while open, immediate **"Send me a test alert"**, `.ics` + Google Calendar downloads (once real service times are filled in), WhatsApp reminders, and Email updates.
7. **iPhone (iOS 16.4+) requirement**:
   - Visitors on iPhone must tap **Share → Add to Home Screen** in Safari first and open the installed app to receive web push notifications.

## Connecting the Subscribe & Contact Forms

Paste your HTTPS POST endpoint URL (e.g., Formspree, Getform, or Buttondown) into `siteConfig.subscribeEndpoint` and `siteConfig.contactEndpoint`. While empty, forms honestly offer prefilled WhatsApp and email fallbacks rather than faking a send.
