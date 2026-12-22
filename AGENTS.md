# AGENTS.md

Guidance for AI coding agents working in `minimal-portfolio` — a bilingual (EN/ES) minimalist personal portfolio & printable resume built with Astro 5 and deployed to GitHub Pages (`https://enmanuelalx.com`).

## Stack & Tooling

- **Framework**: Astro `^5.12.3` (static output, `<ClientRouter />` View Transitions, Content Layer API, `sharp` image service)
- **Styling**: Tailwind CSS `^4.1.11` via `@tailwindcss/vite` + `@tailwindcss/typography` (`src/styles/global.css`), plus `light-dark()` CSS custom properties (`public/css/variables.css`) and scoped `<style>` blocks in `.astro` components
- **Language & Type Checking**: TypeScript `^5.4.5` (`astro/tsconfigs/strict`) + `@astrojs/check`
- **Command Palette**: `hotkeypad` `^1.0.2`
- **Fonts**: `@fontsource-variable/inter` (headings) and `@fontsource-variable/jetbrains-mono` (body)
- **SEO**: `@astrojs/sitemap`, `astro-robots-txt`, dynamic canonical / `hreflang` (`en`, `es`, `x-default`), Open Graph & Twitter Card tags
- **Package Manager**: `pnpm` (`packageManager: pnpm@8.15.8`)
- **Testing / Linting / Formatting**: None currently configured

## Commands

| Command | Action |
| --- | --- |
| `pnpm dev` / `pnpm start` | Start local Astro dev server (`localhost:4321`) |
| `pnpm exec astro check` | Run Astro Content Layer sync and TypeScript diagnostics |
| `pnpm build` | Run `astro check && astro build` (type-check + static build to `dist/`) |
| `pnpm preview` | Preview built `dist/` output locally |
| `pnpm astro` | Run Astro CLI directly |
| `codegraph status .` | Check CodeGraph index status |
| `codegraph sync .` | Incrementally update `.codegraph/` after file edits |

## Deployment (CI/CD)

- Workflow: `.github/workflows/deploy.yml`
- Trigger: `push` to `main`
- Builds with `SITE_URL=https://enmanuelalx.com` (`pnpm install --frozen-lockfile && pnpm build`) and publishes `dist/` to the `gh-pages` branch.
- `public/CNAME` sets the custom domain; `public/.nojekyll` disables Jekyll processing on GitHub Pages.
- Never commit `dist/`, `.astro/`, or `.codegraph/`.

## Architecture & Directory Map

Zero frontend JS framework integrations (no React/Vue/Svelte) — pure `.astro` components, CSS, and small client scripts.

```text
.
├── astro.config.mjs               # Vite Tailwind v4 plugin, i18n (en/es), sitemap, robotsTxt, sharp
├── tsconfig.json                  # Strict Astro TS + path aliases (@/*, @icons/*)
├── public/
│   ├── CNAME & .nojekyll          # GitHub Pages custom domain & static serving
│   ├── css/variables.css          # color-scheme & light-dark() theme tokens (:root, :root #hotkeypad, @media print)
│   ├── me.webp                    # Profile avatar referenced by cv/*.json
│   └── favicon* / site.webmanifest
└── src/
    ├── content.config.ts          # Astro 5 Content Layer config (glob loaders + Zod schemas + TS types)
    ├── pages/
    │   ├── index.astro            # EN route (/) -> <ResumePage />
    │   └── es/index.astro         # ES route (/es) -> <ResumePage />
    ├── layouts/
    │   └── Layout.astro           # HTML shell, color-scheme FOUC script, SEO/canonical/hreflang, <ClientRouter />, fonts, global & print CSS
    ├── styles/
    │   └── global.css             # Tailwind v4 entry + @custom-variant dark bound to meta[name="color-scheme"]
    ├── utils/
    │   ├── theme.ts               # Shared two-state color-scheme toggle & cross-tab storage sync
    │   └── date.ts                # Locale-aware UTC date formatter (Intl.DateTimeFormat) & ISO helper
    ├── components/
    │   ├── ResumePage.astro       # Loads locale-filtered content collections in parallel & renders sections in order
    │   ├── Section.astro          # Max-width 700px centered wrapper with optional <h2>
    │   ├── KeyboardManager.astro  # HotKeyPad command palette, semantic trigger buttons, keyboard shortcuts (ctrl+P/I/B)
    │   ├── ToggleTheme.astro      # Accessible dual-state sun/moon toggle driven by color-scheme CSS branching
    │   └── sections/              # Rendered in order: Hero, About, Experience, Education, Projects, Certificates, Skills, SoftSkills
    ├── content/
    │   ├── cv/{en,es}.json        # Data collection loaded via glob('*.json') -> ids 'en', 'es'
    │   ├── summary/{en,es}.md     # Markdown collection loaded via glob('*.md') -> ids 'en', 'es'
    │   ├── works/{en,es}/*.md     # Markdown collection loaded via glob('**/*.md') -> ids 'en/*', 'es/*'
    │   └── projects/{en,es}/*.md  # Markdown collection loaded via glob('**/*.md') -> ids 'en/*', 'es/*'
    ├── i18n/
    │   ├── ui.ts                  # Locale list, defaultLang ('en'), UI translation dictionary
    │   └── utils.ts               # getLangFromUrl(url), useTranslations(lang)
    └── icons/
        ├── KeyboardIcons.ts       # Inline SVG string map for HotKeyPad actions
        └── *.astro                # Decorative SVG components (aria-hidden="true"; active: GitHub, LinkedIn, Mail, WorldMap, Language)
```

