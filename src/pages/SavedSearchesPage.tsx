import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useJobSearches, useRunJobSearch, useDeleteJobSearch, useSearchListings } from "@/hooks/useJobSearch";
import { useSuccessToast, useErrorToast } from "@/hooks/useToast";
import { Plus, Play, Trash2, Briefcase, MapPin, Home, RefreshCw, Calendar } from "lucide-react";
import { formatRelativeTime, getJobTypeLabel, getRemoteLabel, formatFrequency } from "@/utils/format";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { JobCard } from "@/components/jobs/JobCard";
import { JobCardSkeletonGrid } from "@/components/ui/JobCardSkeleton";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { JobSearch } from "@/types/jobSearch";

export function SavedSearchesPage() {
  const navigate = useNavigate();
  const params = useParams<{ id: string }>();
  const searchId = params.id ? parseInt(params.id, 10) : null;

  if (searchId) {
    return <SavedSearchDetail searchId={searchId} />;
  }

  return <SavedSearchList onNavigate={navigate} />;
}

function SavedSearchList({ onNavigate }: { onNavigate: ReturnType<typeof useNavigate> }) {
  const { data: searches, isLoading } = useJobSearches();
  const runSearch = useRunJobSearch();
  const deleteSearch = useDeleteJobSearch();
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<JobSearch | null>(null);

  const handleRunSearch = async (search: JobSearch) => {
    try {
      const result = await runSearch.mutateAsync(search.search_id);
      successToast("Search completed", result.message);
    } catch {
      errorToast("Failed to run search", "Please try again.");
    }
  };

  const confirmDelete = async () => {
    if (!showDeleteConfirm) return;
    try {
      await deleteSearch.mutateAsync(showDeleteConfirm.search_id);
      successToast("Search deleted", `"${showDeleteConfirm.keywords}" was removed.`);
      setShowDeleteConfirm(null);
    } catch {
      errorToast("Failed to delete search", "Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">Saved Searches</h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">
            Manage your job searches and run them on demand
          </p>
        </div>
        <Button onClick={() => onNavigate("/app/jobs/saved/new")}>
          <Plus className="mr-2 h-4 w-4" />
          New Search
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="space-y-3 p-5">
              <div className="h-6 w-3/4 animate-pulse rounded-sm bg-muted dark:bg-muted-dark" />
              <div className="h-4 w-1/2 animate-pulse rounded-sm bg-muted dark:bg-muted-dark" />
              <div className="h-4 w-1/3 animate-pulse rounded-sm bg-muted dark:bg-muted-dark" />
            </Card>
          ))}
        </div>
      ) : searches?.length === 0 ? (
        <EmptyState
          variant="searches"
          title="No saved searches yet"
          action={
            <Button onClick={() => onNavigate("/app/jobs/saved/new")}>
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Search
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(searches ?? []).map((search) => (
            <SavedSearchCard
              key={search.search_id}
              search={search}
              onOpen={() => onNavigate(`/app/jobs/saved/${search.search_id}`)}
              onRun={() => handleRunSearch(search)}
              onDelete={() => setShowDeleteConfirm(search)}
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
  );
}

function SavedSearchCard({
  search,
  onOpen,
  onRun,
  onDelete,
  isRunning,
}: {
  search: JobSearch;
  onOpen: () => void;
  onRun: () => void;
  onDelete: () => void;
  isRunning: boolean;
}) {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <button type="button" onClick={onOpen} className="text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-ink dark:text-ink-dark">{search.keywords}</h3>
            {search.location && (
              <p className="mt-1 flex items-center gap-1 text-sm text-ink-muted dark:text-ink-muted-dark">
                <MapPin className="h-3 w-3" /> {search.location}
              </p>
            )}
          </div>
          <Badge>{search.listings_count ?? 0} jobs</Badge>
        </div>
      </button>

      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted dark:text-ink-muted-dark">
        <span className="flex items-center gap-1">
          <Briefcase className="h-3 w-3" /> {getJobTypeLabel(search.job_type)}
        </span>
        <span className="flex items-center gap-1">
          {search.remote && <Home className="h-3 w-3" />} {getRemoteLabel(search.remote)}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="h-3 w-3" /> {formatFrequency(search.frequency)}
        </span>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-line pt-3 dark:border-line-dark">
        <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
          Last run: {formatRelativeTime(search.last_run_at)}
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" onClick={onRun} loading={isRunning}>
            {!isRunning && <Play className="mr-2 h-4 w-4" />}
            {isRunning ? "Running..." : "Run"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onDelete}
            className="text-danger hover:text-danger dark:text-danger-dark"
            aria-label={`Delete search ${search.keywords}`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

function SavedSearchDetail({ searchId }: { searchId: number }) {
  const { data: searches, isLoading: searchesLoading } = useJobSearches();
  const runSearch = useRunJobSearch();
  const deleteSearch = useDeleteJobSearch();
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();
  const navigate = useNavigate();

  const [page, setPage] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const listings = useSearchListings(searchId, page, 12);

  const search = (searches ?? []).find((s) => s.search_id === searchId);

  const handleRunSearch = async () => {
    try {
      const result = await runSearch.mutateAsync(searchId);
      successToast("Search completed", result.message);
      listings.refetch();
    } catch {
      errorToast("Failed to run search", "Please try again.");
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteSearch.mutateAsync(searchId);
      successToast("Search deleted");
      navigate("/app/jobs/saved");
    } catch {
      errorToast("Failed to delete search", "Please try again.");
    }
  };

  if (searchesLoading) {
    return (
      <Card className="p-8">
        <div className="h-8 w-1/3 animate-pulse rounded-sm bg-muted dark:bg-muted-dark" />
      </Card>
    );
  }

  if (!search) {
    return (
      <EmptyState
        variant="searches"
        title="Search not found"
        description="This saved search doesn't exist or has been removed."
        action={
          <Button asChild>
            <Link to="/app/jobs/saved">Back to Saved Searches</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">Search Details</h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">
            "{search.keywords}" {search.location && `in ${search.location}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleRunSearch} loading={runSearch.isPending}>
            {!runSearch.isPending && <Play className="mr-2 h-4 w-4" />}
            {runSearch.isPending ? "Running..." : "Run Now"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowDeleteConfirm(true)}
            className="text-danger hover:text-danger dark:text-danger-dark"
            aria-label="Delete search"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Job Type</p>
            <p className="font-medium text-ink dark:text-ink-dark">{getJobTypeLabel(search.job_type)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Remote</p>
            <p className="font-medium text-ink dark:text-ink-dark">{getRemoteLabel(search.remote)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Frequency</p>
            <p className="font-medium text-ink dark:text-ink-dark">{formatFrequency(search.frequency)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Last Run</p>
            <p className="font-medium text-ink dark:text-ink-dark">{formatRelativeTime(search.last_run_at)}</p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold tracking-tight text-ink dark:text-ink-dark">
            Results ({listings.data?.total ?? search.listings_count ?? 0} jobs)
          </h2>
          {runSearch.isPending && (
            <span className="flex items-center gap-2 text-sm text-ink-muted dark:text-ink-muted-dark">
              <RefreshCw className="h-4 w-4 animate-spin" /> Scraping job boards...
            </span>
          )}
        </div>

        {listings.isLoading ? (
          <JobCardSkeletonGrid count={3} />
        ) : listings.isError ? (
          <EmptyState
            title="Couldn't load results"
            description="Something went wrong while fetching this search's listings."
            action={
              <Button variant="secondary" onClick={() => listings.refetch()}>
                Try again
              </Button>
            }
          />
        ) : listings.data?.listings.length === 0 ? (
          <EmptyState
            variant="jobs"
            title="No jobs yet"
            description="Run this search to fetch the latest job listings from the job boards."
            action={
              <Button onClick={handleRunSearch} loading={runSearch.isPending}>
                <Play className="mr-2 h-4 w-4" />
                Run Search Now
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {listings.data?.listings.map((job) => <JobCard key={job.listing_id} job={job} />)}
            </div>
            {listings.data && listings.data.total_pages > 1 && (
              <Pagination currentPage={page} totalPages={listings.data.total_pages} onPageChange={setPage} />
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Search"
        message={`Are you sure you want to delete "${search.keywords}"? This will also remove all associated job listings.`}
        confirmText="Delete"
        variant="danger"
        isLoading={deleteSearch.isPending}
      />
    </div>
  );
}
