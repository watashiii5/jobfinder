import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onTagClick?: (tag: string) => void;
}

export default function SearchBar({ value, onChange, onTagClick }: SearchBarProps) {
  const quickTags = [
    'React',
    'Node.js',
    'Remote',
    'BGC',
    'Fresh Graduate',
    'Figma',
    'Python',
    'SQL'
  ];

  return (
    <div className="w-full space-y-3">
      {/* Search Input Container */}
      <div className="relative flex items-center">
        <Search className="absolute left-4 h-5 w-5 text-slate-500" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search jobs, tech stack, locations, or companies..."
          className="w-full rounded-xl border border-slate-800 bg-slate-900/50 py-3.5 pl-12 pr-4 text-slate-100 placeholder-slate-500 backdrop-blur-sm transition-all duration-300 focus:border-cyan-500/50 focus:bg-slate-900/80 focus:outline-none focus:ring-2 focus:ring-cyan-500/10 focus:shadow-[0_0_20px_rgba(6,182,212,0.05)]"
        />
      </div>

      {/* Quick Select Tags */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Popular:</span>
        {quickTags.map((tag) => (
          <button
            key={tag}
            onClick={() => onTagClick?.(tag)}
            className="rounded-full border border-slate-800 bg-slate-900/30 px-3.5 py-1 text-xs text-slate-400 transition-all duration-300 hover:border-slate-700 hover:bg-slate-800 hover:text-slate-200 hover:scale-105 active:scale-95"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}