## Content Collections & i18n Conventions

- **Routing**: `defaultLocale: 'en'` at `/`, Spanish at `/es` (`prefixDefaultLocale: false`). `getLangFromUrl()` reads the first pathname segment and falls back to `'en'`.
- **Locale Parity Rule**: Whenever content or UI copy changes, update **both** locales:
  - `src/content/cv/en.json` ↔ `src/content/cv/es.json`
  - `src/content/summary/en.md` ↔ `src/content/summary/es.md`
  - `src/content/works/en/<slug>.md` ↔ `src/content/works/es/<slug>.md`
  - `src/content/projects/en/<slug>.md` ↔ `src/content/projects/es/<slug>.md`
  - `src/i18n/ui.ts` (`ui.en` ↔ `ui.es`)
- **Schema Notes (`src/content.config.ts`)**:
  - Uses Astro 5 Content Layer (`glob()` loaders from `astro/loaders`).
  - `cv` JSON dates use `z.string().date()` (`"YYYY-MM-DD"`).
  - `works` Markdown frontmatter dates use `z.date()` (unquoted `YYYY-MM-DD` in YAML; blank `endDate:` becomes `null`).
  - `summary` has an empty frontmatter schema (`z.object({})`); body is rendered via `render(summary)`.
  - `src/content/README.md` is partially outdated — treat `src/content.config.ts` as the source of truth.
- **Dates**: Always format via `formatMonthYear` / `toIsoDate` in `src/utils/date.ts` (uses `Intl.DateTimeFormat` with `timeZone: 'UTC'` to avoid off-by-one-month shifts across time zones).
- **Adding a Social Network**: Register the icon in **both** `SOCIAL_ICONS` (`src/components/sections/Hero.astro`) and `ICONS` (`src/icons/KeyboardIcons.ts`).

## Styling, Theming & Print Conventions

- **Styling layers**:
  1. Design tokens in `public/css/variables.css` (`color-scheme: light dark` on `:root`, mapped to `<meta name="color-scheme">` via `:has()`, using `light-dark()` with `@media (prefers-color-scheme: dark)` fallback).
  2. Component-scoped `<style>` blocks consuming `var(--...)` tokens (primary styling pattern).
  3. Global styles in `src/layouts/Layout.astro` + Tailwind v4 utilities/typography (`src/styles/global.css`, where `@custom-variant dark` binds `dark:prose-invert` to `<meta name="color-scheme">` and excludes `@media print`).
- **Dark Mode**: Controlled via `<meta name="color-scheme">` (`light dark` | `light` | `dark`) persisted in `localStorage['color-scheme']` (migrating legacy `'theme'`). Two-state toggle in `src/utils/theme.ts` removes the stored override when reverting to the system preference, syncs across tabs (`storage` event), and re-applies on `astro:after-swap`.
- **Print Resume**: `.print` (hidden on screen, shown in `@media print`) and `.no-print` (hidden in `@media print`) live in `src/layouts/Layout.astro`. `@media print` forces `:root { color-scheme: light !important; }` in CSS so dark mode is preserved after printing without JS mutations.

## Remaining Backlog

Items intentionally left for future cleanup/content passes:

- **Dead / stale files & configs**:
  - `tailwind.config.js` is a leftover Tailwind v3 config unused by Tailwind v4.
  - `tsconfig.json` includes a stale `"@cv/*": ["src/data/*"]` alias.
  - `src/icons/` contains 16 unused `.astro` icon files; `examen_ingreso.md` is an empty accidentally committed file; `.gitignore` has a duplicate `.astro/` entry.
  - `.github/workflows/deploy.yml` uses older action versions (`checkout@v2`, `pnpm/action-setup@v2` with `version: latest`, `setup-node@v3`).
- **Content drift**: Minor EN/ES discrepancies exist in `works/en/{789.mx,jamit}.md` (Spanish job titles), `projects/{en,es}/weather.md` (mismatched names/repos/highlights), and `cv/{en,es}.json` (minor typos/`"IA"` in EN).
