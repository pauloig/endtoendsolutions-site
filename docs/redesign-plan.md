# endtoendsolutions.dev redesign: plan

Dec 25, 2026 · Paulo Ismalej

## Resumen actual

The October fixes are done and live; the next step is Phase 0 (push the onboarding commit and add `docs/copy.md`), then Phases 1 to 7. As of Dec 25:

- **Status:** the three OpenCode prompts (bugs, Spanish copy in tú, Spanish privacy policy) are merged and deployed. Still open: GA4 ID, sitemap and Search Console, Work page, language hint, Meta Pixel, logo SVG, legal review.
- **Order:** new copy and SEO go live first on today’s design (Phase 1), then LinkedIn, the new design foundation, `/neura`, the Home redesign, Work and launch checks.
- **Neura:** a Home section plus `/neura` and `/es/neura` in this same repo (no edge-proxy change), presented as MVP ready. When you buy a Neura domain, the sales page moves there and `/neura` becomes the builder’s case study.
- **Look:** palette “Jade y obsidiana” in both themes, IBM Plex Sans replacing Inter; one signature moment, the jade line that draws your five stages as tabs; a short Neura chat-to-order demo. Motion follows Emil Kowalski’s rules and needs no library.
- **Copy:** all rewritten in EN and ES, each native, headline “Software that reaches production, and stays there.” / “Software que llega a producción y se queda funcionando.”, open availability, a recruiter link and one label for every contact button.
- **Reviewed:** four independent reviews (UX, copy, motion, accessibility and SEO) on Dec 25; their fixes are folded into the copy, specs and prompts. Nothing waits on you.

## Status: repo vs the handoff plan

The three OpenCode prompts from the handoff are done and live: all three commits are on `main` (Oct 16) and the public site shows the Spanish copy, the tú register and the Spanish privacy policy. Checked against the GitHub repo `pauloig/endtoendsolutions-site` (last commit `14f43e7`) and the live pages on Dec 25.

| Item from the handoff | Status | Evidence |
| --- | --- | --- |
| Prompt 1: CTA colours, About band width, ES→EN switcher | Done | Commit `9f45591`; `src/lib/buttons.ts` and `pnpm regression` exist |
| Prompt 2: Spanish copy in tú + localized UI strings | Done, live | Commit `adcd146`; /es/ shows “Hablemos de tu proyecto”, “Rechazar / Aceptar”, “Remoto · en todo el mundo” |
| Prompt 3: Spanish privacy policy | Done, live | Commit `14f43e7`; /es/privacy-policy is in Spanish |
| Spanish headline “Criterio senior, manos a la obra.” | Live, your final OK never recorded | `Hero.astro` |
| “Honest about tools” point on About | Kept in EN and ES | `about.astro`, `es/about.astro` |
| “Más allá del trabajo” (ES) | Unified on the tú version (“Disfruto aprender…”) | `es/about.astro` |
| Deploy of the three prompts | Done | Live pages match the commits |
| Contact form test in EN and ES | Unverified | Not testable from here without sending a real message |
| GA4 property and `PUBLIC_GA_MEASUREMENT_ID` | Not started | No ID in the live HTML |
| Sitemap + Search Console | Not started | No `sitemap.xml`; `robots.txt` still has a placeholder |
| JSON-LD, CSP | Not started | None in `src/` |
| Non-forced language suggestion banner | Not started | — |
| Work page and first generalized case study | Not started | No `src/pages/work*`; Work link hidden |
| Meta Pixel, Facebook ads | Not started | — |
| Logo SVG master, brand guide | Not started | Only PNGs in `public/brand/` |
| Legal review of the privacy policy | Not started | Placeholder comment in `PrivacyPolicyContent.astro` |
| Claude Code onboarding (CLAUDE.md + `docs/`, commit `ac7f646`) | Local only | `main` on GitHub ends at `14f43e7`, has no `docs/` folder; push it before Phase 1 |

Two small cleanups surfaced: `AGENTS.md` still opens with “Currently a scaffold: most copy is marked PLACEHOLDER”, which is no longer true, and several `[PLACEHOLDER]` comments remain in `Hero`, `Header`, `Footer`, `ContactBand` and `robots.txt` although the copy is final. Phase 0 clears both.

## Neura on the site

Neura gets two places on endtoendsolutions.dev now: a section on the Home page that proves you build your own products, and a `/neura` microsite that sells Neura to sellers. Both live in this same Astro repo, so edge-proxy needs no change for them.

**Who each place is for**

| Place | Reader | Job | Primary language |
| --- | --- | --- | --- |
| Home section “My own product” | Recruiters, B2B clients | Proof: you design, build and run a real product end to end | EN and ES equally |
| `/es/neura` and `/neura` | Small sellers who sell through Facebook and Instagram | Explain Neura and collect early-access requests | Spanish first (the market is Guatemala); English for regional and US interest |
| App (`neura.endtoendsolutions.dev`, planned) | Pilot users | The dashboard itself | Spanish |

**What the site may say about Neura** (from the public `neura-showcase` README; nothing else)

- Answers Messenger questions about products, prices, variants, shipping, payments and hours; prices and totals come only from the database.
- Builds the order, quotes shipping by department and municipality, confirms only after the customer accepts.
- Recognizes a product from a photo; knows which product the customer saw in an ad.
- Hands the chat to a person and stays quiet while they reply.
- Kanban board, orders through delivery, payment collection and courier deposits, Telegram alerts.
- Catalog, tone, hours and stages are configured per page from the web, with no code changes.
- Status: MVP ready (your call, Dec 25). The MVP adds to the showcase list: variants, bundles and offers; amount checks before confirming; a daily AI spending limit per page; an order queue with packing sheet, label, failed deliveries and returns; Meta ads import; a daily summary on Telegram. Instagram and WhatsApp stay as “next”. No pilot store name, no usage numbers, no price.

**Recommendation for when you buy a Neura domain:** keep both, with different jobs. The new domain becomes the product’s home (the sales page moves there, in Spanish first). `endtoendsolutions.dev/neura` turns into the builder’s case study: the problem, the architecture (webhook → orchestrator → tools → outbox), the decisions and what you learned, with a clear “Visit Neura” link. Don’t keep two copies of the same sales page: the old sales URLs (`/neura/early-access` if any) redirect 301 to the new domain, and the case study gets its own title, H1 and words so search engines don’t see duplicates. Each old URL gets its own 301, those URLs leave this site’s sitemap, and there is no hreflang between the case study and the new sales page.

**Routing and deploy notes**

1. Now: `/neura` and `/es/neura` are static pages built by Astro and served by the existing `e2e-web` container. No new DNS record, certificate or edge-proxy file.
2. App later: `neura.endtoendsolutions.dev` gets its own DNS A record, its own server block in edge-proxy (proxying to the Neura app alias on `edge-net`, with WebSocket headers for live updates), and a Let’s Encrypt certificate issued by webroot, as for the other subdomains.
3. Neura domain later: one more server block for the new domain and `www`, a certificate, and `return 301` rules for any old marketing paths. The `/neura` case study stays on `e2e-web`.
4. If the microsite ever needs its own release cycle, move it to its own static container and add `location /neura/ { proxy_pass http://neura-site; }` to the endtoendsolutions.dev server block. Not needed now.

One caution: the site has no backend, so the Neura early-access form reuses Web3Forms with a hidden `subject` field (“Neura early access”). Every test counts toward the free monthly cap.

## Redesign: visual direction and motion

