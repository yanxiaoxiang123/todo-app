# Agent Notes for This Repo

This repository is a Vite + React + TypeScript frontend with a Tauri (Rust) backend.
Use the guidance below to stay consistent with existing conventions.

## Build, Lint, Test, Run

Package manager:
- `npm` is implied by the presence of `package-lock.json`.
- `pnpm` is also present (`pnpm-lock.yaml`) if you prefer it, but default to npm.

Frontend (Vite) commands:
- Dev server: `npm run dev`
- Production build: `npm run build` (runs `tsc` then `vite build`)
- Preview build: `npm run preview`
- Lint: `npm run lint`

Tauri commands:
- Dev (desktop shell): `npm run tauri dev`
- Build (desktop shell): `npm run tauri build`

Tests:
- There is no JS/TS test runner configured (no `test` script).
- Rust tests can be run from `src-tauri`:
  - All tests: `cargo test`
  - Single test: `cargo test <test_name>`

Linting details:
- ESLint is invoked via `eslint . --ext ts,tsx`.
- No explicit eslint config file was found in the repo root.

## Repo Structure

Top-level:
- `src/`: React app source
- `src-tauri/`: Tauri Rust backend
- `index.html`, `vite.config.ts`, `tsconfig.json`

Frontend structure:
- `src/components/`: React components
- `src/components/ui/`: UI primitives (Radix + Tailwind + CVA)
- `src/services/`: storage utilities
- `src/types/`: shared types
- `src/lib/`: helpers (e.g. `cn`)

Backend structure:
- `src-tauri/src/main.rs`: Tauri setup + command registration
- `src-tauri/src/commands.rs`: Rust commands and data I/O

## Code Style: TypeScript + React

Language and formatting:
- TypeScript, `strict: true` in `tsconfig.json`.
- No semicolons; single quotes.
- 2-space indentation.
- Trailing commas in objects/arrays and multiline argument lists.

Imports:
- Prefer `@/` path alias for local imports (`@/*` maps to `src/*`).
- Group imports in this order:
  1. React and hooks
  2. Third-party libs
  3. Local absolute (`@/...`)
  4. Local relative (`./...`)
- Use type-only imports: `import type { Foo } from '@/types/foo'`.

Components:
- Prefer function components (`export function ComponentName(...)`).
- Use PascalCase for components and types; camelCase for variables/functions.
- Define prop types with `interface` directly above the component.
- Use `handleX` naming for event handlers.
- Keep JSX readable with Tailwind utility classes and `cn` for conditional classes.

State and hooks:
- Use `useState` and `useEffect` with explicit types where helpful.
- Store union values as literal unions (e.g. `'all' | 'pending'`).
- Keep side effects contained (e.g. load state in `useEffect`).

Styling:
- Tailwind CSS is used throughout.
- Dark mode uses the `class` strategy (`document.documentElement.classList.toggle('dark')`).
- Prefer `cn(...)` from `src/lib/utils.ts` for conditional class composition.

UI primitives:
- UI components in `src/components/ui/` use Radix + CVA patterns.
- Variants are defined via `class-variance-authority` and exposed as `buttonVariants`, etc.
- `asChild` and `Slot` patterns are used for flexible composition.

Types:
- Shared domain types live in `src/types/`.
- Favor explicit `interface`/`type` definitions for app data (`Todo`, `Project`).
- Avoid `any`; use `Partial<T>` for update helpers.

Error handling (frontend):
- Storage helpers use `try/catch` with safe fallbacks (e.g. `getTodos()` returns `[]`).
- Prefer safe defaults and return early on invalid input.

## Code Style: Rust (Tauri)

General Rust style:
- Standard Rust formatting (4 spaces, rustfmt conventions).
- `snake_case` for functions and fields; `PascalCase` for types.

Tauri commands:
- Commands use `#[tauri::command]` and return `Result<T, String>`.
- Errors are converted to strings via `map_err(|e| e.to_string())`.

Data I/O:
- Data is stored as JSON in `src-tauri/data/todos.json`.
- Use `serde` derives for serialization.
- When writing files, ensure parent directories exist.

## Conventions and Patterns Observed

Naming:
- Props interfaces end with `Props` (e.g. `TodoItemProps`).
- Constants are `UPPER_SNAKE_CASE` (e.g. `STORAGE_KEY`).

Date handling:
- ISO strings in storage and UI comparisons (`new Date(...)`).
- UI uses locale formatting for display.

Local storage:
- Read-modify-write pattern in `src/services/storage.ts`.
- Always update `updatedAt` on mutations.

## Cursor/Copilot Rules

- No Cursor rules found in `.cursor/rules/` or `.cursorrules`.
- No GitHub Copilot instructions found at `.github/copilot-instructions.md`.

## What to Do When Adding New Code

- Keep components small; extract UI primitives to `src/components/ui/` when reused.
- Use `cn` for class merging instead of manual string building.
- Maintain tailwind class consistency (rounded-xl, subtle shadows, etc.).
- Keep new storage logic in `src/services/` and data types in `src/types/`.
- Update Tauri command list in `src-tauri/src/main.rs` when adding new commands.

## Quick Reference: Common Paths

- React entry: `src/main.tsx`
- App shell: `src/App.tsx`
- Tailwind config: `tailwind.config.js`
- Vite config: `vite.config.ts`
- Tauri main: `src-tauri/src/main.rs`
- Tauri commands: `src-tauri/src/commands.rs`
