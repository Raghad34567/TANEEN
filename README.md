# Taneen | طنين

React web application for apiary and hive management (CPIT-405). The Arabic interface supports account management, apiary and hive records, sample alerts, inspection logs, weather information, and a contact form.

## Requirements

- Node.js 24.12 or newer (matches the installed Firebase dependency requirements)
- npm and internet access
- A Firebase project with Email/Password enabled (the supplied web configuration points to the existing Taneen project)
- EmailJS service, template and public key for sending contact messages

## Installation

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution is blocked.

The original custom fonts are optional. Copy your existing font files from the original project's `src/assets/fonts` into `public/fonts` to restore the exact typography. Without them the site uses fallback fonts. Verify the font licenses before public distribution.

## Contact form setup

Copy `.env.example` to `.env.local` and replace the three placeholders with the EmailJS service ID, template ID and public key from your own EmailJS dashboard. Do not put a private key or mail password in this frontend. Configure a fixed recipient in the EmailJS template. The template variables are `from_name`, `from_email`, `reply_to`, `subject`, and `message`. Enable domain restrictions or other abuse protection where available. Restart Vite after editing environment variables. On a deployment host, set the same three `VITE_EMAILJS_*` variables before building.

If these values are missing, the contact form remains visible and displays a service-unavailable message rather than pretending to send email.

## Usage

1. Create an account or sign in with email and password.
2. Open the dashboard to review apiaries, hives, alerts and inspections.
3. Add, edit or delete an apiary; optionally enter coordinates as latitude, longitude.
4. Open an apiary to manage hives and view current weather from Open-Meteo.
5. Review an alert and record an inspection. Select the follow-up status when saving the inspection.
6. Click your name in the top bar to update your profile or change your password.
7. Sign out when finished.

## Scope and data

- Firebase Authentication handles credentials, profile updates and sessions.
- Each new account starts with sample apiaries, hives, alerts and inspections for demonstration. No hive hardware, live acoustic AI, or SMS notifications are connected in this course version.
- Workspace data is saved in localStorage with a key based on the Firebase UID. It stays in that browser and origin and does not synchronize across devices. This is local organization, not secure database authorization; do not store sensitive data here.
- Weather information is fetched from [Open-Meteo](https://open-meteo.com/) when coordinates are available. Network or coordinate errors are shown without fake fallback weather.
- The contact form uses EmailJS and needs separate configuration.
- If saved workspace data is invalid, the app reports an error instead of silently overwriting it. Back up the relevant `taneen-v2-data-<UID>` value before clearing it to restore sample records.

## Checks and deployment

```sh
npm run test
npm run lint
npm run build
npm run preview
```

Deploy the `dist` output to Netlify or Vercel with `npm run build`. SPA routing rules are included for both hosts. Use HTTPS. Check Firebase settings for the deployed domain if required by enabled authentication features. Configure EmailJS allowed domains and environment variables. Test direct protected URLs, authentication, profile updates, saving and deleting records, weather errors, contact delivery and mobile layout before submission.

## Project structure

- `src/app`: React Router routes
- `src/components`: reusable UI, layouts and dialog keyboard handling
- `src/context`: authentication and workspace state
- `src/data`: sample records and data helpers
- `src/features`: landing, authentication and workspace pages
- `src/services`: Firebase, weather and contact services
- `src/styles`: shared styles and theme
- `tests`: unit tests for data helpers, weather and contact validation

## Course deliverables

Submit the source repository with this README, a deployed live demo, a 5–10 minute demonstration video and the in-class presentation. Add the repository and demo links once published. Add team member names and roles before submitting.
