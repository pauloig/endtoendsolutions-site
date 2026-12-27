# End to End Solutions — progress

Log for continuing between sessions. Closed phases live in `docs/avance-fase*.md`: [phases 0 to 8 and launch](avance-fase-8.md), up to 2026-12-26.

## Current state

- Live in production at `endtoendsolutions.dev` behind `../edge-proxy`; last commit confirmed live: `79ef646` (deployed 2026-12-26), with GA4 on.
- Redesign Phase 1 (new copy and SEO basics) is done and pushed to `main` (`63aaf32`). Verified: `pnpm check` 0 errors, 7 pages, `pnpm regression` 145/145, Docker image serves every route with 200.
- Built: Home, About, Privacy (EN + ES), 404, consent-gated GA4, Web3Forms contact form with topic choice, light/dark theme, sitemap, JSON-LD.
- One `[PLACEHOLDER]` marker remains: legal review.
- Redesign plan in `docs/redesign-plan.md`, copy in `docs/copy.md`. Phase 0 is done and pushed (`6ab8bdc`).
- Redesign Phase 2 (LinkedIn) is closed on the drafting side: text in `docs/linkedin.md`, not pasted into the profile yet.
- Redesign Phase 3 (palette, Plex Sans, motion foundation) is done and pushed to `main`.
- Redesign Phase 4 (Neura microsite) is done and pushed to `main`.
- Redesign Phase 5 (Home redesign) is done and pushed to `main`.
- Redesign Phase 7 (launch checks) is done and pushed to `main` (`6eaf453`).
- Redesign Phase 6 (Work) is done and pushed to `main`. All redesign phases are now built.
- Redesign Phase 8, parts 1 to 6 (process section, hero, About, Work, the Neura case with screenshots and every Home section) are done and merged to `main` (`f78f0cf`). Its limits are met: mobile LCP under 1 s, CLS 0, INP under 100 ms.
- Next: the manual checks after the deploy (see Pending).

## Pending

**Paulo (content and decisions)**
- Legal review of the privacy policy and the cookie banner text, including the short phone version: it no longer names Google Analytics or says that nothing is set until you accept. Include the draft in `docs/privacy-legal-review.md` (server logs, providers, withdrawing consent).
- Final hand-drawn brand assets (OG image, favicon, logo) to replace the generated placeholders.

- Paste `docs/linkedin.md` into LinkedIn (EN main profile, ES second language).

**Claude (technical, when approved)**
- Limit the server logs: `edge-proxy` and this site have no rotation, so visitor IPs are kept without end (517,139 lines in the proxy since 2026-10-06). The policy cannot state a period until this is set.
- Publish the three texts of `docs/privacy-legal-review.md` after the legal review.
- `edge-proxy`: after the next renewal (due around 2027-02-04), check that `endtoendsolutions.dev` serves the new certificate, then delete `live/endtoendsolutions.dev.manual-2026-10`.
- More Work cases when Paulo has them; each one is a page plus an entry in `WorkList.astro`.
- `pnpm audit`: 1 high (`http-cache-semantics` ≤4.2.0 via astro, dev-server only, absent from `dist/`); recheck after upgrading Astro.
- Raise the pinned base images in the `Dockerfile` from time to time: security patches no longer arrive on a rebuild.

# Entries

The most recent goes on top.

## 2026-12-27 · Privacy: browser preferences

- New policy section in both languages for `e2e_theme` and `e2e_lang_hint`; date moved to 2026-12-27. `e2e_line_drawn` is not listed: the code no longer writes it (removed in `94a4298`).
- Drafted, not published: server logs, providers (DigitalOcean, Zoho) and withdrawing consent, with questions for the lawyer.
- Found: the server logs have no limit (see Pending).
- Files: `src/lib/privacy-policy.ts`, `docs/privacy-legal-review.md`, `docs/avance.md`, `docs/especificacion.md`.
- Next: push and deploy with Paulo's OK, then the log limit.

## 2026-12-26 · Search Console live

- Paulo verified the site and submitted `sitemap-index.xml`: status "Correcto", 12 pages found. The first "No se ha podido obtener" cleared by itself; the server logs already showed Googlebot reading both files with 200.
- Files: `docs/avance.md`.
- Paulo also tested the contact form and the Neura early-access form in both languages.
- Validators (Paulo): schema.org gives 0 errors and 0 warnings on `/` and `/neura/`. Google's Rich Results Test crawls `/` fine and finds no rich result, which is expected: its types have none. `/neura/` was not run there; an error for missing `offers` or ratings would be expected too, and is not a fault.
- Next: LinkedIn, the legal review and the final brand assets.

## 2026-12-26 · Google Analytics live

- `PUBLIC_GA_MEASUREMENT_ID=G-J9606LPQRZ` in the server `.env`, image rebuilt at `79ef646`. No code changed. Rollback image, without Analytics: `endtoendsolutions/site:rollback-86fb886`.
- Google's wizard offers a Tag Manager snippet (`GTM-KX2FWDJR`). It must not be installed: it would count visits twice and skip the consent banner.
- Verified live in headless Chrome, `/` and `/es/`: no Google request before the choice; on accept, `gtag/js` 200 and `page_view` 204, nothing blocked by the CSP; on reject (`/`), no request. All 12 routes answer 200 and carry the ID.
- Files: `docs/avance.md`.
- Next: the rest of Paulo's manual checks.
