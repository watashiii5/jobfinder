import React from 'react';
import { Filter, RotateCcw, Building2, DollarSign, Award, Layers } from 'lucide-react';
import { JobFilterOptions } from '@/lib/supabaseClient';

interface FilterSidebarProps {
  filters: JobFilterOptions;
  onChange: (filters: JobFilterOptions) => void;
}

export default function FilterSidebar({ filters, onChange }: FilterSidebarProps) {
  
  const handleLocationTypeChange = (type: string) => {
    const isChecked = filters.locationTypes.includes(type);
    const newTypes = isChecked
      ? filters.locationTypes.filter((t) => t !== type)
      : [...filters.locationTypes, type];
    onChange({ ...filters, locationTypes: newTypes });
  };

  const handleExperienceChange = (level: string) => {
    const isChecked = filters.experienceLevels.includes(level);
    const newLevels = isChecked
      ? filters.experienceLevels.filter((l) => l !== level)
      : [...filters.experienceLevels, level];
    onChange({ ...filters, experienceLevels: newLevels });
  };

  const handlePlatformChange = (platform: string) => {
    const isChecked = filters.platforms.includes(platform);
    const newPlatforms = isChecked
      ? filters.platforms.filter((p) => p !== platform)
      : [...filters.platforms, platform];
    onChange({ ...filters, platforms: newPlatforms });
  };

  const handleSalaryDisclosedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...filters, salaryDisclosedOnly: e.target.checked });
  };

  const handleMinSalaryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value ? parseInt(e.target.value, 10) : null;
    onChange({ ...filters, minSalary: value });
  };

  const resetFilters = () => {
    onChange({
      search: filters.search, // preserve search
      locationTypes: [],
      experienceLevels: [],
      salaryDisclosedOnly: false,
      minSalary: null,
      platforms: []
    });
  };

  const hasActiveFilters = 
    filters.locationTypes.length > 0 ||
    filters.experienceLevels.length > 0 ||
    filters.salaryDisclosedOnly ||
    filters.minSalary !== null ||
    filters.platforms.length > 0;

  return (
    <div className="w-full rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-5">
        <div className="flex items-center gap-2 font-semibold text-slate-200">
          <Filter className="h-4 w-4 text-cyan-400" />
          <span>Filter Postings</span>
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs text-slate-400 transition-colors hover:text-cyan-400"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="flex flex-col gap-6">
        {/* Location Type */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            <Building2 className="h-3.5 w-3.5 text-slate-500" />
            Location Type
          </h4>
          <div className="space-y-2">
            {['Remote', 'Hybrid', 'Onsite'].map((type) => (
              <label key={type} className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.locationTypes.includes(type)}
                  onChange={() => handleLocationTypeChange(type)}
                  className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500/20 w-4 h-4 cursor-pointer"
                />
                <span className="transition-colors group-hover:text-slate-100">{type}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Experience Level */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            <Award className="h-3.5 w-3.5 text-slate-500" />
            Experience Level
          </h4>
          <div className="space-y-2">
            {[
              { id: 'Fresh Graduate / No Experience', label: '🎓 Fresh Grad Friendly' },
              { id: 'Mid Level', label: 'Mid Level' },
              { id: 'Senior Level', label: 'Senior Level' },
              { id: 'Lead / Executive', label: 'Lead / Executive' }
            ].map((level) => (
              <label key={level.id} className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.experienceLevels.includes(level.id)}
                  onChange={() => handleExperienceChange(level.id)}
                  className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500/20 w-4 h-4 cursor-pointer"
                />
                <span className="transition-colors group-hover:text-slate-100">{level.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Salary Filters */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            <DollarSign className="h-3.5 w-3.5 text-slate-500" />
            Salary (PHP)
          </h4>
          <div className="space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.salaryDisclosedOnly}
                onChange={handleSalaryDisclosedChange}
                className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500/20 w-4 h-4 cursor-pointer"
              />
              <span className="transition-colors group-hover:text-slate-100">Disclosed Salaries Only</span>
            </label>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="min-salary" className="text-xs text-slate-500">Minimum Monthly Salary</label>
              <select
                id="min-salary"
                value={filters.minSalary || ''}
                onChange={handleMinSalaryChange}
                className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-1.5 text-sm text-slate-300 focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/20"
              >
                <option value="">Any Salary</option>
                <option value="20000">₱20,000+</option>
                <option value="30000">₱30,000+</option>
                <option value="50000">₱50,000+</option>
                <option value="80000">₱80,000+</option>
                <option value="100000">₱100,000+</option>
                <option value="150000">₱150,000+</option>
              </select>
            </div>
          </div>
        </div>

        {/* Source Platforms */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            <Layers className="h-3.5 w-3.5 text-slate-500" />
            Source Platforms
          </h4>
          <div className="space-y-2">
            {['LinkedIn', 'Indeed', 'JobStreet', 'Reddit'].map((platform) => (
              <label key={platform} className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.platforms.includes(platform)}
                  onChange={() => handlePlatformChange(platform)}
                  className="rounded border-slate-800 bg-slate-950 text-cyan-500 focus:ring-cyan-500/20 w-4 h-4 cursor-pointer"
                />
                <span className="transition-colors group-hover:text-slate-100">{platform}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
