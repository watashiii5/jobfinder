-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Drop existing types if they exist to allow clean migrations
drop type if exists location_type_enum cascade;
drop type if exists experience_level_enum cascade;

-- Enum for Location Types
create type location_type_enum as enum ('Remote', 'Hybrid', 'Onsite');

-- Enum for Experience Levels
create type experience_level_enum as enum ('Fresh Graduate / No Experience', 'Mid Level', 'Senior Level', 'Lead / Executive');

-- Drop table if exists for clean startup
drop table if exists jobs cascade;

-- Jobs Table
create table jobs (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    company text not null,
    company_logo_url text,
    location text not null,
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
    tags text[] default '{}',
    
    posted_at timestamp with time zone default now() not null,
    scanned_at timestamp with time zone default now() not null,
    
    -- Generated Column for full-text search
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

-- Enable Row Level Security (RLS)
alter table jobs enable row level security;

-- Policy: Allow public read-only access
create policy "Allow public read access"
on jobs for select
to public
using (true);

-- Policy: Restrict insert/update/delete to service role / admin
create policy "Restrict write access to service role"
on jobs for all
to service_role
using (true)
with check (true);
