"use client";

import React, { useState, useEffect } from 'react';
import { Briefcase, Building2, ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';
import SearchBar from '@/components/SearchBar';
import FilterSidebar from '@/components/FilterSidebar';
import JobCard from '@/components/JobCard';
import { getJobs, supabase, Job, JobFilterOptions } from '@/lib/supabaseClient';

export default function Home() {
  const [filters, setFilters] = useState<JobFilterOptions>({
    search: '',
    locationTypes: [],
    experienceLevels: [],
    salaryDisclosedOnly: false,
    minSalary: null,
    platforms: []
  });

  const [page, setPage] = useState<number>(1);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);

  // Helper to change filters and reset page to 1
  const updateFilters = (newFilters: JobFilterOptions) => {
    setFilters(newFilters);
    setPage(1);
  };

  // Fetch jobs whenever filters, page, or refreshTrigger change
  useEffect(() => {
    let active = true;
    
    async function loadJobs() {
      setLoading(true);
      setError(null);
      try {
        const data = await getJobs({ ...filters, page });
        if (active) {
          if (page === 1) {
            setJobs(data);
          } else {
            setJobs((prev) => {
              // Deduplicate results by ID
              const existingIds = new Set(prev.map(j => j.id));
              const newJobs = data.filter(j => !existingIds.has(j.id));
              return [...prev, ...newJobs];
            });
          }
          // If the page returned fewer than 5 jobs, assume there's no more for this query
          setHasMore(data.length >= 5);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
        if (active) {
          setError('Failed to load jobs. Please try refreshing.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    // Debounce search input a bit for better performance
    const timer = setTimeout(() => {
      loadJobs();
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters, page, refreshTrigger]);

  // Listen to realtime updates from Supabase (for cache invalidation/manual triggers if any)
  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('public:jobs')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'jobs' },
        (payload) => {
          console.log('Database update detected, refreshing data...', payload);
          setRefreshTrigger((prev) => prev + 1);
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, []);

  const handleTagClick = (tag: string) => {
    // If the tag matches special categories, apply them as specific filters
    if (tag === 'Remote' || tag === 'Hybrid' || tag === 'Onsite') {
      if (!filters.locationTypes.includes(tag)) {
        updateFilters({ ...filters, locationTypes: [...filters.locationTypes, tag] });
      }
    } else if (tag === 'Fresh Graduate') {
      if (!filters.experienceLevels.includes('Fresh Graduate / No Experience')) {
        updateFilters({ 
          ...filters, 
          experienceLevels: [...filters.experienceLevels, 'Fresh Graduate / No Experience'] 
        });
      }
    } else {
      updateFilters({ ...filters, search: tag });
    }
  };

  const handleReset = () => {
    updateFilters({
      search: '',
      locationTypes: [],
      experienceLevels: [],
      salaryDisclosedOnly: false,
      minSalary: null,
      platforms: []
    });
  };

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-0 right-1/4 translate-x-1/2 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-cyan-500 to-blue-600 p-2 rounded-lg text-slate-950 shadow-lg shadow-cyan-500/20">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent tracking-tight">
                PinoyJobAggregator
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-bold tracking-widest text-cyan-500/80 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
                PH Hub
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <div className="hidden md:flex items-center gap-1.5 bg-slate-900/60 px-3 py-1.5 rounded-full border border-slate-800/80">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{jobs.length} listings available</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-2xl border border-slate-800 p-6 sm:p-8 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] -mr-20 -mt-20" />
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-100 tracking-tight leading-tight">
            The Single Dashboard for <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
              Filipino Job Seekers
            </span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm sm:text-base max-w-2xl leading-relaxed">
            Stop switching tabs. Browse the latest vacancies suitable for candidates in the Philippines from LinkedIn, Indeed, JobStreet, and Reddit. Click any card to apply direct.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-cyan-400 font-semibold bg-cyan-950/20 w-fit px-3 py-1.5 rounded-lg border border-cyan-500/10">
            <span>⚡ Live Jobs Aggregator</span>
            <span className="text-slate-600">•</span>
            <span>🎓 Fresh Graduate Friendly Focus</span>
            <span className="text-slate-600">•</span>
            <span>💼 Remote & Local Roles</span>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col md:flex-row gap-6">
        
        {/* Sidebar Filters */}
        <aside className="w-full md:w-80 shrink-0">
          <div className="md:sticky md:top-24">
            <FilterSidebar filters={filters} onChange={setFilters} />
          </div>
        </aside>

        {/* Dashboard Grid and Search */}
        <section className="flex-1 flex flex-col gap-6">
          
          {/* Search Panel */}
          <SearchBar 
            value={filters.search} 
            onChange={(val) => updateFilters({ ...filters, search: val })} 
            onTagClick={handleTagClick}
          />

          {/* Results Info */}
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold px-1">
            <div>
              {loading ? (
                <span>Filtering matches...</span>
              ) : (
                <span>Showing {jobs.length} results found</span>
              )}
            </div>
            
            {/* Quick Status / Reset shortcut */}
            {(filters.search || filters.locationTypes.length > 0 || filters.experienceLevels.length > 0 || filters.minSalary !== null || filters.platforms.length > 0) && (
              <button 
                onClick={handleReset} 
                className="text-cyan-400 hover:underline cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Job Postings Grid */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse border border-slate-900 bg-slate-900/30 rounded-xl p-5 h-44 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="h-5 bg-slate-800 rounded w-2/3" />
                    <div className="h-4 bg-slate-800 rounded w-1/3" />
                    <div className="h-4 bg-slate-800 rounded w-1/2" />
                  </div>
                  <div className="h-4 bg-slate-800 rounded w-1/4 mt-4" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-950/10 p-8 text-center max-w-xl mx-auto mt-8">
              <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3" />
              <h3 className="font-bold text-slate-200">Something went wrong</h3>
              <p className="text-sm text-slate-400 mt-1">{error}</p>
              <button 
                onClick={() => updateFilters({ ...filters })} 
                className="mt-4 inline-flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg text-sm text-slate-300 hover:text-cyan-400 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                Try Again
              </button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/10 p-12 text-center max-w-xl mx-auto mt-8">
              <Building2 className="h-10 w-10 text-slate-500 mx-auto mb-4" />
              <h3 className="font-bold text-slate-200">No jobs found matching your criteria</h3>
              <p className="text-sm text-slate-400 mt-1.5">
                Try loosening your filters, searching for alternate keywords, or checking other platforms.
              </p>
              <button 
                onClick={handleReset} 
                className="mt-5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-5 py-2 rounded-lg text-sm transition-all duration-300 shadow-md shadow-cyan-500/15"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
              
              {hasMore && jobs.length > 0 && (
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => setPage((prev) => prev + 1)}
                    disabled={loading}
                    className="px-6 py-2.5 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 text-sm font-semibold text-slate-200 transition-all duration-300 hover:border-slate-700 hover:text-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-950/20 flex items-center gap-2 cursor-pointer"
                  >
                    {loading && (
                      <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" />
                    )}
                    Load More Jobs
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/60 mt-12 py-8 text-center text-xs text-slate-500 leading-loose">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p>
            PinoyJobAggregator — Open-source single dashboard saving time for job-hunting Filipinos.
          </p>
          <p>
            Tech Stack: Next.js (App Router), Tailwind CSS, Supabase PostgreSQL.
          </p>
          <div className="flex justify-center items-center gap-1.5 text-slate-400 mt-1 bg-slate-900/40 w-fit mx-auto px-3 py-1 rounded-full border border-slate-800/80">
            <span>Clicking a job card redirects you directly to the application link.</span>
            <ExternalLink className="h-3 w-3 text-slate-500" />
          </div>
        </div>
      </footer>
    </div>
  );
}
