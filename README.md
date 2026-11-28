# Engineer Field Notes

Engineer Field Notes is a 16-week senior software engineering interview preparation app for experienced C# and .NET engineers. It brings a structured curriculum, interactive lessons, and a preparation dashboard into a responsive, notebook-style interface with light and dark e-ink themes.

## What you can use today

- **Dashboard.** Set a preparation start date to see your current roadmap week, technical focus, and recommended published lesson. See how many subjects you’ve started and lessons you’ve completed.
- **Learn.** Browse 8 engineering domains, 32 subjects, and 33 published lessons. Every subject has at least one introductory lesson. Subject pages show learning objectives, prerequisites, and related roadmap weeks.
- **Lesson reader.** Study diagrams and worked examples, copy C# snippets, answer knowledge checks, reveal exercise solutions, and mark lessons complete.

Practice, Review, Interview, and Journal are currently placeholder pages. The published lessons provide introductory coverage. Several curriculum objectives still need dedicated instruction and practice.

## Quick start

Use Node.js **22.12 or later on the 22.x line**, or **Node.js 24.x**, with npm. Clone this repository using an account with access.

```sh
git clone https://github.com/seonglinchua/engineer-field-notes.git
cd engineer-field-notes
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173`. The app runs entirely in the browser and requires no environment variables, external API keys, or backend setup.

## Study workflow

1. Set your preparation start date on **Dashboard**, or open the roadmap from **Learn** to explore without a schedule.
2. Choose a domain and subject, then open a published lesson. Use its contents links to jump to a diagram, worked example, or knowledge check.
3. Select **Mark complete** after finishing. Return to **Dashboard** to see your saved counts.

The browser saves your start date, theme choice, and lesson starts and completions for the current site origin. Clearing site data removes these records. A different browser, device, or deployment URL has its own records. Knowledge-check answers reset when you leave a lesson. Review items and study time show **Not tracked**, while mastery and interview readiness show **Not assessed**.

## Development and verification

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the dependencies recorded in the lockfile. |
| `npm run dev` | Start the Vite development server. |
| `npm test` | Run Vitest in watch mode. |
| `npm run test -- --run` | Run the automated suite once. |
| `npm run build` | Run strict TypeScript checks and generate static assets in `dist/`. |
| `npx vite preview` | Serve a completed production build locally for inspection. |

The automated suite uses Vitest and React Testing Library. Playwright is available for browser checks. Install its Chromium binary with `npx playwright install chromium` if needed.

### Project layout

| Path | Responsibility |
| --- | --- |
| `src/app/` | Application composition and client routes |
| `src/components/` | Shared layout, UI, and theme controls |
| `src/features/` | Dashboard, Learn, and the other section pages |
| `src/content/curriculum/` | Domains, subjects, and the structured 16-week roadmap |
| `src/content/lessons/` | Lesson catalog, authored content, and diagrams |
| `src/lib/` and `src/types/` | Validation, lesson progress storage, and TypeScript models |
| `src/styles/` and `public/` | Design tokens, global styles, and static assets |
| `tests/` | Curriculum validation, route behavior, lesson interactions, and dashboard tests |

### Contributing

Follow [AGENTS.md](AGENTS.md) for repository conventions. For lesson changes, use stable IDs, validate subject and objective references, and verify runnable examples against their expected output. Run the tests and production build before submitting a change. The [architecture overview](docs/architecture/overview.md) documents the lesson schema and publication rules. The [product requirements](docs/requirements/product-requirements.md) describe scope and remaining work.

## Deployment

Run `npm run build` and serve `dist/` over HTTPS. For root deployments, configure the host to serve `index.html` for client routes such as `/learn/subjects/programming`, while serving build assets directly. Verify that a lesson URL opens directly and survives refresh.

The [GitHub Pages workflow](.github/workflows/deploy-pages.yml) runs on pushes to `main` and can be started manually from Actions. It runs the tests, builds under the repository’s URL prefix, and publishes `dist/`. The Pages build uses hash routing so direct lesson links and refreshes work on a static host. The project site is [Engineer Field Notes on GitHub Pages](https://seonglinchua.github.io/engineer-field-notes/).

To preview the Pages build locally, run:

```sh
npm run build -- --mode pages --base /engineer-field-notes/
npx vite preview --mode pages --base /engineer-field-notes/
```

Open the preview URL with the `/engineer-field-notes/` path. Reload a lesson and follow a roadmap week or lesson section link to verify routing.
