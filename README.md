# Engineer Field Notes

Engineer Field Notes is a 16-week interview preparation platform for experienced C# and .NET engineers preparing for senior software engineering roles. The foundation provides an e-ink dashboard and a browsable Learn curriculum with 32 subjects across eight domains, and a 16-week interview roadmap.

## Stack

React and React Router run the client application. Vite builds and serves it, strict TypeScript checks the source and tests, and CSS Modules scope component styles. PostCSS compiles the shared responsive breakpoint. Vitest, React Testing Library, and jsdom run behavior tests.

## Local development

Use Node.js 22.12+ on the 22.x line or a newer Node version supported by Vite, and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run the production build and test suite with:

```sh
npm run build
npm run test -- --run
```

Run `npm test` for watch mode. A static host serving the production build should rewrite client routes to `index.html` so deep links load correctly.

## Project layout

- `src/app` composes the shell and defines routes.
- `src/components` holds shared layout and UI components.
- `src/features` holds feature pages and will own feature-specific logic.
- `src/content` stores curriculum and lesson data and reserves space for questions.
- `src/hooks`, `src/lib`, and `src/types` hold shared hooks, validation logic, and TypeScript models as needed.
- `src/styles` holds global rules, visual tokens, and the responsive breakpoint.
- `tests` exercises the app through its routes and semantic UI.

See the [architecture overview](docs/architecture/overview.md) for boundaries and the [product requirements](docs/requirements/product-requirements.md) for scope and roadmap.
