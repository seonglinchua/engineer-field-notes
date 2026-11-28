# Architecture overview

Engineer Field Notes is a client-side React application for senior C# and .NET interview preparation. Vite serves the app locally and produces static assets in `dist/`. React Router owns URL matching and renders every route inside the shared shell, including the fallback for unknown URLs.

## Boundaries

- `src/main.tsx` mounts the app and loads global CSS.
- `src/app` defines the route tree and composes the application shell.
- `src/components/layout` owns the header, primary navigation, and main landmark. `src/components/ui` holds reusable presentation components.
- `src/features` owns feature pages and will own feature-specific business logic in plain TypeScript modules.
- `src/content` stores curriculum and lesson data and reserves a directory for question data. Type definitions live in `src/types` and the prerequisite cycle checker lives in `src/lib`.
- `src/styles` defines global styles and design tokens. CSS Modules own component styles. The desktop media query lives in `breakpoints.css` and PostCSS expands it at build time.
- `tests` renders the production route tree with an in-memory router and checks the UI through accessible landmarks and user-visible behavior.

Keep dependencies directed from app composition to features and shared components. Extract shared code when multiple features need it. Record architectural decisions in `docs/decisions` as they arise.

## Curriculum model

`EngineeringDomain` groups subjects by stable ID. An `EngineeringSubject` carries that domain ID, a title and description, observable `LearningObjective` statements, prerequisite subject IDs, a `DifficultyLevel`, estimated hours, interview priority, and roadmap weeks. Priority distinguishes core, high, and role-dependent interview topics. A `SubjectPrerequisite` points to a subject ID. The prerequisite graph must remain acyclic.

A `LearningPath` contains ordered `StudyWeek` entries. Each week references subject IDs. The subject’s roadmap weeks are derived from that schedule, so week-to-subject and subject-to-week links share a source. The Learn feature reads the data and renders the domain, subject, and roadmap routes without tracking study progress.

Lessons have their own stable identity and reference `EngineeringSubject.id` through a `subjectId` field. Quizzes, coding challenges, and assessments can use the same reference. Keep IDs stable when titles change and validate that every content reference resolves to a registered subject.

## Lesson engine

The schema in `src/types/lesson.ts` defines stable lesson and objective IDs, the owning curriculum subject, prerequisite knowledge and optional prerequisite subject IDs, difficulty, a minute range, content version, and publication status. The ordered `LessonSection` union represents explanation, diagrams, examples, enterprise context, misconceptions, interview prompts, exercise, knowledge checks, takeaways, and resources. The reader renders these alongside the objective and prerequisite lists. Interactive answers and reveal state live only in the mounted lesson.

To add a lesson, export data that satisfies `Lesson` from `src/content/lessons` and register it in that directory’s `index.ts`. Use a unique slug, reference existing subject IDs, and link every knowledge check to a lesson objective. Keep it in draft while developing the content. Set its status to published once all sections and examples are ready, then increment its version when the content changes. Catalog order determines previous and next links among published lessons for a subject. Drafts are hidden from listings and direct lesson routes. The static catalog ships with the frontend, so draft status controls visibility in the Learn interface. Bundled draft data is accessible in the client assets.

The catalog tests use `validateLessons` to check identifiers, references, duration, version, published section coverage, and answer options. Run TypeScript, Vitest, and the production build. For a new or changed lesson, verify topic accuracy and compile each C# example as a separate console program. Compare its output with the expected output and check the rendered reader, including code copy, answer feedback, and solution disclosure.

## Dashboard

The Dashboard feature presents six sections. Preparation owns the date form and schedule status. Today's mission links to a published lesson and displays its subject, duration, and objectives. The roadmap section resolves the active week's subjects and shows their curriculum objectives. Progress, mastery, and interview readiness use separate displays and data boundaries.

The pure selectors in `src/features/dashboard/dashboardSelectors.ts` read the curriculum, roadmap, and lesson catalog. A preparation week starts every seven calendar days from the learner's chosen start date. The target period ends on the last day of week 16. Before the start, after the target period, or without a valid date, the dashboard has no active week. The start date is saved in local storage on the current browser. When saving is blocked, the date applies until the dashboard is left or reloaded.

The mission prefers the first published lesson for a subject in the current week, in roadmap subject order. It falls back to the first published lesson with a valid subject in the catalog. Without a published lesson, it links to the curriculum. Recommendation does not indicate prior activity.

Lesson progress uses browser-local storage. The v1 key includes the stable lesson ID and content version. A record stores the first-open timestamp and an optional explicit completion timestamp. The dashboard counts distinct subject and lesson IDs against the current published catalog. A revised lesson version starts with a clean record and leaves older records intact. Readable empty storage yields zero; unreadable or invalid records yield Not tracked. Study time and review due counts still need a study-session source and a review scheduler. Knowledge retention requires separate question or review evidence. Domain mastery and interview readiness require explicit assessments of explanation, coding, defect analysis, and engineering judgment. A completion record carries no mastery or readiness status. Until those sources exist, the dashboard displays unavailable statuses and calculates no scores.

The catalog includes an introductory lesson for every curriculum subject. The subject lessons in `src/content/lessons/foundations.ts` share the existing reader and use text-based worked cases and exercises. The first two Programming Fundamentals lessons include runnable C# examples. The catalog coverage test checks that every registered subject has a published lesson.

Every published lesson includes at least one captioned visual. Lesson data can supply ordered timeline steps, a flowchart, labeled comparison panels, or a local illustration with alt text and intrinsic dimensions. Keep the description in the lesson data and explain the relationships in words so color and artwork are optional for understanding.

The shell's theme toggle applies a root theme attribute. Both grayscale e-ink palettes use shared semantic color tokens, including tokens for links and focus. The toggle reads the browser color preference when no explicit choice is saved and keeps the selected palette for the current visit if storage is unavailable.

## Hosting and routing

The standard build uses browser-history routing. The GitHub Pages workflow tests the app, then builds in Pages mode with the repository URL prefix as the asset base. Pages mode uses hash routing, so the static host serves the project entry point when a lesson link is opened or refreshed. Lesson section links use React Router to preserve the section fragment inside the application route. The skip link focuses the main landmark without changing the URL.

Below 40rem, the primary navigation opens from a labeled Menu button and closes when a link is selected or Escape is pressed. Links are always visible in a single row from 40rem and in a sidebar from 48rem. The sidebar navigation stays available while long lessons scroll. Links keep a 44 CSS pixel minimum height, and route changes preserve the app's keyboard focus behavior.

Dashboard and Learn use shared button and status styles. The app serves Latin subsets of Source Serif 4, Inter, and JetBrains Mono locally and uses Lucide outline icons alongside navigation labels. Lesson cards show browser-local state for each current lesson version. The overall progress indicator divides tracked completions by the published lesson count.

Learn search indexes domain titles, subject descriptions, and published lesson titles and summaries. Its query lives in the Learn URL so browser history and shared links can restore results. Lesson breadcrumbs link back to the subject, domain, and Learn overview.
