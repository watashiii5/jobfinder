# PinoyJobAggregator Architecture Blueprint & Technical Design

This document details the system architecture, database schema, filtering logic, frontend components, and step-by-step roadmap for the modern, high-performance job aggregator web application tailored for Filipino job seekers.

---

## 1. System Architecture & Aggregation Strategy

To bypass Vercel's serverless execution limits (typically 10-60 seconds) and minimize scraping IP blocks, the architecture decouples the **Frontend Dashboard** from the **Data Ingestion System**.

```mermaid
graph TD
    A[Scraper Cron Trigger: GitHub Actions / Inngest] --> B(Node.js / Puppeteer Lightweight Scraper)
    B -->|Fetch Job Listings| C[Social & Job APIs: LinkedIn, Reddit, JobStreet]
    B -->|Format & Clean JSON| D[Supabase Database]
    D -->|PostgreSQL Upsert / Deduplication| E[(Supabase PostgreSQL)]
    F[User Browser] -->|Fast Search / Filter API| G[Next.js App on Vercel]
    G -->|Direct Query / PostgREST| E
    F -->|Redirect Click| H[External Job Site e.g. LinkedIn]
```

### Aggregation & Scraping Strategy

1. **Decoupled Cron Triggering (GitHub Actions or Inngest)**:
   - Instead of running scrapers within Vercel Serverless Functions, we utilize **GitHub Actions** or **Inngest** to trigger worker runs. 
   - **GitHub Actions** is free, provides up to 360 minutes of execution time per run, supports Puppeteer/Playwright out of the box, and allows running jobs on cron intervals (e.g., every 6 hours).
2. **Lightweight Puppeteer / Playwright on Serverless (Optional)**:
   - If serverless endpoints are desired for instant ingestion, we can deploy a standalone scraper on **AWS Lambda** (via Serverless Framework or SST) which supports up to 15-minute executions, or use dedicated scraping APIs like **Apify** or **Bright Data** to fetch job HTML and send clean JSON payloads back to our database.
3. **RSS & Platform APIs**:
   - Parse Reddit `/r/phjobs` and `/r/PinoyProgrammer` via JSON feeds.
   - Query LinkedIn search URLs using simple metadata extraction (avoiding heavyweight browser scraping when lightweight fetch requests with proper headers are enough).

---

## 2. Database Schema (Supabase/PostgreSQL)

To handle job deduplication and optimize queries for filtering, we design a clean Postgres schema. Deduplication relies on a combination of a platform-specific identifier and a content-based hash constraint.

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Enum for Location Types
create type location_type_enum as enum ('Remote', 'Hybrid', 'Onsite');

-- Enum for Experience Levels
create type experience_level_enum as enum ('Fresh Graduate / No Experience', 'Mid Level', 'Senior Level', 'Lead / Executive');

-- Jobs Table
create table jobs (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    company text not null,
    company_logo_url text,
    location text not null, -- Specific text (e.g., "Taguig, Metro Manila")
    location_type location_type_enum not null default 'Onsite',
    
    -- Salary Schema (Structured for range filtering)
    salary_min numeric,
    salary_max numeric,
    currency varchar(5) default 'PHP',
    salary_raw text, -- Raw text parsed (e.g., "₱40,000 - ₱60,000 / month")
    is_salary_disclosed boolean default false,
    
    experience_level experience_level_enum not null default 'Mid Level',
    is_fresh_grad_friendly boolean default false,
    
    source_platform varchar(50) not null, -- 'LinkedIn', 'Indeed', 'JobStreet', 'Reddit'
    source_id text not null, -- Platform specific ID (e.g. LinkedIn job ID)
    direct_url text not null,
    
    description_summary text,
    tags text[] default '{}', -- e.g. ['React', 'Node', 'Part-time']
    
    posted_at timestamp with time zone,
    scanned_at timestamp with time zone default now() not null,
    
    -- Generated Column for full-text search (optimized for Philippine locales)
    search_vector tsvector generated always as (
        to_tsvector('english', title || ' ' || company || ' ' || coalesce(description_summary, ''))
    ) stored
);

-- Indices for Fast Querying
create index idx_jobs_search_vector on jobs using gin(search_vector);
create index idx_jobs_posted_at on jobs (posted_at desc);
create index idx_jobs_salary on jobs (salary_min) where is_salary_disclosed = true;
create index idx_jobs_fresh_grad on jobs (is_fresh_grad_friendly) where is_fresh_grad_friendly = true;

-- Deduplication Composite Unique Index
-- This prevents inserting the duplicate job ID from the same platform
create unique index idx_jobs_unique_source on jobs (source_platform, source_id);

