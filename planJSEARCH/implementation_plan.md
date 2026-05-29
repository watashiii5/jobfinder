# Real Job Data Integration — Replace Mock Data with Live Jobs

## Goal
Replace all 30 fake/mock job listings with **real, live job postings** pulled from LinkedIn, Indeed, Glassdoor, ZipRecruiter, and more — all through a single API. Every job card will link to an **actual job application page**.

---

## User Review Required

> [!IMPORTANT]
> **API Key Required:** You'll need to sign up for a **free JSearch API key** on RapidAPI. The free tier gives you **200 requests/month** (no credit card needed). I'll set up smart caching so you don't burn through requests.
> 
> Sign up here: https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch

> [!WARNING]
> **Free tier = 200 requests/month.** Each search (e.g., "React developer Philippines") uses 1 request. With caching, this is plenty for personal use, but if you're deploying publicly, you'd eventually need a paid plan (~$30/month for 10,000 requests).

---

## Open Questions

1. **Which job categories do you want to search by default?** I'm planning to use broad queries like:
   - `"developer Philippines"`, `"IT jobs Philippines"`, `"BPO Philippines"`, `"designer Philippines"`, `"virtual assistant Philippines"`
   - This will pull hundreds of real jobs across all categories. Want me to add/change any?

2. **Keep Supabase or go API-only?** Two options:
   - **Option A (Recommended): API-only** — Fetch directly from JSearch when users search. Simpler, no Supabase needed for job data. Uses in-memory caching to save API calls.
   - **Option B: API + Supabase** — Periodically fetch jobs and store in Supabase. More complex but allows offline data and larger datasets.

---

## Proposed Changes

### Architecture Overview

```
User searches "React developer" 
    → Next.js API Route (/api/jobs)
        → Check in-memory cache (5-minute TTL)
        → If cache miss → Call JSearch API with query + "Philippines"
        → Transform response to match existing Job interface
        → Return real jobs with real apply links
    → Frontend displays real jobs (same UI, no changes needed)
```

---

### API Integration Layer

#### [NEW] [route.ts](file:///c:/VS_Code_Repositories/attempt%232/src/app/api/jobs/route.ts)
- Next.js API route that proxies requests to JSearch
- Accepts query params: `search`, `location_type`, `experience_level`, `page`
- Calls JSearch API with `query` + `country=ph`
- Transforms JSearch response fields to match our existing `Job` interface:

| JSearch Field | → | Our Field |
|---|---|---|
| `job_title` | → | `title` |
| `employer_name` | → | `company` |
| `employer_logo` | → | `company_logo_url` |
| `job_city` + `job_state` | → | `location` |
| `job_is_remote` | → | `location_type` |
| `job_min_salary` / `job_max_salary` | → | `salary_min` / `salary_max` |
| `job_apply_link` | → | `direct_url` ⭐ **Real apply link!** |
| `job_publisher` | → | `source_platform` |
| `job_description` | → | `description_summary` (truncated) |
| `job_required_skills` | → | `tags` |
| `job_posted_at_datetime_utc` | → | `posted_at` |

- Implements a **5-minute in-memory cache** per unique query to avoid burning API requests
- Returns up to 50 jobs per request (JSearch supports pagination)

---

### Updated Client Library

#### [MODIFY] [supabaseClient.ts](file:///c:/VS_Code_Repositories/attempt%232/src/lib/supabaseClient.ts)
- Update `getJobs()` to call our new `/api/jobs` route instead of querying Supabase/mock data directly
- Keep the `Job` interface and `JobFilterOptions` unchanged (frontend stays the same)
- Client-side filtering still applies for location type, experience level, salary filters on top of API results
- Add pagination support for loading more results

---

### Environment Configuration

#### [MODIFY] [.env](file:///c:/VS_Code_Repositories/attempt%232/.env)
- Add `JSEARCH_API_KEY=your_rapidapi_key_here`
- This key stays server-side only (not `NEXT_PUBLIC_`), so it's secure

---

### Mock Data Cleanup

#### [MODIFY] [supabaseClient.ts](file:///c:/VS_Code_Repositories/attempt%232/src/lib/supabaseClient.ts)
- Remove import of `mock_data.json` 
- Remove the entire client-side fallback filtering block
- The mock data files (`mock_data.json`, `seed.sql`, `seed.js`) can stay in the repo as backup but won't be used

---

### Frontend Updates (Minimal)

#### [MODIFY] [page.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/app/page.tsx)
- Update hero text to remove "⚡ Real-Time Ingestion" (since we're using on-demand API calls now)
- Add a "Load More" button at the bottom for pagination
- Update the search behavior: instead of client-side filtering, trigger an API call with the search keyword
- The rest of the UI stays **exactly the same** — same cards, same filters, same design

#### [MODIFY] [JobCard.tsx](file:///c:/VS_Code_Repositories/attempt%232/src/components/JobCard.tsx)
- Add company logo display (JSearch provides `employer_logo` URLs)
- Minor: show the actual source platform dynamically (could be LinkedIn, Indeed, Glassdoor, ZipRecruiter, etc.)

---

## What You'll Get After This

| Before (Now) | After |
|---|---|
| 30 fake jobs | **Hundreds of real jobs** from LinkedIn, Indeed, Glassdoor, ZipRecruiter, etc. |
| Fake company names | **Real companies** actually hiring |
| Generic search-page links | **Direct apply links** to actual job postings |
| Static data that never changes | **Live data** that updates with every search |
| Only 4 platforms (fake) | **10+ real platforms** aggregated by JSearch |

---

## Verification Plan

### Automated Tests
1. Run `npm run dev` and open `http://localhost:3000`
2. Verify default search shows real Philippine jobs with real company names
3. Click any job card → confirm it opens a real job application page on LinkedIn/Indeed/etc.
4. Test search with keywords like "React", "BPO", "nurse", "virtual assistant"
5. Test filters (Remote, Fresh Graduate, salary range) still work
6. Verify the API route at `http://localhost:3000/api/jobs?search=developer` returns valid JSON

### Manual Verification
- Cross-check 5 random job listings against the actual platform (e.g., search the company + job title on LinkedIn to confirm it exists)
- Verify apply links lead to real application pages, not search results
