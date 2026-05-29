import React from 'react';
import { ExternalLink, GraduationCap, MapPin, DollarSign } from 'lucide-react';
import { Job } from '@/lib/supabaseClient';

interface JobCardProps {
  job: Job;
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
      case 'glassdoor':
        return 'bg-emerald-600/10 text-emerald-300 border-emerald-600/20';
      case 'ziprecruiter':
        return 'bg-green-500/10 text-green-400 border-green-500/20';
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
          <div className="flex items-start gap-3 min-w-0">
            {job.company_logo_url ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img 
                src={job.company_logo_url} 
                alt={`${job.company} logo`}
                className="w-10 h-10 rounded-lg object-contain bg-slate-950 p-1 border border-slate-800 shrink-0"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-center text-slate-400 font-bold shrink-0 text-xs">
                {job.company.substring(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-100 transition-colors group-hover:text-cyan-400 line-clamp-1">
                {job.title}
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-0.5 truncate">{job.company}</p>
            </div>
          </div>
          
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider shrink-0 ${getPlatformStyle(job.source_platform)}`}>
            {job.source_platform}
          </span>
        </div>

        {/* Description Snippet */}
        {job.description_summary && (
          <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
            {job.description_summary}
          </p>
        )}

        {/* Mid Section: Location details & Salaries */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{job.location}</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-[10px] uppercase tracking-wide text-slate-300 shrink-0">
              {job.location_type}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-medium min-w-0">
            <DollarSign className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            {job.is_salary_disclosed && job.salary_raw ? (
              <span className="text-emerald-400 truncate">{job.salary_raw}</span>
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
            
            {/* Experience level badge */}
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
              {job.experience_level}
            </span>
            
            {/* Optional Tech Stack tags */}
            {job.tags && job.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-400">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>{formatDate(job.posted_at)}</span>
            <span className="inline-flex items-center gap-1 font-bold text-slate-400 transition-colors group-hover:text-cyan-400">
              Apply
              <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </div>
    </a>
  );
}