-- Soft Deduplication Rule: If same title, company, and location type within the last 7 days, skip
-- We can enforce this on the scraper/upsert layer or via a Postgres Trigger function.
```

### PostgreSQL Upsert Query (Node.js/Supabase client)
```typescript
const { data, error } = await supabase
  .from('jobs')
  .upsert(
    jobPayloads, 
    { onConflict: 'source_platform,source_id', ignoreDuplicates: false }
  );
```

---

## 3. Core Features & Filtering Logic

Queries are built to run extremely fast using Supabase's PostgREST API or Next.js server actions.

### 1. Salary Filtering
* Listings without transparent salaries are filtered by checking `is_salary_disclosed = true`.
* To handle estimates, the scraper parses phrases like `"₱30k - ₱50k"` into numeric equivalents `salary_min = 30000` and `salary_max = 50000`.
* **Query implementation (Supabase JS):**
  ```typescript
  let query = supabase.from('jobs').select('*');
  if (filterDisclosedSalaryOnly) {
    query = query.eq('is_salary_disclosed', true);
  }
  if (minSalarySelected) {
    query = query.gte('salary_min', minSalarySelected);
  }
  ```

### 2. Experience Level Tagging
* Scraper flags `is_fresh_grad_friendly = true` if the description or title contains keywords: `fresh graduate`, `no experience`, `entry level`, `junior`, `0-1 year`, `intern`.
* We show a highly visible badge `🎓 Fresh Graduate Friendly` on the dashboard.
* **Query implementation:**
  ```typescript
  if (filterFreshGrad) {
    query = query.eq('is_fresh_grad_friendly', true);
  }
  ```

### 3. Full-Text Search
* Uses PostgreSQL's native search vector to match keywords across titles, companies, and summaries.
* **Query implementation:**
  ```typescript
  if (searchKeyword) {
    query = query.textSearch('search_vector', searchKeyword.trim().split(' ').join(' & '));
  }
  ```

---

## 4. UI/UX Dashboard Layout (Next.js + Tailwind CSS)

### Dashboard Layout Style: Split-Pane List-Detail View
To give users a premium, high-scannability interface, we use a two-column setup:
1. **Left Column (sticky sidebar, 1/4 width)**: Search, quick tags, salary range, location types (Remote, Hybrid, Onsite), and experience checkboxes.
2. **Right Column (main view, 3/4 width)**: Grid or List of dense, premium job cards. Clicking a card immediately triggers a visual micro-animation and redirects to the official URL in a new tab, showing a small Toast notifying the user they are leaving the platform.

```
+--------------------------------------------------------------------------------+
|  [Logo] PH JobHub      [Stats: 1,420 Active Philippine Listings]    [Theme Toggle] |
+--------------------------------------------------------------------------------+
|  Search jobs... [Submit Search]                                                |
+----------------------+---------------------------------------------------------+
| FILTERS              |  Sort By: [ Latest v ]                                  |
| [ ] Fresh Graduate   |                                                         |
| [ ] Remote Only      |  +----------------------------------------------------+ |
|                      |  | Senior Frontend Developer - React     [LinkedIn]    | |
| Salary Range         |  | Acme Inc. • Bonifacio Global City (Hybrid)          | |
| ₱30k - ₱100k+        |  | ₱80,000 - ₱120,000/mo      [Apply Direct ->]        | |
|                      |  +----------------------------------------------------+ |
| Platforms            |  +----------------------------------------------------+ |
| [x] LinkedIn         |  | Junior UI/UX Designer                 [Indeed]      | |
| [x] JobStreet        |  | Creative Agency • Remote                            | |
| [x] Reddit           |  | ₱30,000 - ₱45,000/mo      [🎓 Entry-Level]          | |
|                      |  +----------------------------------------------------+ |
+----------------------+---------------------------------------------------------+
```

### Next.js App Router Structure
```
app/
├── layout.tsx             # Shared layout, fonts (Outfit/Inter), Header, Footer
├── page.tsx               # Main Dashboard page (handles search queries/state)
components/
├── FilterSidebar.tsx      # Sidebar filter choices (Salary, Location, Platform)
├── JobGrid.tsx            # Grid container managing skeletons & empty state
├── JobCard.tsx            # Custom Card element with badges and micro-animations
└── SearchBar.tsx          # Real-time search input with quick-tag pills
```

### Premium Tailwind CSS JobCard Component

This component includes hover gradients, micro-shadows, direct site badges, and conditional tags for entry-level applicants.

```tsx
import React from 'react';
import { ExternalLink, GraduationCap, MapPin, DollarSign, Calendar } from 'lucide-react';

interface JobCardProps {
  job: {
    title: string;
    company: string;
    company_logo_url?: string;
    location: string;
    location_type: 'Remote' | 'Hybrid' | 'Onsite';
    salary_raw?: string;
    is_salary_disclosed: boolean;
    is_fresh_grad_friendly: boolean;
    source_platform: string;
    direct_url: string;
    posted_at: string;
    tags: string[];
  };
}