The redesign gets a new palette rooted in Guatemala, jade and obsidian, and spends its boldness on one thing: the end-to-end line. The logo’s interlocking loop becomes a single stroke that draws your five stages in the hero, and each stage opens to show what the client gets. Everything else stays quiet. The “motion design” you described is UI motion (or motion design for interfaces); for a site like this it means a few purposeful animations, not a moving page.

**Skills used.** Front-end design guidance (applied below) and Emil Kowalski’s public skill set (`emilkowalski/skills`, 19 skills, main one `emil-design-eng`). It is not installed in Claude here, so its rules are applied by hand from [his repo](https://github.com/emilkowalski/skills) and [this summary of the rules](https://www.webreactiva.com/blog/skills-emil-kowalski). Install it in your Claude Code with `npx skills@latest add emilkowalski/skills` and use `find-animation-opportunities`, `choreograph`, `animate` and `review-animations` during Phases 3 to 5.

### Visual direction

**Palette: “Jade y obsidiana”.** Both are Guatemalan materials with Maya roots, so the site gets colours from your world instead of a template’s. Jade carries the signal (links, the drawn line, focus), obsidian is the dark theme and the ink, and the logo’s violet stays as the one action colour. Every text pair passes WCAG AA; contrast measured on Dec 25.

| Role | Light (“Cal”) | Dark (“Obsidiana”) | Contrast |
| --- | --- | --- | --- |
| Page | `#EEF1EC` limestone | `#13111D` obsidian | — |
| Surface (cards, form) | `#FFFFFF` | `#1D1A2B` | — |
| Ink (text) | `#1B1830` | `#ECEAF4` | 15.1 / 15.7 |
| Muted text, placeholders | `#4F5564` | `#A9A6BA` | 6.5 / 7.9 |
| Line (decorative hairlines only) | `#D5DBD3` | `#2F2B42` | — |
| Field (input and control borders) | `#767D74` | `#807B98` | 3.7 / 4.6 (3:1 needed) |
| Jade (links, accents, focus ring) | `#0A7558` | `#3FD4A4` | 5.0 / 9.9 |
| Accent ink (hover, pressed) | `#075C45` | `#7BE6C4` | 7.0 / 12.4 |
| Accent soft (selection, tab fill) | `#DCEFE7` | `#1F3A33` | ink on it 14.4 / 10.3 |
| Danger (form errors) | `#B42318` | `#F87171` | 6.6 / 6.2 on surface |
| Violet (primary button, white text) | `#7B2FF0` | `#7B2FF0` | 6.0 |
| Violet light (heading accents, dark only) | — | `#B693FF` | 7.7 |

- The end-to-end line is solid jade, with violet only on stage 5, so it doesn’t sit next to the logo’s cyan-to-violet gradient as a near-match. Once the logo has an SVG master with its cyan stop moved to jade `#3FD4A4`, the line can become a jade-to-violet gradient.
- Contact band: `#1B1830` to `#7B2FF0` in light, `#2A2350` to `#7B2FF0` in dark (so its edge shows against the obsidian page). White text passes across the whole band (6.0 or more); the focus ring inside the band is white.
- Body font IBM Plex Sans gets a metric-matched fallback (size-adjust and ascent-override), so text doesn’t jump when the font loads.
- Alternative I considered and set aside: “Blueprint” (light `#F1F5F9` with ink `#0F2133` and blue `#1F5FA8`; dark `#0C1B2C` with cyan `#5CC8F0`). It fits architecture but reads like many engineering portfolios.

**Type change for the same reason:** keep Sora for headings (its geometry matches the logo) and replace Inter, the most common web font there is, with IBM Plex Sans for body text. Plex was drawn for engineering and enterprise work and covers Spanish fully.

- **Type:** Sora (display, 600–700) and IBM Plex Sans (text, 400–600). Scale on a 1.25 ratio from 16 px: 16 / 20 / 25 / 31 / 39 / 49 / 61. Hero h1 up to about 3.8 rem on desktop; the new headline is longer, so it may take three lines at 320 px as long as the CTA stays above the fold.
- **Remove the generic tells:** the ALL-CAPS eyebrows (“SENIOR TECHNICAL PARTNER”, “FROM REQUIREMENT TO DEPLOYED”) become sentence case or go; the “→” on the CTA goes (the button label already says what happens); no numbered markers except on the five stages, which really are a sequence.
- **Layout:** left-aligned text column, generous white space, hairline rows (already your pattern), one raised surface per section at most.

```
Home, desktop
+---------------------------------------------------------------+
| logo  End to End Solutions   About  Neura  EN|ES  [Start a conversation] |
+---------------------------------------------------------------+
| Software that reaches          (1) Requirements  <- tab, open |
| production, and stays there.    |  (2) Architecture           |
| sub-line + track record line    |  (3) Build      jade line   |
| [Start a conversation]          |  (4) Deploy     draws once  |
| Hiring? See my experience      (5) Support      when seen   |
|                                [panel: what you get here]     |
+---------------------------------------------------------------+
| Ways to work with me (3 rows + extra hands, quieter)          |
+---------------------------------------------------------------+
| Twenty years in systems that couldn't fail (4 work rows)      |
+---------------------------------------------------------------+
| Neura, my own product   [chat -> order -> board demo]         |
+---------------------------------------------------------------+
| How I work (4 short principles)                               |
+---------------------------------------------------------------+
| gradient band: contact form (Project / Role / Neura)          |
+---------------------------------------------------------------+
```

### Motion system

Tokens, added to `global.css`:

| Token | Value | For |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Everything that enters or responds |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things that travel across the screen (the order card) |
| `--ease-draw` | `cubic-bezier(0.37, 0, 0.63, 1)` | The hero line, so labels follow the pen evenly |
| `--dur-press` | 140 ms | Button press feedback |
| `--dur-ui` | 200 ms | Tabs, switches, hovers, page crossfade |
| `--dur-enter` | 260 ms | Chat messages, one-time entrances |
| `--dur-draw` | 900 ms | The hero line, once per session |
| `--rise-sm` / `--rise-md` | 6 px / 8 px, both 0 under reduced motion | Vertical offset for entrances |

The tokens sit in `@theme static` (Tailwind 4 drops unused variables otherwise) and are mirrored in `src/lib/motion.ts`, because the Web Animations API can’t read CSS variables.

What animates, and why:

| Element | Motion | Why |
| --- | --- | --- |
| Hero line | Draws once per session when half visible (`--dur-draw`, `--ease-draw`); labels appear at 0 / 300 / 450 / 600 / 900 ms, each in 200 ms; any click or key on a stage finishes the draw at once | The one memorable moment; it shows “end to end” instead of saying it |
| Stage tabs | Panels stacked in one grid cell (so the height never jumps) and crossfaded over `--dur-ui`; keyboard changes are instant | Shows what changed after a click |
| Neura demo | Plays when 40% visible: customer message, 250 ms, typing dots 500 ms, Neura reply, 700 ms pause; three exchanges in about 5.9 s, then the order card moves to the board (400 ms; on phones it fades and scales from 0.95). Pause and Replay button; pauses off-screen | Shows the product working |
| Buttons | `:active` scale 0.97, `--dur-press` | Physical feedback |
| Page and language changes | CSS-only cross-document View Transitions, 200 ms crossfade, header stays put; not Astro’s ClientRouter | Continuity between EN and ES and Home and Neura |
| Header | A 1 px line fades in after 8 px of scroll (scroll-driven CSS inside `@supports`), replacing today’s permanent border | Separates header from content |

Rules (from Emil Kowalski’s skill set):

- Never `ease-in` in UI; never animate from `scale(0)` (start at 0.95 with opacity 0); UI motion stays under 300 ms.
- Animate only `transform` and `opacity`; no `blur()`; `will-change` only after a measured jank.
- No fade-in on every section, no hover animation on every row, no stagger in lists.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`.
- Keyboard-driven changes (arrow keys on the stages, the theme toggle) apply instantly.
- Use CSS transitions for anything that can be interrupted; keyframes only for the one-time draw.
- `prefers-reduced-motion: reduce` keeps opacity fades, removes movement and the draw (the line shows complete), and the Neura demo shows its final state.

Two corrections from the review: today’s blanket reduced-motion rule in `global.css` goes, because it also kills the fades and doesn’t stop scripted animations (each script checks the media query itself); and `transition-all` is banned. All chat messages and panels sit in the page at their final size, so nothing shifts while they animate.

**Library choice: no library.** CSS transitions, the browser’s Web Animations API and `IntersectionObserver` cover all of the above, which keeps your rule that only the contact form ships framework JS. Budget: under 6 KB of extra JS on Home, LCP under 1.5 s, CLS 0. If the Neura demo choreography grows, add Motion’s vanilla `animate` (the `motion` package, no React) on that page only.

## Site flow and sections

The site keeps one narrative for recruiters and clients, and each Home section answers the next question a visitor has, in order: who is this, what can he do for me, has he done it before, how would we work, how do I start.

**Roles and the criteria each one applied**

| Role | Criteria |
| --- | --- |
| UX and content strategist | One question per section, in the order a visitor asks them; CTA above the fold at 320×568; 8 Home sections at most; every section scannable in 5 seconds; one primary action per page |
| Brand copywriter | First person; plain verbs and specific nouns; no hype words, no invented numbers; English and Spanish written separately for their readers, Spanish in neutral Latin American tú; tech terms kept where Spanish speakers use them (stack, deploy is “despliegue”, backend stays) |
| Front-end and motion designer | One signature moment; motion only where it shows a change or the product; tokens, not ad-hoc values; reduced motion respected |
| Accessibility and SEO engineer | WCAG AA contrast; visible focus; stages and demo usable by keyboard and screen reader; `hreflang` pairs; one h1 per page; sitemap and structured data |

**Navigation:** About · Neura · Work (shown once the page exists) · EN|ES · theme · a header button “Start a conversation” / “Hablemos de tu proyecto” to the contact form. That one label is used for every contact button on the site, so the same action never has four names.

**Home**

| Section | Visitor question | Content |
| --- | --- | --- |
| Hero | Who is this and why should I care? | Headline, sub-line, one line of track record, CTA, a second link for recruiters (“Hiring? See my experience” to About), and the end-to-end line as five tabs with stage 1 open; on phones the five stages show as a plain list under the CTA |
| Ways to work with me | What can he do for me? | Three entry points (build it end to end; lead the architecture; review and advise) plus extra hands in a quieter row |
| Selected work | Has he done serious work? | “Twenty years in systems that couldn’t fail”: four generalized rows (payments APIs, SAP payment grouping, civil registry, payroll and time systems). Links to Work once it exists |
| Neura | Does he build things that run? | Short pitch, the chat-to-order demo, link to `/neura` |
| How I work | What is working with him like? | The four principles, one line each, link to About |
| Contact band | How do I start? | Form with a “What is this about?” choice (Project / Role / Neura), reply time, time zone |

**`/neura` (and `/es/neura`)**

1. Hero: one-sentence promise, a status badge (“In active development, tested with a real Facebook page”), the demo, “Request early access”.
2. The problem: customers write at night and on weekends, and sales go cold.
3. How it works: four steps from message to packed order.
4. What it does: Sell / Organize / Get paid.
5. Why you can trust it: never invents prices, your team has the last word, it fits how you sell.
6. Questions sellers ask: do I need to know tech, does it work with my current page, how much does it cost.
7. Early-access form: name, WhatsApp or phone, email (optional), your page or business, message; subject “Neura early access”.
8. How it’s built (for recruiters and clients who arrive from Home): webhook, orchestrator, tools and outbox; the stack; choice of Claude or Gemini per page; link to the public `neura-showcase` repo.
9. Footer line: “Made in Guatemala by Paulo Ismalej”, linking to Home.

**About:** keep today’s structure, add a short stack line (a timeline only once you confirm the dates between 2005 and 2022), and replace the CTA band copy with the new contact wording.

**Work (Phase 6):** index plus one page per case. First case: the event-confirmation and discount platform from your technical test, rebuilt without the original company’s name or branding. Then the three generic apps you plan.

**Availability:** you are available for new projects, and the contact copy on Home and About says so plainly.

## Copy in English and Spanish

All the copy is new, headline included, written separately for each language: the Spanish is not a translation of the English. The About page body stays as it is because it is already specific and true; only its title, description and closing band change. Copy this block into the repo as `docs/copy.md` (Phase 0); the build prompts read it from there.

Neura is described as MVP ready, on your word of Dec 25, with the features that Neura’s scope map lists as built or in the MVP (map dated Dec 24; test counts from Dec 20). Kept out: client names, the pilot store’s name, Instagram and WhatsApp as current features, usage numbers and any price. Update the public neura-showcase README to say the same, so the site and GitHub match. The demo chat uses an invented product and prices, labelled as test data. Titles are written to stand alone and stay under about 60 characters; descriptions under about 155.

```markdown
# Site copy (source of truth for the redesign)

Rules: EN and ES are written separately, not translated. ES uses tú on the site (the Neura demo chat uses usted, as shop pages in Guatemala do). No client names. No invented numbers. Availability: open to new projects. Every contact button says "Start a conversation" / "Hablemos de tu proyecto". Titles are used as written, with no suffix added.

## Home — EN

Title: Paulo Ismalej | Senior full-stack engineer and architect
Description: I take software from first requirement to production and keep it running: full-stack development, architecture and technical leadership, from Guatemala.

### Hero
H1: Software that reaches production, and stays there.
Sub: I'm Paulo Ismalej, a senior full-stack engineer and architect. I join your project as a developer, as its architect, or as the person who owns the whole build, from the first requirement to support.
Track record line: Twenty years of banking, government, payments and SAP integrations. Available for new projects.
Primary button: Start a conversation
Secondary link (to About): Hiring? See my experience
Stages (tabs; stage 1 open by default) and panels:
1. Requirements: A written scope with acceptance criteria, so we agree on what done means before any code.
2. Architecture: Each decision goes into a short record with a diagram, so anyone can see why it was built this way.
3. Build: Small steps you can check, each with tests and a clear acceptance criterion.
4. Deploy: Containers, TLS and a release you can repeat without surprises, on your infrastructure.
5. Support: Monitoring, documentation and fixes after launch, for as long as you need them.
Tabs accessible label: How a project moves from requirement to support. Each tab is named "Step N of 5: <stage>".

### Ways to work with me
H2: Ways to work with me
Intro: Start wherever your project is today.
- Build it end to end: From the first conversation to a deployed, documented system. Full-stack, in the stack you already use or the one that fits best.
- Lead the architecture: Architecture and technical leadership for a team that already exists: boundaries, integrations, reviews and a migration path that holds up.
- Review and advise: An outside read on a codebase, a design or a decision: the risks, the shortcuts and what to change first.
- Extra hands for a launch (secondary row): Senior capacity for a sprint or a launch window, inside your team's tools and rituals.

### Selected work
H2: Twenty years in systems that couldn't fail
Intro: Banking, a national civil registry, payments across four Latin American countries, SAP integrations and industrial logistics. Client names stay private. The work doesn't have to.
- Payments APIs in four countries: APIs for a multi-merchant payments platform across four Latin American countries, in C# on AWS Lambda.
- Payment grouping for SAP: A .NET 8 API on Oracle that groups an industrial company's payments before they reach SAP, with React screens for the team.
- A national civil registry: Led a team of eight developers on a government platform deployed to more than 400 branches.
- Payroll and time tracking: Payroll and time-tracking systems for US clients, built with Django, PostgreSQL and Docker.

### Neura
H2: Neura, my own product
Text: Neura answers Facebook Messenger customers the way a good salesperson would: it explains products, builds the order, quotes shipping and hands it to the team ready to ship. Prices and totals come from the database, never from the model.
Stack line: FastAPI, PostgreSQL, React and TypeScript, with Claude and Gemini. MVP ready.
Link: See how Neura works
Demo caption: Example with test data.
Demo chat:
- Customer: Hi, do you still have the black backpack from the ad?
- Neura: Hi! Yes, the black city backpack is in stock. It's Q285. Want us to ship it?
- Customer: Yes, to Mixco.
- Neura: Shipping to Mixco is Q35, so your total is Q320. Shall I confirm your order?
- Customer: Go ahead.
- Neura: Done, your order is confirmed. We'll message you when it ships.
Board card: New order. Black city backpack, Q320, Mixco
Demo buttons: Pause demo / Replay demo

### How I work
H2: How I work
- Decisions first. I write down the trade-offs, so you always know why something was built that way.
- Small, verifiable steps. Every piece of work has an acceptance criterion you can check.
- Honest about tools. I use AI assistants to speed up routine work, and I answer for every line that ships.
- Plain communication. Clear options and a recommendation, without jargon.
Link: More about me

### Contact
H2: Tell me what you're building
Text: What it is, what's in the way, and what a good result looks like. I'm available for new projects and reply within two business days, from Guatemala City (UTC−6).
Choice "What is this about?": A project / A role / Neura
Fields: Name, Email, Message
Button: Send message

## Home — ES

Title: Paulo Ismalej | Ingeniero full-stack y arquitecto de software
Description: Llevo software del primer requerimiento a producción y lo mantengo funcionando: full-stack, arquitectura y liderazgo técnico desde Guatemala.

### Hero
H1: Software que llega a producción y se queda funcionando.
Sub: Soy Paulo Ismalej, ingeniero full-stack y arquitecto de software. Me sumo a tu proyecto como desarrollador, como arquitecto o como responsable de todo el proyecto, del primer requerimiento al soporte.
Línea de trayectoria: Veinte años en banca, gobierno, pagos e integraciones con SAP. Con disponibilidad para proyectos nuevos.
Botón principal: Hablemos de tu proyecto
Enlace secundario (a Sobre mí): ¿Buscas talento? Mira mi experiencia
Etapas (pestañas; la 1 abierta) y paneles:
1. Requerimientos: Un alcance por escrito con criterios de aceptación: antes de escribir código, ya acordamos cuándo algo está terminado.
2. Arquitectura: Cada decisión queda en un registro corto con su diagrama, para que cualquiera entienda por qué se hizo así.
3. Desarrollo: Avances pequeños que puedes revisar, cada uno con pruebas y un criterio claro.
4. Despliegue: Contenedores, certificados y un proceso de publicación que se repite sin sorpresas, en tu infraestructura.
5. Soporte: Monitoreo, documentación y correcciones después del lanzamiento, el tiempo que lo necesites.
Nombre accesible de las pestañas: Cómo avanza un proyecto, del requerimiento al soporte. Cada pestaña: "Paso N de 5: <etapa>".

### Formas de trabajar juntos
H2: Cómo podemos trabajar
Intro: Empezamos donde está hoy tu proyecto.
- Construirlo de principio a fin: Desde la primera conversación hasta un sistema desplegado y documentado. Full-stack, con el stack que ya usas o con el que mejor encaje.
- Liderar la arquitectura: Arquitectura y liderazgo técnico para un equipo que ya existe: límites entre componentes, integraciones, revisiones y un plan de migración que aguante.
- Revisar y asesorar: Una mirada externa a tu código, a un diseño o a una decisión: qué riesgos hay, qué atajos se tomaron y qué conviene cambiar primero.
- Refuerzo para un lanzamiento (fila secundaria): Un desarrollador senior más para un sprint o una fecha clave, con las herramientas y la forma de trabajar de tu equipo.

### Trabajo seleccionado
H2: Veinte años en sistemas que no se podían caer
Intro: Banca, un registro civil nacional, pagos en cuatro países de América Latina, integraciones con SAP y logística industrial. Los nombres de los clientes son confidenciales; lo que construí, no.
- APIs de pagos en cuatro países: APIs para una plataforma de pagos multicomercio en cuatro países de América Latina, con C# en AWS Lambda.
- Agrupación de pagos hacia SAP: Una API en .NET 8 sobre Oracle que agrupa los pagos de una empresa industrial antes de enviarlos a SAP, con pantallas en React para el equipo.
- Un registro civil nacional: Lideré a ocho desarrolladores en una plataforma de gobierno implementada en más de 400 sedes.
- Planillas y control de horas: Sistemas de planilla y control de horas para clientes en Estados Unidos, con Django, PostgreSQL y Docker.

### Neura
H2: Neura, mi propio producto
Texto: Neura atiende a los clientes de Messenger como lo haría un buen vendedor: resuelve dudas, arma el pedido, cotiza el envío y se lo pasa al equipo listo para despachar. Los precios y los totales salen de la base de datos; la IA nunca los inventa.
Línea de stack: FastAPI, PostgreSQL, React y TypeScript, con Claude y Gemini. MVP listo.
Enlace: Conoce cómo funciona Neura
Leyenda de la demo: Ejemplo con datos de prueba.
Chat de la demo (usted):
- Cliente: Hola, ¿todavía tienen la mochila negra del anuncio?
- Neura: ¡Hola! Sí, la mochila urbana negra está disponible. Cuesta Q285. ¿Se la enviamos?
- Cliente: Sí, a Mixco.
- Neura: El envío a Mixco cuesta Q35, así que el total es Q320. ¿Le confirmo su pedido?
- Cliente: Va, confírmelo.
- Neura: Listo, su pedido quedó confirmado. Le escribimos cuando salga.
Tarjeta del tablero: Pedido nuevo. Mochila urbana negra, Q320, Mixco
Botones de la demo: Pausar demo / Ver otra vez

### Cómo trabajo
H2: Cómo trabajo
- Primero las decisiones. Dejo por escrito los pros y contras, para que siempre sepas por qué algo se hizo así.
- Pasos pequeños y verificables. Cada entrega tiene un criterio de aceptación que puedes comprobar.
- Honestidad con las herramientas. Uso asistentes de IA para acelerar el trabajo rutinario y respondo por cada línea que se entrega.
- Comunicación clara. Opciones concretas y una recomendación, sin jerga.
Enlace: Más sobre mí

### Contacto
H2: Cuéntame qué estás construyendo
Texto: Qué es, qué te está frenando y cómo se vería un buen resultado. Tengo disponibilidad para proyectos nuevos y respondo en un máximo de dos días hábiles, desde la Ciudad de Guatemala (UTC−6).
Opción "¿De qué se trata?": Un proyecto / Un puesto / Neura
Campos: Nombre, Correo electrónico, Mensaje
Botón: Enviar mensaje

## Navigation
EN: About, Neura, Work (hidden until it exists), header button Start a conversation
ES: Sobre mí, Neura, Trabajo (oculto hasta que exista), botón Hablemos de tu proyecto

## Neura — ES (/es/neura, primary)

Title: Neura: asistente de ventas con IA para Messenger
Description: Neura responde los mensajes de tu página, arma los pedidos y cotiza los envíos con los precios reales de tu catálogo. Hecho en Guatemala.
H1: Tu página sigue vendiendo aunque tú ya hayas cerrado.
Sub: Neura contesta tus mensajes de Messenger como lo haría tu mejor vendedor: resuelve dudas, recomienda, arma el pedido, cotiza el envío y te lo deja listo para despachar.
Insignia: MVP listo
Botón principal: Quiero probar Neura
Enlace: Ver cómo funciona

H2: Tus clientes no esperan
Texto: Un cliente escribe a las 11 de la noche para preguntar precio y envío. Si nadie le contesta, en la mañana ya le compró a otro. Neura responde en el momento, con tu catálogo y tus tarifas.

H2: Cómo funciona
1. El cliente le escribe a tu página, muchas veces desde un anuncio.
2. Neura revisa tu catálogo, tus precios y tus tarifas de envío.
3. Responde, recomienda y arma el pedido, y lo confirma solo cuando el cliente acepta.
4. Tu equipo recibe el pedido en el tablero, listo para empacar, con un aviso en Telegram.

H2: Qué hace
Vender: Responde sobre productos, precios, variantes, envíos, pagos y horarios. Recomienda según lo que el cliente necesita. Reconoce un producto por foto y sabe cuál vio el cliente en el anuncio. Maneja variantes, combos y ofertas con existencias por variante.
Organizar: Tablero con etapas, etiquetas y reglas. Recuerda a los clientes que regresan, sus teléfonos, direcciones e historial de compras. Importa tus anuncios de Meta y los asocia a tus productos. Avisa a tu equipo por Telegram y cada día te manda un resumen.
Cobrar: Cola de pedidos con hoja de preparación, etiqueta y estados, entregas fallidas y devoluciones. Sigue cada pedido hasta que se entrega, se cobra y la empresa de envíos te deposita.

H2: Por qué puedes confiar en Neura
- No inventa precios. Precios, totales, variantes y existencias salen de tu base de datos, y el total lo calcula el sistema.
- Tu equipo tiene la última palabra. Si alguien de tu equipo responde, Neura se hace a un lado en esa conversación.
- Se ajusta a tu negocio. Catálogo, tono, horarios y etapas se configuran desde la web, sin tocar código.
- El gasto de IA no se dispara. Cada página tiene un límite diario, y antes de confirmar un pedido el sistema revisa cada monto.

H2: Preguntas frecuentes
- ¿Necesito saber de tecnología? No. Tu catálogo, tus precios y tus envíos se configuran desde la web.
- ¿Funciona con mi página actual? Sí. Neura se conecta a tu página de Facebook y atiende sus mensajes de Messenger.
- ¿Cuánto cuesta? Todavía no hay precio público. Escríbeme y te cuento cómo funcionaría para tu negocio.

H2: Prueba Neura en tu página
Texto: Cuéntame qué vendes y por dónde te escriben tus clientes. Te aviso cuando haya cupo para probarlo.
Campos: Nombre, WhatsApp o teléfono, Correo electrónico (opcional), Tu página o negocio, Mensaje
Botón: Quiero probar Neura
Éxito: Listo, recibí tu solicitud. Te escribo en un máximo de dos días hábiles.

H2: Cómo está construido
Texto: Meta envía cada mensaje a un webhook. Un orquestador carga el catálogo, la conversación y el pedido de esa página, llama al modelo de IA con herramientas que consultan la base de datos y responde. Las alertas y los cambios en el tablero salen por una cola con reintentos. FastAPI, PostgreSQL, React y TypeScript; cada página elige Claude o Gemini. 479 pruebas en el backend y 102 en la web.
Enlace: Ver el repositorio público (github.com/pauloig/neura-showcase)
Pie: Hecho en Guatemala por Paulo Ismalej.

## Neura — EN (/neura)

Title: Neura: AI sales assistant for Messenger
Description: Neura answers your page's messages, builds orders and quotes shipping with your catalog's real prices. Built in Guatemala.
H1: Your page keeps selling after you log off.
Sub: Neura answers your Messenger chats the way your best salesperson would: it handles questions, recommends products, builds the order, quotes shipping and leaves it ready to ship.
Badge: MVP ready
Primary button: Request early access
Text link: See how it works

H2: Customers don't wait
Text: A customer asks about price and shipping at 11 p.m. If nobody answers, by morning they've bought somewhere else. Neura replies right away, with your catalog and your rates.

H2: How it works
1. A customer messages your page, often straight from an ad.
2. Neura checks your catalog, prices and shipping rates.
3. It answers, recommends and builds the order, and confirms only when the customer agrees.
4. Your team gets the order on the board, ready to pack, with a Telegram alert.

H2: What it does
Sell: Answers questions about products, prices, variants, shipping, payments and hours. Recommends from what the customer needs. Recognizes a product from a photo and knows which one the customer saw in an ad. Handles variants, bundles and offers, with stock per variant.
Organize: A board with stages, labels and rules. Remembers returning customers, their phone numbers, addresses and purchase history. Imports your Meta ads and links them to your products. Alerts your team on Telegram and sends you a daily summary.
Get paid: An order queue with packing sheet, label and statuses, failed deliveries and returns. Tracks each order through delivery, payment collection and the courier's deposit.

H2: Why you can trust it
- It doesn't make up prices. Prices, totals, variants and stock come from your database, and the system calculates the total.
- Your team has the last word. When someone on your team replies, Neura steps back in that conversation.
- It fits how you sell. Catalog, tone, hours and stages are set up from the web, no code needed.
- AI costs stay in check. Each page has a daily spending limit, and the system checks every amount before an order is confirmed.

H2: Questions sellers ask
- Do I need to know tech? No. Your catalog, prices and shipping rates are set up from the web.
- Does it work with my current page? Yes. Neura connects to your Facebook page and answers its Messenger chats.
- How much does it cost? There's no public price yet. Write to me and I'll tell you how it would work for your business.

H2: Try Neura on your page
Text: Tell me what you sell and where your customers message you. I'll let you know when there's room to try it.
Fields: Name, WhatsApp or phone, Email (optional), Your page or business, Message
Button: Request early access
Success: Got it, your request is in. I'll reply within two business days.

H2: How it's built
Text: Meta sends each message to a webhook. An orchestrator loads that page's catalog, the conversation and the open order, calls the AI model with tools that query the database, and replies. Alerts and board updates go out through an outbox with retries. FastAPI, PostgreSQL, React and TypeScript; each page chooses Claude or Gemini. 479 backend tests and 102 web tests.
Link: See the public repo (github.com/pauloig/neura-showcase)
Footer: Made in Guatemala by Paulo Ismalej.

## About
Body: unchanged (current about.astro and es/about.astro).
EN title: About Paulo Ismalej, software engineer and architect
EN description: Senior full-stack engineer and software architect in Guatemala City, with twenty years of systems taken to production.
ES title: Sobre Paulo Ismalej, ingeniero y arquitecto de software
ES description: Ingeniero full-stack y arquitecto de software en la Ciudad de Guatemala, con veinte años llevando sistemas a producción.
EN stack line (under "What I do"): The stack I use most: C# and .NET 8, Python (Django, FastAPI), React and TypeScript, Oracle and PostgreSQL, Docker and AWS.
ES stack line (bajo "Qué hago"): Lo que más uso: C# y .NET 8, Python (Django y FastAPI), React y TypeScript, Oracle y PostgreSQL, Docker y AWS.
EN closing band: Have a project in mind? I'm available for new work. Tell me what you're building and what's in the way. Button: Start a conversation
ES closing band: ¿Tienes un proyecto en mente? Tengo disponibilidad para trabajo nuevo. Cuéntame qué estás construyendo y qué te está frenando. Botón: Hablemos de tu proyecto
```

## Phased plan

Nine phases, each small enough to ship and deploy on its own. After the review, the order puts the biggest wins first: the new copy and availability go live on today’s design in Phase 1, and `/neura` ships before the Home redesign because it stands alone and can bring in leads. Each phase ends with your usual deploy on the Droplet (`git pull`, then `docker compose -f docker-compose.prod.yml up -d --build`).

| Phase | What ships | Your part | Gate to move on |
| --- | --- | --- | --- |
| 0. Housekeeping | Onboarding commit pushed; `docs/copy.md`; stale `AGENTS.md` lines and finished `[PLACEHOLDER]` comments cleaned | Push | `main` on GitHub has `docs/copy.md` |
| 1. New copy and SEO on today’s design | All new copy, recruiter link, contact choice (Project / Role / Neura), header contact button; titles as written; fixed hreflang and `x-default`; sitemap; JSON-LD graph | Create the GA4 property and put the ID in the server `.env`; add the Search Console TXT record and submit the sitemap | Sitemap lists every page except 404 with its en/es pair; titles under 60 characters |
| 2. LinkedIn alignment | Headline, About and experience matching the new copy (drafted with Claude, no code) | Paste the text into LinkedIn | Site and LinkedIn tell the same story |
| 3. Design and motion foundation | Jade and obsidian palette with field, accent and danger tokens; IBM Plex Sans with matched fallback; motion tokens; press feedback; CSS View Transitions; header scroll line; reduced-motion fix | Install Emil Kowalski’s skills in Claude Code if you want them | Every text pair AA, control borders 3:1; `pnpm regression` passes |
| 4. Neura microsite | `/neura` and `/es/neura` with the demo component, FAQ, “How it’s built” and the early-access form (WhatsApp or phone); privacy policy mentions the phone field; Neura in the nav | Send one test request per language | Both pages paired with hreflang; requests arrive with subject “Neura early access” |
| 5. Home redesign | Hero tabs with the drawn jade line, new section order, Neura section reusing the demo, OG images per page | Review on phone and desktop in both languages | CTA above the fold at 320×568; extra Home JS under 6 KB; Lighthouse 95+ |
| 6. Work page | Work index and the first generalized case; Work link visible | Approve the case text; take the branded test-project subdomain down when the new one is live | No original company name anywhere in the repo or build |
| 7. Launch checks | Language suggestion bar; wider regression coverage; privacy policy check | Legal review (outside); later Meta Pixel behind consent and Facebook ads | No automatic redirect in any browser language |
| 8. Scroll-linked motion | Process section below the hero: the five stages with the jade line following the scroll on desktop, blocks that appear on phones; the hero keeps the line and the names | Deploy phases 1 to 7 first; review the section length on phone and desktop | CTA above the fold at 320×568; mobile LCP under 2 s, CLS 0, INP under 200 ms; extra Home JS under 40 KB gzip (target 3 KB); full list without JS and with reduced motion |

Backlog kept from the handoff, not scheduled yet: SVG master of the logo, full brand guide, Neura app at `neura.endtoendsolutions.dev`, Neura’s own domain, localized slugs such as `/es/sobre-mi`, CSP header, the `pnpm audit` warning on `http-cache-semantics`.

## Claude Code prompts, one per phase

Each prompt stands alone: paste it into a fresh Claude Code session in `endtoendsolutions-site` (WSL). Run them in order, one phase at a time, and deploy after each. Claude Code reads `CLAUDE.md`/`AGENTS.md` itself, so the prompts only repeat the rules that matter for that phase.

**Phase 0: housekeeping**

```text
Goal: Bring the redesign plan into the local repo and refresh the agent docs.
Context: Astro 7 static site for End to End Solutions (EN at /, ES at /es/). The October fixes are merged and live. A branch `docs/redesign-plan` on GitHub adds docs/redesign-plan.md (the full plan, with every phase prompt) and docs/copy.md (the source of truth for all page copy). The local main may have an unpushed onboarding commit (CLAUDE.md + docs/). AGENTS.md still says the site is a scaffold with placeholder copy, which is no longer true.
Task:
1. Run `git status` and `git log origin/main..HEAD`. If there are unpushed commits, list them and stop to ask me before pushing.
2. `git fetch origin`, then merge origin/docs/redesign-plan into main. If docs/ conflicts, keep both sides' files.
3. In AGENTS.md (CLAUDE.md is a symlink to it), replace the opening "Currently a scaffold..." sentence with an accurate one, and add two lines: "docs/copy.md is the source of truth for all page copy; copy changes start there." and "docs/redesign-plan.md holds the redesign phases and their prompts; work one phase at a time."
4. Remove [PLACEHOLDER] comments whose content is already final (Hero, Header, Footer, ContactBand). Keep the one in PrivacyPolicyContent.astro (legal review pending) and the robots.txt sitemap one (Phase 1 handles it). List what you removed.
Acceptance: `pnpm check` and `pnpm build` pass; `grep -rn PLACEHOLDER src public` returns only the two kept markers; no visible change on any page; show me `git log --oneline -5` and ask before pushing main.
Commit: docs: merge redesign plan and refresh agent notes
```

**Phase 1: new copy and SEO on today’s design**

```text
Goal: Put the new copy, the recruiter path and the SEO basics live on the current design.
Context: docs/copy.md is the source of truth (Home EN/ES, About, Navigation). The interactive hero line, the Neura section and the new palette come in later phases: do not build them now. BaseLayout.astro today appends " · End to End Solutions" to every title, points hreflang x-default to / on every page, sets og:locale to "en"/"es" and a fixed theme-color. Hard constraint: the primary CTA stays above the fold at 320x568, 375x667 and 390x844 in both locales.
Task:
1. Apply the Home and About copy from docs/copy.md word for word to the existing components (Hero, ServicesList, ContactBand, About pages). Add the track-record line under the hero sub-line; replace the "What I do" link with the recruiter link to About; add the Selected work and How I work sections with the existing ListRow component; skip the Neura section for now. Every contact button uses one label: "Start a conversation" / "Hablemos de tu proyecto". Add that button to the header, linking to #contact (from other pages, to /#contact or /es/#contact).
2. Contact form: add a fieldset with a legend "What is this about?" / "¿De qué se trata?" and three radios (A project / A role / Neura; Un proyecto / Un puesto / Neura), sent to Web3Forms as a field.
3. BaseLayout: use the title exactly as given (no suffix). x-default is the English URL of the same page. Output no alternates on 404 or on a page without a counterpart. og:locale en_US / es_419 plus og:locale:alternate. theme-color per colour scheme with the media attribute.
4. Add @astrojs/sitemap (ask me before installing) with i18n { defaultLocale: 'en', locales: { en: 'en', es: 'es' } }, filtering out /404. Set trailingSlash explicitly to match nginx, so canonical, hreflang and sitemap <loc> are byte-identical and return 200, not a 301. robots.txt gets `Sitemap: https://endtoendsolutions.dev/sitemap-index.xml`.
5. JSON-LD as one @graph: Person (@id #paulo, name Paulo Ismalej, jobTitle "Senior full-stack engineer and software architect", address locality Guatemala City and country GT, sameAs https://www.linkedin.com/in/pauloig and https://github.com/pauloig, worksFor #e2e), Organization (@id #e2e, End to End Solutions, url https://endtoendsolutions.dev, founder #paulo, areaServed "Worldwide"), WebSite, and WebPage with inLanguage per page.
6. Language switch link: add lang and hreflang of the target language, and make its accessible name contain the visible "ES" / "EN".
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass; titles under 60 characters and descriptions under 155; the sitemap lists every built page except 404 with its en/es pair; JSON-LD passes Google's Rich Results Test and the schema.org validator (report both); the CTA is above the fold at the three sizes in both locales (the new h1 is longer, so re-measure with getBoundingClientRect and tune its clamp()); no request to googletagmanager.com before Accept.
Commit: content: new copy, recruiter path and SEO basics
```

**Phase 2: LinkedIn alignment** has no code prompt. Once Phase 1 is live, ask Claude to draft the headline, About and experience from `docs/copy.md`.

**Phase 3: design and motion foundation**

```text
Goal: Replace the colour, type and motion foundation with the new system, with no layout change.
Context: Tailwind 4 tokens live in src/styles/global.css (@theme; no tailwind.config.js). Components use the tokens paper, surface, ink, muted, line, accent, accent-ink, accent-soft, danger and brand-*. Buttons come only from src/lib/buttons.ts. Only the contact form ships framework JS; keep it that way.
Palette "Jade y obsidiana":
- Light: paper #EEF1EC, surface #FFFFFF, ink #1B1830, muted #4F5564, line #D5DBD3 (decorative hairlines only), field #767D74 (input and control borders), accent/jade #0A7558, accent-ink #075C45, accent-soft #DCEFE7, danger #B42318.
- Dark: paper #13111D, surface #1D1A2B, ink #ECEAF4, muted #A9A6BA, line #2F2B42, field #807B98, accent/jade #3FD4A4, accent-ink #7BE6C4, accent-soft #1F3A33, danger #F87171, violet-light #B693FF (heading accents).
- Both: brand violet #7B2FF0 (primary button, white text). Contact band gradient: light #1B1830 to #7B2FF0, dark #2A2350 to #7B2FF0. Focus ring: jade, except white inside the band. Logo PNG and favicons stay unchanged.
Motion rules (Emil Kowalski's): never ease-in in UI; never animate from scale(0); UI motion under 300 ms; only transform and opacity; no blur(); will-change only after measured jank; no fade-in on every section; no uniform stagger; hover styles only inside @media (hover: hover) and (pointer: fine); keyboard-driven changes are instant; CSS transitions for anything interruptible. If the emilkowalski/skills skills are installed, use emil-design-eng and review-animations; if not, ask me whether to install them with `npx skills@latest add emilkowalski/skills` and do not install without my yes.
Task:
1. Replace the colour values above in both themes, keeping the token names, and add the new `field` token; use it on every input, select, radio and control border. Placeholders use full muted. buttons.ts: primary = violet #7B2FF0 with white text; onGradient = white with ink #1B1830 text. Update the regression script's expected colours.
2. Fonts: keep Sora; replace Inter with IBM Plex Sans (Fontsource, Latin subset, 400 and 600; ask me before installing), update the preload in BaseLayout, and add a metric-matched fallback @font-face (size-adjust, ascent-override, descent-override) so CLS stays 0.
3. Motion tokens in `@theme static`: --ease-out cubic-bezier(0.23,1,0.32,1); --ease-in-out cubic-bezier(0.77,0,0.175,1); --ease-draw cubic-bezier(0.37,0,0.63,1); --ease-in: initial (removes the utility); --dur-press 140ms; --dur-ui 200ms; --dur-enter 260ms; --dur-draw 900ms; --rise-sm 6px; --rise-md 8px; --default-transition-duration 200ms; --default-transition-timing-function var(--ease-out). Mirror the values in src/lib/motion.ts for scripts. No `transition-all` anywhere.
4. Reduced motion: delete the blanket `* { transition-duration: 0.01ms !important }` rule; under reduce set --rise-sm and --rise-md to 0px so fades remain and movement goes. Scripts must check matchMedia('(prefers-reduced-motion: reduce)') and listen for changes.
5. Buttons: :active scale(0.97) over --dur-press with --ease-out.
6. View Transitions, CSS only: `@view-transition { navigation: auto; }` inside @media (prefers-reduced-motion: no-preference), root crossfade 200 ms with var(--ease-out), header kept with a view-transition-name. Do not use Astro's <ClientRouter /> or astro:transitions (they break the inline theme and consent scripts).
7. Header: remove the permanent border-b; add a 1px ::after in the line colour that fades in with animation-timeline: scroll(root) and animation-range: 0 8px, inside @supports (animation-timeline: scroll()).
8. Remove the uppercase eyebrows and the trailing arrow on the primary CTA.
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass; every text pair meets WCAG AA and every control border 3:1 in both themes (report measured values); no request to any font CDN; CLS 0 on Home; with reduced motion emulated nothing moves but fades still run; no new runtime dependency besides the font.
Commit: feat: jade and obsidian palette, Plex Sans and motion foundation
```

**Phase 4: Neura microsite**

```text
Goal: Ship /es/neura (primary) and /neura, with a reusable chat demo component and an early-access form.
Context: Copy in docs/copy.md ("Neura — ES", "Neura — EN"). Phase 3 tokens and motion rules are in global.css, src/lib/motion.ts and AGENTS.md. The site has no backend: forms post to Web3Forms like ContactForm.tsx (PUBLIC_WEB3FORMS_ACCESS_KEY, honeypot, mailto fallback). Neura facts are only those in copy.md (MVP ready): no store name, no usage numbers, no price, and Instagram and WhatsApp only as next steps.
Task:
1. Demo component src/components/NeuraDemo.astro (scoped to [data-demo] roots, reusable on Home later): all messages and the order card are in the DOM at their final positions with opacity 0; the animated layer is aria-hidden=true; a visually hidden <ol> holds the full transcript from the start; wrap it in <figure> with a <figcaption> for the test-data caption; reserve its height. Timeline with Web Animations API delays: customer message, 250 ms, typing dots (aria-hidden) 500 ms, Neura message, 700 ms pause; three exchanges (~5.9 s), then the order card moves into a "New" board column (FLIP, 400 ms, --ease-in-out, at 1024px and up; below, fade and scale 0.95 to 1 over 260 ms). Starts when 40% visible; pauses when off-screen via root.getAnimations(); one button toggles "Pause demo" / "Replay demo" ("Pausar demo" / "Ver otra vez"); focus never moves. Reduced motion: final state, no button, static dots.
2. Pages src/pages/neura.astro and src/pages/es/neura.astro with the sections in copy.md order: hero with badge, demo and CTA; the problem; how it works (four numbered steps); what it does; why you can trust it; FAQ; early-access form; how it's built (link to https://github.com/pauloig/neura-showcase); footer line.
3. Form: extend ContactForm.tsx with variant="neura" (fields: name, WhatsApp or phone, email optional, page or business, message; hidden subject "Neura early access"; labels and success text from copy.md) instead of a new island.
4. Privacy policy (src/lib/privacy-policy.ts, both locales): add the phone number to the data the forms collect. Keep everything else.
5. SEO: titles and descriptions as written, canonical, hreflang pair, og:locale, a per-page OG image for each locale (1200x630, PNG in public/og/), JSON-LD SoftwareApplication (name Neura, applicationCategory BusinessApplication, author #paulo, no offers, no ratings); both pages in the sitemap.
6. Header: add Neura between About and the language switcher in both locales.
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass (extend it to /neura and /es/neura); the switcher maps /neura <-> /es/neura; CTA above the fold at 320x568; Lighthouse mobile 95+ and Accessibility 100; I will send one test request per locale and check the subject.
Commit: feat: Neura microsite with demo and early-access form
```

**Phase 5: Home redesign**

```text
Goal: Rebuild Home (EN and ES) around the end-to-end line and the new section order.
Context: Copy in docs/copy.md (Home EN/ES, already live from Phase 1). Tokens and rules from Phase 3; NeuraDemo component from Phase 4. Hard constraint: the primary CTA stays above the fold at 320x568, 375x667 and 390x844 in both locales. Only the contact form may use React.
Task:
1. Section order: Hero; Ways to work with me; Selected work ("Twenty years in systems that couldn't fail"); Neura (reuse NeuraDemo, link to /neura or /es/neura); How I work; contact band.
2. Hero stages as a vertical tabs widget: role=tablist with aria-orientation=vertical and the accessible name from copy.md; five role=tab with aria-selected, aria-controls and names "Step N of 5: <stage>"; roving tabindex; Up/Down/Home/End move and select at once; one role=tabpanel labelled by its tab; stage 1 selected by default; the selected tab shows a jade fill or a 2px jade ring (3:1 or more), not only a text colour. Panels are stacked in one grid cell (grid-area 1/1) and crossfade over --dur-ui; keyboard changes are instant.
3. The line: an aria-hidden inline SVG, viewBox "0 0 120 400", one path with pathLength="1", stages at path fractions 0 / .25 / .5 / .75 / 1 with one loop between Architecture and Build, stroke 2px with round caps, solid jade with violet #7B2FF0 only at stage 5. Labels are HTML on grid rows aligned to the path. It draws (stroke-dashoffset 1 to 0, --dur-draw, --ease-draw) when 50% visible, once per session (sessionStorage e2e_line_drawn), never again on back/forward cache restores; labels appear at 0/300/450/600/900 ms, each over 200 ms (opacity + --rise-sm); any click or key on a tab calls finish() on the draw.
4. Without JS: the line shows complete and all five stages and panels show as a plain ordered list; the hiding class is added by the script. Below the md breakpoint, show that same static list after the CTA instead of the tabs.
5. OG image for Home per locale in public/og/.
6. Use the emilkowalski review-animations skill if installed and fix what it flags.
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass (assert aria-selected toggling and the CTA above the fold); extra Home JS under 6 KB gzip; Lighthouse mobile 95+ for all four scores; CLS 0.
Commit: feat: redesigned Home with end-to-end line and Neura demo
```

**Phase 6: Work page**

Done on 2026-12-25 with Neura as the first case instead of the event platform; see `docs/especificacion.md`, "Decisions".

```text
Goal: Publish the Work section with its first generalized case.
Context: The first case is my event-confirmation and live-discount platform (NestJS, Prisma/PostgreSQL, React 19, TanStack Query, React Hook Form + Zod, shared discount engine as a pure function, 12 ADRs, Docker). It must be fully generalized: no original company name, logo, colours or data anywhere, including alt text, metadata and commit messages.
Task:
1. Create /work and /es/work (same slug in both locales, as the rest of the site), plus /work/event-confirmation-platform and its /es/ pair. Draft the case text (problem, solution, decisions, result) from the facts above and stop to show me the draft before building the pages.
2. Unhide the Work link in the header for both locales once the pages build; link the Home Selected work section to /work.
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass; a case-insensitive grep for the original company name over src, public and dist returns nothing; the sitemap includes the new pages with their pairs.
Commit: feat: Work section with first case study
```

**Phase 7: launch checks**

```text
Goal: Close the remaining site backlog before ads.
Context: Astro 7 static, EN/ES with a manual switcher, GA4 behind consent, privacy policy copy in src/lib/privacy-policy.ts, sticky header and a cookie banner.
Task:
1. Language suggestion bar: if navigator.language starts with "es" on an EN page (or the reverse), show a small dismissible bar linking to the same page in the other locale. It sits in the page flow (not fixed), has no role=alert, appears only after the cookie choice, its text and link carry the other language's lang and hreflang, the dismiss button is named in both languages, and dismissal is stored in localStorage (e2e_lang_hint). Never redirect.
2. Extend scripts/regression.mjs to cover the Neura pages, the Work pages and the bar.
3. Check the privacy policy against what loads and what the forms collect, in both locales; report.
Acceptance: `pnpm check`, `pnpm build`, `pnpm regression` pass; no automatic redirect in any browser language; focus is never hidden behind the header, the bar or the banner.
Commit: feat: language suggestion bar and wider regression coverage
```

**Phase 8: scroll-linked motion**

Planned on 2026-12-25, not built. Still no library: GSAP with ScrollTrigger and SplitText measured 48 KB gzip, over the 40 KB limit, and CSS scroll-driven animations work in Chrome 115, Safari 26 and Firefox 159. If older browsers need the continuous line, Motion's `scroll()` (3.9 KB gzip) is the fallback, with Paulo's OK. Ruled out: smooth scroll, WebGL, Rive, springs and FLIP. This phase replaces the hero tabs and the once-per-session draw described in "Motion system".

```text
Goal: Add a scroll-linked process section to Home, below the hero, in EN and ES.
Context: Astro 7 static, Tailwind 4 tokens in src/styles/global.css (@theme static), motion values mirrored in src/lib/motion.ts. HeroStages.astro holds five stages as tabs with StagesLine.astro. No animation library: native CSS scroll-driven animations plus a small script. Copy comes from docs/copy.md; do not change copy or palette.
Task:
1. Create ProcessSection.astro with one ordered list of the five stages (name and panel text). Its H2 is the existing accessible label. Mount it right below Hero in both locales.
2. From 1024px wide and 640px tall, without reduced motion: sticky panel inside a tall track whose length is one CSS variable, 350svh to start. Left, stage names and the jade line, scrubbed with a view timeline through a transform-only mask, inside @supports. Right, the active description.
3. An IntersectionObserver on five track markers sets the active stage. The old text fades out in 140ms; the new one enters by lines (260ms, 8px, 50ms apart). Cancel running animations on every change. Split lines after document.fonts.ready and again on resize, in an aria-hidden copy.
4. Without scroll timelines, the line moves stage by stage. Below 1024px, each stage fades and rises once on entry, with no pin.
5. Reduce HeroStages to a decorative line with the five names, and remove the tabs and their script. Update docs/copy.md notes to match, not the copy.
6. Replace the "stages" regression group: active stage at each threshold, fast scroll both ways, resize, no JS, reduced motion, CTA above the fold, no overflow.
Rules: animate only transform and opacity; never alter native scroll; no focusable elements inside the pinned panel; no new dependency without asking.
Acceptance: `pnpm check`, `pnpm build` and `pnpm regression` pass; mobile Lighthouse LCP under 2s and CLS 0; INP under 200ms in a throttled trace; extra Home JS under 40 KB gzip (target 3 KB).
Commit: feat: scroll-linked process section
```
