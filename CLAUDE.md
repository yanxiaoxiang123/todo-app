# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A lightweight desktop todo application built with Tauri 2.0 (Rust backend + React/TypeScript frontend). Features include:

- Todo management with priorities, due dates, tags, and projects
- Filtering views: all, pending, overdue, today, tomorrow, week, archived
- Sorting: by due date, priority, or creation date
- Pinning and archiving functionality
- Completion statistics tracking
- Dark/light theme support
- Local JSON file storage (synced with localStorage fallback)

## Commands

```bash
# Frontend development
pnpm dev              # Start Vite dev server
pnpm build            # Build for production (TypeScript + Vite)
pnpm lint             # Run ESLint
pnpm preview          # Preview production build

# Desktop app (Tauri)
pnpm tauri dev        # Run desktop app in dev mode
pnpm tauri build      # Build production desktop app
```

## Architecture

### Frontend (`src/`)

- **App.tsx**: Main application component (refactored to use sub-components)
- **components/**
  - `TodoList.tsx`: Memoized todo list rendering
  - `TodoItem.tsx`: Memoized individual todo display
  - `Header.tsx`: Quick add and filter title
  - `WindowControls.tsx`: Window minimize/maximize/close buttons
  - `TodoForm.tsx`: Todo creation/editing dialog
  - `Sidebar.tsx`: Navigation and statistics
  - `ui/`: Radix UI-based reusable components
- **hooks/**
  - `useTodoStore.ts`: React reducer-based state management
  - `useTodoView.ts`: Computes filtered/sorted todos and statistics
  - `useWindowControls.ts`: Window control actions (minimize, maximize, close)
  - `useWindowDrag.ts`: Window drag handling
  - `useDebounce.ts`: Debounce utility hook
- **services/**
  - `storage.ts`: Todos persistence with simplified CRUD operations
  - `projects.ts`: Projects persistence
  - `reminders.ts`: Notification scheduling
- **lib/**
  - `utils.ts`: cn() utility (clsx + tailwind-merge)
  - `date.ts`: Date helpers
  - `todo-filter.ts`: Todo filtering and sorting logic
  - `i18n.ts`: Internationalization

### Backend (`src-tauri/src/`)

- **commands.rs**: Tauri commands for persistence and window control

### Data Flow

1. App.tsx manages state via `useTodoStore` and local state
2. CRUD operations use `addTodoToList`, `updateTodoInList`, `toggleTodoInList`, `deleteTodoFromList`
3. `saveTodos` persists to Tauri backend with localStorage fallback
4. `useTodoView` computes filtered/sorted lists using `lib/todo-filter.ts`
5. Components use `React.memo` for render optimization

## Key Patterns

- **State**: React useReducer + local state, immutable patterns throughout
- **Component Architecture**: Small, focused components with memo optimization
- **Persistence**: Dual-layer (Tauri backend + localStorage fallback)
- **Performance**: `React.memo`, `useMemo` for expensive computations
- **Styling**: Tailwind CSS with `cn()` utility
- **UI**: Radix UI primitives with wrapper components