export default function JobCard({ job }: JobCardProps) {
  // Format dates cleanly (e.g. "2 hours ago" or "Yesterday")
  const formatDate = (dateString: string) => {
    const diffTime = Math.abs(new Date().getTime() - new Date(dateString).getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  // Assign distinct brand colors for source platforms
  const getPlatformStyle = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'linkedin':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'jobstreet':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/20';
      case 'indeed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'reddit':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <a
      href={job.direct_url}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative block overflow-hidden rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:shadow-cyan-500/5"
    >
      {/* Background glow hover effect */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-cyan-500/0 via-transparent to-purple-500/0 opacity-0 transition-opacity duration-500 group-hover:from-cyan-500/5 group-hover:to-purple-500/5 group-hover:opacity-100" />

      <div className="flex flex-col gap-4">
        {/* Top Section: Title & Platform Badge */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-100 transition-colors group-hover:text-cyan-400 line-clamp-1">
              {job.title}
            </h3>
            <p className="text-sm font-medium text-slate-400 mt-0.5">{job.company}</p>
          </div>
          
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${getPlatformStyle(job.source_platform)}`}>
            {job.source_platform}
          </span>
        </div>

        {/* Mid Section: Location details & Salaries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-500" />
            <span className="truncate">{job.location}</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-[10px] uppercase tracking-wide text-slate-300">
              {job.location_type}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-medium">
            <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
            {job.is_salary_disclosed && job.salary_raw ? (
              <span className="text-emerald-400">{job.salary_raw}</span>
            ) : (
              <span className="text-slate-500 italic">Salary Undisclosed</span>
            )}
          </div>
        </div>

        {/* Bottom Section: Dynamic Tags and Action Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {/* Fresh Graduate Friendly Highlight */}
            {job.is_fresh_grad_friendly && (
              <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/10 px-2 py-0.5 text-xs font-semibold text-cyan-400 ring-1 ring-inset ring-cyan-500/20">
                <GraduationCap className="h-3.5 w-3.5" />
                Fresh Grad Friendly
              </span>
            )}
            
            {/* Optional Tech Stack tags */}
            {job.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400 transition-colors group-hover:text-cyan-400">
            Apply Direct
            <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </a>
  );
}
```

---

## 5. Step-by-Step Development Roadmap

```mermaid
gantt
    title Development Phases
    dateFormat  YYYY-MM-DD
    section Phase 1: DB & Mock
    Setup Supabase DB & Schema        :active, p1_1, 2026-06-01, 3d
    Write Mock Seed Script            :p1_2, after p1_1, 2d
    section Phase 2: Dashboard UI
    Next.js Setup & Layout Shell       :p2_1, after p1_2, 3d
    Build Filter & JobCard Component   :p2_2, after p2_1, 3d
    section Phase 3: Aggregator
    Build Lightweight API Scrapers     :p3_1, after p2_2, 5d
    Integrate Deduplication & Cron    :p3_2, after p3_1, 3d
    section Phase 4: Production
    Vercel Deployment & Testing       :p4_1, after p3_2, 3d
```

### Phase 1: Supabase Setup & Seed Data
* Create a Supabase project and apply the schema SQL migrations.
* Generate ~50 diverse mock job listings targeting Philippine candidates (covering local IT hubs like BGC, Makati, Cebu, plus remote roles). Seed these jobs into the database.

### Phase 2: Next.js Layout & Interactive Dashboard UI
* Initialize Next.js project with Tailwind CSS. Set up a dark-mode-first aesthetic with Google Fonts (Outfit).
* Design the `FilterSidebar` component handling:
  * Location Type check-groups (Remote, Hybrid, Onsite)
  * Experience level selects
  * Custom slide-toggle for "Disclosed Salaries only"
* Build the `JobGrid` with stateful paging/infinite scroll. Use skeleton loaders to handle network latencies gracefully.

### Phase 3: Scraper Ingestion & Deduplication Pipeline
* Write node-based API scraper scripts inside a `/scraper` folder. Use native fetch to grab Reddit feeds and lightweight cheerio/scraper APIs for LinkedIn or Indeed listings.
* Build standardizers that parse location types, normalize salary amounts, and mark `is_fresh_grad_friendly`.
* Set up a GitHub Action `.github/workflows/scraper.yml` to trigger the script twice daily, sending an upsert API call to the Supabase endpoint.

### Phase 4: Deploy & Optimize
* Connect the Next.js frontend to Supabase using Server Components or Client-side hooks.
* Configure cache durations to ensure the dashboard serves data instantly.
* Deploy to Vercel and secure database service keys using environment variables.
