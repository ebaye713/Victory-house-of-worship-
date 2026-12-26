# Victory House of Worship International — Single-Page Website

A cinematic, presentation-style single-page church website built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Lenis, and Lucide icons. Frontend only — no backend, database, login, or secret API keys.

## Verified Church Details
- **Name**: Victory House of Worship International
- **Address**: No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria
- **Phone / WhatsApp**: `+234 803 689 9774`

## Where to Edit Church Information
Every fact and placeholder lives inside `/src/data/`:
- `src/data/siteConfig.ts` — address, phone, YouTube Channel ID, live stream override, OneSignal public App ID, subscribe/contact form endpoints, social links, navigation.
- `src/data/content.ts` — hero slides, weekly service schedule (including optional `dayOfWeek`, `startTime24`, `durationMinutes`), leadership profiles, beliefs, sermons, events, ministries, giving bank placeholders, and exact KJV scriptures.
- `src/data/history.ts` — Our Story chapters (`01`, `02`, `03`), Vision & Mission statements, optional `foundingYear` (keeps odometer counter hidden while `null`), and Our Journey timeline milestones.
- `src/data/founder.ts` — Founder profile and `founderAndSeniorPastorAreSame` switch.
- `src/data/branches.ts` — Verified Main Church card plus editable branch placeholders.
- `src/data/images.ts` — Centralized image registry (currently pointing to the 11 original uploaded church photos in `public/assets/aistudio/`).

## How Alerts Work
1. Visitors tap the bell icon (`Notify Me`) in the navbar, hero strip, Live section, or beside any service to open **"Never miss a service"**.
2. They pick which services they care about, choose timing (**at service time**, **15 min before**, or **1 hour before**), and must tick the consent checkbox (`unticked by default`) before **Turn on alerts** becomes enabled.
3. Browser notification permission is **never** requested on page load — only after consent is checked and the button is tapped.
4. **Closed-browser push (OneSignal)**: Paste your **public** OneSignal App ID into `siteConfig.notifications.pushAppId`, set `pushProvider: 'onesignal'`, and add the documented `importScripts(...)` line at the top of `public/sw.js`. Preferences are saved as OneSignal tags (`service_<id>=true`, `lead=<0|15|60>`).
5. **Before OneSignal is configured**: The modal honestly displays **"Alerts are being set up"**. Local reminders fire while the site or installed PWA is open (with visit & tab-focus re-checks and deduplication) once real `dayOfWeek`, `startTime24`, and `durationMinutes` values are entered in `src/data/content.ts`. Visitors also have **Send me a test alert**, `.ics` calendar export with alarm, Google Calendar, and WhatsApp reminders.
6. **iPhone / iPad (iOS 16.4+)**: The modal instructs visitors to tap **Share -> Add to Home Screen** first so Safari enables web push alerts.
7. Tapping an alert opens **`/#live`** during an active service or **`/#services`** otherwise — never YouTube.

## Deployment
Build locally with `npm run build`. `vercel.json` is included for clean static hosting with service worker and caching headers.
