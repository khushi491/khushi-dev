# DICE — Khushi Parmar

Next.js App Router portfolio with a static export, React Three Fiber, procedural marble, local fonts and a browser-only agent simulation. No secrets, database or remote AI service required.

## Local development

Use Node 22.23 or later in the Node 22 line and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000.

## Editorial configuration

- Edit links, jobs, skills, projects and six destinations in lib/data.ts. Use empty strings to hide unavailable contacts. Keep the IDs in pip order. Project slugs generate static routes. Optional repo and demo URLs enable external links.
- Update biography and archive in app/page.tsx, events in lib/data.ts and technology mappings in components/Network.tsx. Keep the project order in sync with event and technology references. Verify Governsai details before adding a role or dates.
- public/resume/Khushi-Parmar.pdf is a short portfolio edition. Replace it with an approved public PDF or regenerate with Chrome installed using `node --experimental-strip-types tests/resume.mjs`. Review the resulting document before distribution.
- The AI Lab uses four sample scenarios from lib/lab.ts. The approval step changes local UI state. It never writes to a real service.

## Checks and deployment

Run `npm run lint`, `npm run typecheck` and `npm run build`. Serve the exported directory with `python3 -m http.server 3177 --bind 127.0.0.1 -d out`. In a second terminal run `node tests/check.mjs` with Google Chrome installed. Test real mobile GPUs separately. The browser check writes a desktop capture to /private/tmp on macOS.

Deploy the contents of out/ to a static host at the domain root with directory indexes enabled. On Vercel use npm ci, npm run build and output directory out. Keep the generated _next assets with the HTML and configure 404.html for missing paths. Check the PDF download, project deep links and contact links on the final domain.

## Visual assets and QA

The ArcPay capture comes from the test-wallet demo. TrialFinder and the grant advisor use public demo captures. The FreightClaw comparison and VitalSense chart are illustrative simulations. Add only approved event imagery. The portfolio ships its baked procedural texture at public/marble.webp. Regenerate with `node scripts/marble.mjs` using sharp installed alongside Next.js.

With the local export running on port 3177, use Chrome and run `node tests/opening.mjs`, `node tests/dice.mjs`, `node tests/check.mjs`, and `node tests/portfolio.mjs` individually. The last test covers responsive layouts, navigation history, skill mappings, approvals, denial, image zoom, project pages and the résumé. Run `node --experimental-transform-types tests/tumble.mjs` for the independent motion checks.

Run `node tests/story.mjs` against the same export for desktop and mobile section captures, gallery navigation, case-study return, approval animation and the closing dice. Cross-document image transitions use native View Transitions where supported. Smaller screens and reduced-motion layouts retain the vertical project list.

To add verified event photography, place optimized originals under `public/achievements/`. In `lib/data.ts`, set the matching event's `post` to the original public URL and `photos` to an array of objects with a root-relative `src` and descriptive `alt`. The first image opens the full gallery. Keep project captures separate from event photography.
