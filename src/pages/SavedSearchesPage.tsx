import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useJobSearches, useRunJobSearch, useDeleteJobSearch } from '@/hooks/useJobSearch';
import { Plus, Play, Trash2, Briefcase, MapPin, Home, RefreshCw, Calendar } from 'lucide-react';
import { formatRelativeTime, getJobTypeLabel, getRemoteLabel } from '@/utils/format';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { JobSearch } from '@/types/jobSearch';

export function SavedSearchesPage() {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const searchId = params.id ? parseInt(params.id) : null;

  const { data: searches, isLoading, refetch } = useJobSearches();
  const runSearch = useRunJobSearch();
  const deleteSearch = useDeleteJobSearch();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState<JobSearch | null>(null);

  const handleRunSearch = async (search: JobSearch) => {
    try {
      await runSearch.mutateAsync(search.search_id);
      refetch();
    } catch (error) {
      console.error('Failed to run search:', error);
    }
  }

  const handleDelete = async (search: JobSearch) => {
    setShowDeleteConfirm(search)
  }

  const confirmDelete = async () => {
    if (showDeleteConfirm) {
      await deleteSearch.mutateAsync(showDeleteConfirm.search_id)
      refetch()
      setShowDeleteConfirm(null)
    }
  }

  if (searchId) {
    // Show search detail
    const search = (searches ?? []).find(s => s.search_id === searchId)
    
    if (!search) {
      return (
        <div className="empty-state">
          <Briefcase className="empty-state-icon" />
          <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">Search not found</h3>
          <a href="/jobs/saved" className="btn btn-primary mt-4">Back to Saved Searches</a>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)]">Search Details</h1>
            <p className="text-[var(--color-text-muted)]">"{search.keywords}" {search.location && `in ${search.location}`}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleRunSearch(search)}
              disabled={runSearch.isPending}
              className="btn btn-primary"
            >
              <Play className="w-4 h-4 mr-2" />
              {runSearch.isPending ? 'Running...' : 'Run Now'}
            </button>
            <button
              onClick={() => handleDelete(search)}
              className="btn btn-ghost text-[var(--color-error)] hover:bg-[var(--color-error-light)]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="card p-5 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Job Type</p>
              <p className="font-medium">{getJobTypeLabel(search.job_type)}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Remote</p>
              <p className="font-medium">{getRemoteLabel(search.remote)}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Frequency</p>
              <p className="font-medium capitalize">{search.frequency.replace('_', ' ')}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Last Run</p>
              <p className="font-medium">{formatRelativeTime(search.last_run_at)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-semibold text-[var(--color-text)]">
            Results ({search.listings_count || 0} jobs)
          </h2>
          {/* Note: In a real implementation, you'd fetch the actual listings here */}
          <div className="empty-state">
            <Briefcase className="empty-state-icon" />
            <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">No jobs loaded</h3>
            <p>Run this search to fetch the latest job listings.</p>
          </div>
        </div>
      </div>
    )
  }

  // Search list view
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Saved Searches</h1>
          <p className="text-[var(--color-text-muted)]">Manage your job searches and run them on demand</p>
        </div>
        <button
          onClick={() => navigate('/jobs/saved/new')}
          className="btn btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Search
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="skeleton h-6 w-3/4 mb-2" />
              <div className="skeleton h-4 w-1/2 mb-2" />
              <div className="skeleton h-4 w-1/3 mb-4" />
              <div className="flex items-center gap-2">
                <div className="skeleton h-6 w-20 rounded-full" />
                <div className="skeleton h-6 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : searches?.length === 0 ? (
        <div className="empty-state">
          <Briefcase className="empty-state-icon" />
          <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">No saved searches yet</h3>
          <p className="mb-4">Create a saved search to automatically find jobs matching your criteria.</p>
          <button onClick={() => navigate('/jobs/saved/new')} className="btn btn-primary">
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(searches ?? []).map((search) => (
            <SavedSearchCard
              key={search.search_id}
              search={search}
              onRun={() => handleRunSearch(search)}
              onDelete={() => handleDelete(search)}
              isRunning={runSearch.isPending && runSearch.variables === search.search_id}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(null)}
        onConfirm={confirmDelete}
        title="Delete Search"
        message={`Are you sure you want to delete "${showDeleteConfirm?.keywords}"? This will also remove all associated job listings.`}
        confirmText="Delete"
        variant="danger"
        isLoading={deleteSearch.isPending}
      />
    </div>
  )
}

function SavedSearchCard({ search, onRun, onDelete, isRunning }: { search: JobSearch; onRun: () => void; onDelete: () => void; isRunning: boolean }) {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[var(--color-text)] truncate">{search.keywords}</h3>
          {search.location && (
            <p className="text-sm text-[var(--color-text-muted)] flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {search.location}
            </p>
          )}
        </div>
        <span className="badge badge-primary text-xs">{search.listings_count || 0} jobs</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-muted)]">
        <span className="flex items-center gap-1">
          <Briefcase className="w-3 h-3" /> {getJobTypeLabel(search.job_type)}
        </span>
        <span className="flex items-center gap-1">
          {search.remote && <Home className="w-3 h-3" />} {getRemoteLabel(search.remote)}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" /> {search.frequency}
        </span>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
        <span className="text-xs text-[var(--color-text-light)]">
          Last run: {formatRelativeTime(search.last_run_at)}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={onRun}
            disabled={isRunning}
            className="btn btn-primary btn-sm"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run
              </>
            )}
          </button>
          <button
            onClick={onDelete}
            className="btn btn-ghost btn-sm text-[var(--color-error)] hover:bg-[var(--color-error-light)]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}