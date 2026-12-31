# horizon

A calm health tracker where what you do each day builds eight skills, and the skills climb a mountain. There is a new map every month and a new story event every week, for a whole year, from Patagonia to the hills of Minas. Sibling to nook.

| Today | Nutrition | Train | Body |
| --- | --- | --- | --- |
| ![Today: sleep, water, caffeine and steps](docs/screenshots/today.png) | ![Nutrition: what is left to eat and each macro](docs/screenshots/nutrition.png) | ![Train: a lower body session](docs/screenshots/train.png) | ![Body: weight and its trend](docs/screenshots/body.png) |

| Story | Monthly map | Today, dark | Map, dark |
| --- | --- | --- | --- |
| ![Summit: the first event of the story](docs/screenshots/story.png) | ![Summit: the five goals of Patagonia](docs/screenshots/map.png) | ![Today in dark mode](docs/screenshots/today-dark.png) | ![The map in dark mode](docs/screenshots/map-dark.png) |

The people and numbers in the pictures are sample data.

## What is in it

- **Today**: sleep, water, caffeine, steps, meds, skincare, meditation and a short check-in.
- **Nutrition**: food search, barcode, photos and text with AI, macros and added sugar.
- **Train**: strength in pairs with a rest timer, stability one move at a time, cardio by zone and a plan up to 18 km.
- **Body**: weight, body reports, trends and patterns.
- **Summit**: twelve monthly maps with five goals each, and 52 story events decided by two dice: how you are today, and the skill you built with your habits.

## The Android apps

`helper/` has two, for Google Play. The **phone** app opens horizon and fills in sleep, steps and the weight of the scale from Health Connect. The **watch** app logs water, caffeine, sets and meds, and guides the cardio. How to build and publish them: [docs/google-play](./docs/google-play/README.md).

## Run it

```bash
npm install
```

```bash
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Rules, save file, translations and layer checks |
| `npm run test:e2e` | Every screen, popup and flow in a real browser, in Portuguese and English, light and dark |
| `npm run check` | Everything: types, rules with coverage, browser |
| `npm run build` | The real app, in `dist/`. Starts empty, installs as a PWA |
| `npm run build:demo` | Sample days and a "Skip to tomorrow" button, in `dist-demo/` |

Without the settings below, the app has no login and data stays in the browser of each device: use Export in Settings for backups.

## Put it online, with a login

Vercel serves the app and the small server in `api/`. Supabase does the login and keeps the days. Only the address in `ADMIN_EMAIL` gets in. Everyone else can use the whole app without an account, and their days stay on their own device. What only the owner should see, such as other names in the story, goes in `OWNER_JSON` (its shape is in `src/domain/mine.ts`), and nothing is missing without it.

1. **Supabase**: connect this repository in Settings, Integrations, GitHub (working directory `.`, production branch `main`, automatic branching off). It runs `supabase/migrations` at the next push. Or paste that file in the SQL Editor.
2. **Google**: in Google Cloud, Google Auth Platform, Clients, create a Web application. Its redirect address is the callback URL shown in Supabase, Authentication, Sign In / Providers, Google. Put the client ID and secret there.
3. **Vercel**: import the repository. `vercel.json` already says how to build it. Fill in the names from [.env.example](./.env.example) and deploy.
4. **Supabase**, Authentication, URL Configuration: the address Vercel gave, as Site URL and as a Redirect URL. Keep "Confirm email" on.

The login is only built in when `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` were there during the build, so redeploy after changing them.

The app speaks Portuguese and English. It follows the device until one is picked in Settings.

How it is put together, and why, is in [HANDOFF.md](./HANDOFF.md).
