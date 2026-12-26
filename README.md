# End to End Solutions

Marketing site for **End to End Solutions**, the software practice of Paulo
Ismalej, senior full-stack engineer and architect. Live at
[endtoendsolutions.dev](https://endtoendsolutions.dev), in English at `/` and in
Spanish at `/es/`.

## Stack

| Concern   | Choice                                     |
| :-------- | :----------------------------------------- |
| Framework | Astro 7 (static output)                    |
| Styling   | Tailwind CSS 4 (via `@tailwindcss/vite`)   |
| Islands   | React 19 (only the contact form)           |
| Language  | TypeScript 6 (`astro/tsconfigs/strict`)    |
| Forms     | Web3Forms                                  |
| Analytics | Google Analytics 4, gated behind consent   |
| Serving   | nginx (multi-stage Docker build)           |

There is no database and no server-side code.

## Pages

Each page exists in both languages; the 404 page is shared.

| Path               | Content                               |
| :----------------- | :------------------------------------ |
| `/`                | Home                                  |
| `/about/`          | Background and career timeline        |
| `/work/`           | List of cases                         |
| `/work/neura/`     | The Neura case                        |
| `/neura/`          | Neura product page with early access  |
| `/privacy-policy/` | Privacy policy                        |

## Project structure

```text
.
├── docs/                   # specification, progress log, copy, redesign plan
├── nginx/nginx.app.conf    # serves the static build inside the image
├── public/                 # favicons, logo, robots.txt, social images
├── scripts/regression.mjs  # browser checks
├── src/
│   ├── assets/             # Neura screenshots
│   ├── components/         # .astro components and ContactForm.tsx
│   ├── layouts/            # BaseLayout: document shell, SEO, theme
│   ├── lib/                # analytics, buttons, motion, legal copy, JSON-LD
│   ├── pages/              # English pages; Spanish ones in pages/es/
│   └── styles/global.css   # design tokens and fonts
├── Dockerfile
├── docker-compose.prod.yml
└── astro.config.mjs
```

## Local development

Requires Node `>=22.22.1` and pnpm.

```sh
pnpm install
cp .env.example .env
pnpm dev
```

The site opens at `http://localhost:4321`. `pnpm dev` returns immediately because
the server runs in the background; manage it with `npx astro dev status`, `logs`
or `stop`.

Both variables in `.env` are optional and are read at **build** time, so changing
them requires a new build:

| Variable                      | Without it                                        |
| :---------------------------- | :------------------------------------------------ |
| `PUBLIC_WEB3FORMS_ACCESS_KEY` | An email link replaces the contact form           |
| `PUBLIC_GA_MEASUREMENT_ID`    | Analytics stays off, even with consent            |

## Checks

```sh
pnpm check
pnpm build
pnpm regression
```

`pnpm regression` drives a headless Chrome over the built site. Set `CHROME_BIN`
if Chrome is not on the `PATH`. Pass group names to run only those, for example
`pnpm regression layout process`. The form and consent checks need both variables
set during the build; dummy values are enough.

## Analytics and consent

Nothing is requested from Google before the visitor accepts.
`GoogleAnalytics.astro` only defines the loader, and `CookieBanner.astro` calls it
after consent. The choice is stored in `localStorage` as `e2e_analytics_consent`.

## Docker and deployment

To try the production image locally:

```sh
docker build -t e2e-site .
docker run --rm -p 8080:80 e2e-site
```

In production, `docker-compose.prod.yml` runs a single `web` container that
publishes no host ports. The separate `edge-proxy` repository handles TLS,
certificates and domain routing, and reaches the container as `e2e-web` over the
external `edge-net` network, which must already exist on the host.

```sh
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

Compose passes the two `PUBLIC_*` variables as build arguments. `site` in
`astro.config.mjs` sets the canonical and social image URLs.

## Documentation

- `docs/especificacion.md`: architecture, design rules and decisions.
- `docs/avance.md`: current state, pending work and history.
- `docs/copy.md`: source of truth for the text of every page.
