# Job Aggregator Implementation Plan (Phase 1 & 2)

This plan outlines the steps to initialize the Next.js TypeScript project, integrate Tailwind CSS, define the database schema and mock seeding script, and construct the interactive dashboard interface.

---

## User Review Required

> [!IMPORTANT]
> The database schema requires table creation on your Supabase instance. We will provide an SQL migration file (`schema.sql`) in the repository root, which you can run directly in the Supabase SQL Editor. We will also write a Node-based seed script (`seed.js`) to insert mock data using standard Supabase REST queries (or local JSON representation for instant dashboard preview if the database is not immediately online).

---

## Open Questions

> [!NOTE]
> Since we want a robust offline-first fallback for testing, should we configure the Next.js dashboard to fallback to the local mock JSON data if `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are not set? This will allow immediate local testing without needing Supabase setup.

---

## Proposed Changes

### Project Initialization

We will bootstrap the Next.js App Router project in the root of the workspace.

#### [NEW] [schema.sql](file:///c:/VS_Code_Repositories/attempt%232/schema.sql)
An SQL script defining the tables, indexes, and full-text search capability.

#### [NEW] [mock_data.json](file:///c:/VS_Code_Repositories/attempt%232/src/data/mock_data.json)
JSON data storing mock Philippine job postings (LinkedIn, Indeed, JobStreet, Reddit) with salary fields, experience levels, and tags.

#### [NEW] [supabaseClient.ts](file:///c:/VS_Code_Repositories/attempt%232/src/lib/supabaseClient.ts)
A helper to initialize the Supabase client, with automatic fallback to mock JSON if credentials are empty.

---

### UI Components

#### [NEW] [JobCard.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/components/JobCard.tsx)
The Tailwind-styled JobCard component featuring tags, platform styling, and external redirection.

#### [NEW] [FilterSidebar.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/components/FilterSidebar.tsx)
The sidebar containing filter checkboxes for location type, salary disclosed, and experience levels.

#### [NEW] [SearchBar.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/components/SearchBar.tsx)
Search field supporting keyword search and quick-select tags (e.g. "React", "BGC", "Fresh Graduate").

#### [MODIFY] [page.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/app/page.tsx)
The main dashboard page composing the SearchBar, FilterSidebar, and JobGrid.

#### [MODIFY] [globals.css](file:///c:/VS_Code_Repositories/attempt%232/src/app/globals.css)
Customizing global CSS variables for dark-mode and custom gradients.

---

## Verification Plan

### Automated/Local Checks
- Run `npm run build` to verify there are no compilation/TypeScript errors.
- Run `npm run dev` to launch the dev server and verify local functionality.

### Manual Verification
- Check responsiveness on mobile, tablet, and desktop viewports.
- Verify searching for keywords filters matching results.
- Verify toggle inputs (e.g., checking "Fresh Graduate Friendly" filter correctly filters out non-entry-level listings).
