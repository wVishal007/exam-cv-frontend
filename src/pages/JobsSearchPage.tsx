import { useState, useMemo } from 'react';
import { useJobListings, useCreateJobSearch } from '@/hooks/useJobSearch';
import { Search, MapPin, Home, Plus } from 'lucide-react';
import { JobCard } from '@/components/jobs/JobCard';
import { JobFiltersComponent } from '@/components/jobs/JobFilters';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { JobCardSkeletonGrid } from '@/components/ui/JobCardSkeleton';
import type { JobFilters, JobSearchCreate } from '@/types/jobSearch';

export function JobsSearchPage() {
  const [filters, setFilters] = useState<JobFilters>({
    keywords: '',
    location: '',
    remote: undefined,
    job_type: undefined,
    board: undefined,
    skills: undefined,
    salary_min: undefined,
    page: 1,
    per_page: 20,
  });
  const [showCreateSearch, setShowCreateSearch] = useState(false);
  const [createSearchForm, setCreateSearchForm] = useState<JobSearchCreate>({
    keywords: '',
    location: '',
    remote: false,
    job_type: 'full-time',
    frequency: '6h',
  });

  const { data, isLoading, refetch } = useJobListings(filters) as { data: import('@/types/jobSearch').JobListingsResponse | undefined; isLoading: boolean; refetch: () => void };
  const createSearch = useCreateJobSearch();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  }

  const handleFilterChange = (newFilters: Partial<JobFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  }

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  }

  const hasActiveFilters = useMemo((): boolean => 
    filters.location !== '' || filters.remote !== undefined || filters.job_type !== undefined || filters.board !== undefined || filters.skills !== undefined || filters.salary_min !== undefined,
    [filters]
  )

  const handleCreateSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSearch.mutateAsync(createSearchForm);
      setShowCreateSearch(false);
      setCreateSearchForm({
        keywords: '',
        location: '',
        remote: false,
        job_type: 'full-time',
        frequency: '6h',
      });
      refetch();
    } catch (err) {
      console.error('Failed to create search:', err);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Job Search</h1>
          <p className="text-[var(--color-text-muted)]">
            Search across Indeed, Glassdoor, and Wellfound
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateSearch(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            Save Search
          </button>
          <button
            className="btn btn-primary"
            onClick={() => handleFilterChange({ ...filters, remote: !filters.remote })}
          >
            <Home className="w-4 h-4 mr-2" />
            {filters.remote ? 'Show All' : 'Remote Only'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} className="card p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="keywords" className="label">Keywords</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-light)]" />
              <input
                id="keywords"
                type="text"
                className="input pl-10"
                placeholder="Python, React, Senior Engineer..."
                value={filters.keywords}
                onChange={(e) => setFilters(prev => ({ ...prev, keywords: e.target.value }))}
              />
            </div>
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
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value || undefined }))}
              />
            </div>
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn btn-primary w-full">
              <Search className="w-4 h-4 mr-2" />
              Search
            </button>
          </div>
        </div>
      </form>

      <JobFiltersComponent
        filters={filters}
        onChange={handleFilterChange}
        hasActiveFilters={hasActiveFilters}
        onClear={() => setFilters({
          keywords: '',
          location: '',
          remote: undefined,
          job_type: undefined,
          board: undefined,
          skills: undefined,
          salary_min: undefined,
          page: 1,
          per_page: 20,
        })}
      />

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)]">
            <span>
              {data?.total || 0} {data?.total === 1 ? 'job' : 'jobs'} found
            </span>
            {hasActiveFilters && (
              <span className="badge badge-primary">Filtered</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-[var(--color-text-muted)]">Per page:</label>
            <select
              className="input select w-auto"
              value={filters.per_page}
              onChange={(e) => setFilters(prev => ({ ...prev, per_page: parseInt(e.target.value) }))}
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {isLoading && !data?.listings.length ? (
          <JobCardSkeletonGrid count={6} />
        ) : data?.listings.length === 0 ? (
          <EmptyState
            variant="jobs"
            title="No jobs found"
            description="Try adjusting your search terms or filters, or create a saved search to get notified of new matches."
            action={<button className="btn btn-primary" onClick={() => setShowCreateSearch(true)}><Plus className="w-4 h-4 mr-2" />Create Saved Search</button>}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.listings.map((job) => (
                <JobCard key={job.listing_id} job={job} />
              ))}
            </div>

            {data && data.total_pages > 1 && (
              <Pagination
                currentPage={data.page}
                totalPages={data.total_pages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>

      {showCreateSearch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-[var(--color-surface)] rounded-xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[var(--color-text)]">Create Saved Search</h2>
              <button onClick={() => setShowCreateSearch(false)} className="btn btn-ghost btn-icon">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateSearch} className="space-y-4">
              <div>
                <label htmlFor="create-keywords" className="label">Keywords <span className="text-[var(--color-error)]">*</span></label>
                <input
                  id="create-keywords"
                  type="text"
                  className="input"
                  placeholder="Python, React, Senior Engineer..."
                  value={createSearchForm.keywords}
                  onChange={(e) => setCreateSearchForm(prev => ({ ...prev, keywords: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label htmlFor="create-location" className="label">Location</label>
                <input
                  id="create-location"
                  type="text"
                  className="input"
                  placeholder="San Francisco, New York, Remote..."
                  value={createSearchForm.location}
                  onChange={(e) => setCreateSearchForm(prev => ({ ...prev, location: e.target.value }))}
                />
              </div>

              <div>
                <label className="label">Work Type</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/50 transition-colors">
                    <input
                      type="radio"
                      name="remote"
                      checked={createSearchForm.remote === true}
                      onChange={() => setCreateSearchForm(prev => ({ ...prev, remote: true }))}
                      className="w-4 h-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <div>
                      <p className="font-medium text-[var(--color-text)]">Remote Only</p>
                      <p className="text-xs text-[var(--color-text-muted)]">Show only remote positions</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/50 transition-colors">
                    <input
                      type="radio"
                      name="remote"
                      checked={createSearchForm.remote !== true}
                      onChange={() => setCreateSearchForm(prev => ({ ...prev, remote: false }))}
                      className="w-4 h-4 text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
                    />
                    <div>
                      <p className="font-medium text-[var(--color-text)]">All Locations</p>
                      <p className="text-xs text-[var(--color-text-muted)]">Include on-site and hybrid roles</p>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label htmlFor="create-job_type" className="label">Job Type</label>
                <select
                  id="create-job_type"
                  className="input select"
                  value={createSearchForm.job_type}
                  onChange={(e) => {
                    const value = e.target.value as JobSearchCreate['job_type'];
                    setCreateSearchForm(prev => ({ ...prev, job_type: value || 'full-time' }));
                  }}
                >
                  <option value="full-time">Full-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div>
                <label htmlFor="create-frequency" className="label">Frequency</label>
                <select
                  id="create-frequency"
                  className="input select"
                  value={createSearchForm.frequency}
                  onChange={(e) => {
                    const value = e.target.value as JobSearchCreate['frequency'];
                    setCreateSearchForm(prev => ({ ...prev, frequency: value || '6h' }));
                  }}
                >
                  <option value="6h">Every 6 hours</option>
                  <option value="24h">Every 24 hours</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-[var(--color-border)]">
                <button type="button" onClick={() => setShowCreateSearch(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={createSearch.isPending} className="btn btn-primary">
                  {createSearch.isPending ? 'Saving...' : 'Save Search'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}