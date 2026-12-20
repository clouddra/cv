# Yun Long Chong — CV

Human-editable web CV built with Vite, React, and TypeScript, with deterministic A4 pagination and Playwright PDF generation.

## Editing Your CV

- **Content:** Edit `src/data/resume.ts` to add or update roles, bullets, skills, or education.
- **Visual tokens (colors, margins, typography):** Edit `src/styles/tokens.css`.
- **Layout & print rules:** Edit `src/styles/resume.css` and components under `src/components/`.

## Local Commands

```bash
npm install
npm run dev                  # Live preview with A4 page guides
npm test                     # Run data, block, and pagination tests
npm run build                # Typecheck and build static site into dist/
npm run pdf                  # Generate dist/cv.pdf and verify overflow + ATS order
npm run pdf -- --screenshots # Also export .playwright-artifacts/page-*.png
```

## Deployment

`.github/workflows/deploy.yml` runs tests, builds the static site, generates `dist/cv.pdf` via Playwright Chromium, and deploys `dist/` to GitHub Pages (both the live HTML view and downloadable PDF).
