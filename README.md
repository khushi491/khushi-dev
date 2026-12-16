# DICE — Khushi Parmar

Next.js App Router portfolio with a static export, React Three Fiber, procedural marble, local fonts and a browser-only agent simulation. No secrets, database or remote AI service required.

## Local development

Use Node 22.23 or later in the Node 22 line and npm. Run `npm ci`, then `npm run dev`. Open http://localhost:3000.

## Editorial configuration

- Edit links, jobs, skills, projects and six destinations in lib/data.ts. Use empty strings to hide unavailable contacts. Keep the IDs in pip order. Project slugs generate static routes. Optional repo and demo URLs enable external links.
- Update biography, event list and archive in app/page.tsx. Verify Governsai details, personal attribution for TrialFinder and Grant Advisor, and project release status before adding claims. No event photos or external textures are required.
- public/resume/Khushi-Parmar.pdf is a short portfolio edition. Replace it with an approved public PDF or regenerate with Chrome installed using `node --experimental-strip-types tests/resume.mjs`. Review the resulting document before distribution.
- The AI Lab uses sample data only. The approval step changes local UI state. It never writes to a real service.

## Checks and deployment

Run `npm run lint`, `npm run typecheck` and `npm run build`. Serve the exported directory with `python3 -m http.server 3177 --bind 127.0.0.1 -d out`. In a second terminal run `node tests/check.mjs` with Google Chrome installed. Test real mobile GPUs separately. The browser check writes a desktop capture to /private/tmp on macOS.

Deploy the contents of out/ to a static host at the domain root with directory indexes enabled. On Vercel use npm ci, npm run build and output directory out. Keep the generated _next assets with the HTML and configure 404.html for missing paths. Check the PDF download, project deep links and contact links on the final domain.
