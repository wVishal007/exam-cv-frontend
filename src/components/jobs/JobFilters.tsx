import { useState } from 'react';
import { MapPin, Filter, ChevronDown, X, DollarSign, SlidersHorizontal } from 'lucide-react';
import type { JobFilters } from '@/types/jobSearch';

interface JobFiltersProps {
  filters: JobFilters;
  onChange: (filters: Partial<JobFilters>) => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}

const SALARY_MAX = 300;

export function JobFiltersComponent(
  { filters, onChange, hasActiveFilters, onClear }: JobFiltersProps
): React.ReactElement {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [salaryRange, setSalaryRange] = useState<[number, number]>([
    filters.salary_min ?? 0,
    filters.salary_max ?? SALARY_MAX,
  ]);

  const handleChange = (key: keyof JobFilters, value: unknown) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const handleSalaryChange = (range: [number, number]) => {
    setSalaryRange(range);
    onChange({
      ...filters,
      salary_min: range[0] > 0 ? range[0] : undefined,
      salary_max: range[1] < SALARY_MAX ? range[1] : undefined,
      page: 1,
    });
  };

  const handleSalaryInputChange = (field: 'salary_min' | 'salary_max', value: number | undefined) => {
    const newRange: [number, number] = [
      field === 'salary_min' ? (value ?? 0) : salaryRange[0],
      field === 'salary_max' ? (value ?? SALARY_MAX) : salaryRange[1],
    ];
    setSalaryRange(newRange);
    onChange({
      ...filters,
      [field]: value,
      page: 1,
    });
  };

  return (
    <form onSubmit={(e) => e.preventDefault()} className="card p-4 space-y-4">
      {/* Basic Search Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="keywords" className="label">Keywords</label>
          <input
            id="keywords"
            type="text"
            className="input"
            placeholder="Python, React, Senior Engineer..."
            value={filters.keywords || ''}
            onChange={(e) => handleChange('keywords', e.target.value || undefined)}
          />
        </div>
        <div>
          <label htmlFor="location" className="label">Location</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-light)]" />
            <input
              id="location"
              type="text"
              className="input pl-10"
              placeholder="San Francisco, NY, Remote..."
              value={filters.location || ''}
              onChange={(e) => handleChange('location', e.target.value || undefined)}
            />
          </div>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn btn-primary w-full">
            <Filter className="w-4 h-4 mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Advanced Filters Toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        className={`flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors ${
          hasActiveFilters ? 'text-[var(--color-primary)]' : ''
        }`}
      >
        <SlidersHorizontal className="w-4 h-4" />
        Advanced Filters {hasActiveFilters && <span className="badge badge-primary text-xs">Active</span>}
        <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
      </button>

      {/* Advanced Filters Panel */}
      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 pt-2 border-t border-[var(--color-border)] animate-slide-up">
          {/* Job Type */}
          <div>
            <label htmlFor="job_type" className="label">Job Type</label>
            <select
              id="job_type"
              className="input select"
              value={filters.job_type || ''}
              onChange={(e) => handleChange('job_type', e.target.value || undefined)}
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          {/* Job Board */}
          <div>
            <label htmlFor="board" className="label">Job Board</label>
            <select
              id="board"
              className="input select"
              value={filters.board || ''}
              onChange={(e) => handleChange('board', e.target.value || undefined)}
            >
              <option value="">All Boards</option>
              <option value="indeed">Indeed</option>
              <option value="glassdoor">Glassdoor</option>
              <option value="wellfound">Wellfound</option>
            </select>
          </div>

          {/* Salary Range - Slider + Inputs */}
          <div className="lg:col-span-2">
            <label className="label flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[var(--color-text-muted)]" />
              Salary Range (k/year)
            </label>
            <div className="space-y-3">
              {/* Dual Range Slider */}
              <div className="relative h-6">
                {/* Track */}
                <div className="absolute inset-0 flex items-center">
                  <div
                    className="absolute h-0.5 bg-[var(--color-border)] rounded-full w-full"
                    style={{
                      left: `${(salaryRange[0] / SALARY_MAX) * 100}%`,
                      right: `${(1 - salaryRange[1] / SALARY_MAX) * 100}%`,
                    }}
                  />
                  <div
                    className="absolute h-0.5 bg-[var(--color-primary)] rounded-full"
                    style={{
                      left: `${(salaryRange[0] / SALARY_MAX) * 100}%`,
                      width: `${((salaryRange[1] - salaryRange[0]) / SALARY_MAX) * 100}%`,
                    }}
                  />
                </div>
                {/* Thumbs */}
                <input
                  type="range"
                  min="0"
                  max={SALARY_MAX}
                  value={salaryRange[0]}
                  onChange={(e) => handleSalaryChange([Math.min(parseInt(e.target.value), salaryRange[1]), salaryRange[1]])}
                  className="absolute w-full h-6 -mt-6 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--color-primary)] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--color-surface)] [&::-webkit-slider-thumb]:shadow-md"
                  aria-label="Minimum salary"
                />
                <input
                  type="range"
                  min="0"
                  max={SALARY_MAX}
                  value={salaryRange[1]}
                  onChange={(e) => handleSalaryChange([salaryRange[0], Math.max(parseInt(e.target.value), salaryRange[0])])}
                  className="absolute w-full h-6 -mt-6 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--color-primary)] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--color-surface)] [&::-webkit-slider-thumb]:shadow-md"
                  aria-label="Maximum salary"
                />
              </div>

              {/* Salary Value Display & Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="salary_min" className="label text-xs">Min</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-light)]" />
                    <input
                      id="salary_min"
                      type="number"
                      className="input pl-8"
                      placeholder="0"
                      value={filters.salary_min || ''}
                      onChange={(e) => handleSalaryInputChange('salary_min', e.target.value ? parseInt(e.target.value) : undefined)}
                      min={0}
                      max={SALARY_MAX}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-center text-[var(--color-text-muted)]">
                  to
                </div>
                <div>
                  <label htmlFor="salary_max" className="label text-xs">Max</label>
                  <div className="relative">
                    <DollarSign className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-light)]" />
                    <input
                      id="salary_max"
                      type="number"
                      className="input pl-8"
                      placeholder={SALARY_MAX.toString()}
                      value={filters.salary_max || ''}
                      onChange={(e) => handleSalaryInputChange('salary_max', e.target.value ? parseInt(e.target.value) : undefined)}
                      min={0}
                      max={SALARY_MAX}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Job Type */}
          <div>
            <label htmlFor="job_type" className="label">Job Type</label>
            <select
              id="job_type"
              className="input select"
              value={filters.job_type || ''}
              onChange={(e) => handleChange('job_type', e.target.value || undefined)}
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          {/* Job Board */}
          <div>
            <label htmlFor="board" className="label">Job Board</label>
            <select
              id="board"
              className="input select"
              value={filters.board || ''}
              onChange={(e) => handleChange('board', e.target.value || undefined)}
            >
              <option value="">All Boards</option>
              <option value="indeed">Indeed</option>
              <option value="glassdoor">Glassdoor</option>
              <option value="wellfound">Wellfound</option>
            </select>
          </div>

          {/* Remote Only */}
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.remote === true}
                onChange={(e) => handleChange('remote', e.target.checked)}
                className="w-4 h-4 rounded border-[var(--color-border)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
              />
              <span className="text-sm text-[var(--color-text)]">Remote Only</span>
            </label>
          </div>

          {/* Clear All */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={onClear}
              className="btn btn-ghost text-[var(--color-text-muted)] hover:text-[var(--color-error)]"
            >
              <X className="w-4 h-4 mr-2" />
              Clear All
            </button>
          </div>
        </div>
      )}
    </form>
  )
}