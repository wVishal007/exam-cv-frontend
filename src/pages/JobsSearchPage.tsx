import { useState } from "react";
import { useJobListings, useCreateJobSearch } from "@/hooks/useJobSearch";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSuccessToast, useErrorToast } from "@/hooks/useToast";
import { Search, MapPin, Home, Plus } from "lucide-react";
import { JobCard } from "@/components/jobs/JobCard";
import { JobFiltersComponent } from "@/components/jobs/JobFilters";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { JobCardSkeletonGrid } from "@/components/ui/JobCardSkeleton";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import type { JobFilters, JobSearchCreate } from "@/types/jobSearch";

const emptyCreateForm: JobSearchCreate = {
  keywords: "",
  location: "",
  remote: false,
  job_type: "full-time",
  frequency: "6h",
};

export function JobsSearchPage() {
  const [filters, setFilters] = useState<JobFilters>({
    keywords: "",
    location: "",
    remote: undefined,
    job_type: undefined,
    board: undefined,
    skills: undefined,
    salary_min: undefined,
    salary_max: undefined,
    page: 1,
    per_page: 20,
  });
  const [showCreateSearch, setShowCreateSearch] = useState(false);
  const [createSearchForm, setCreateSearchForm] = useState<JobSearchCreate>(emptyCreateForm);

  const debouncedFilters = useDebouncedValue(filters, 400);
  const { data, isLoading, isError, refetch } = useJobListings(debouncedFilters);
  const createSearch = useCreateJobSearch();
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();

  const handleFilterChange = (newFilters: Partial<JobFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const hasActiveFilters =
    (filters.location ?? "") !== "" ||
    filters.remote !== undefined ||
    filters.job_type !== undefined ||
    filters.board !== undefined ||
    (filters.skills?.length ?? 0) > 0 ||
    filters.salary_min !== undefined ||
    filters.salary_max !== undefined;

  const openCreateSearch = () => {
    setCreateSearchForm({
      keywords: filters.keywords ?? "",
      location: filters.location ?? "",
      remote: filters.remote === true,
      job_type: (filters.job_type as JobSearchCreate["job_type"]) || "full-time",
      frequency: "6h",
    });
    setShowCreateSearch(true);
  };

  const handleCreateSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSearch.mutateAsync(createSearchForm);
      setShowCreateSearch(false);
      setCreateSearchForm(emptyCreateForm);
      successToast("Saved search created", `We'll look for "${createSearchForm.keywords}" every ${createSearchForm.frequency === "6h" ? "6 hours" : "24 hours"}.`);
    } catch {
      errorToast("Failed to save search", "Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">Job Search</h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">
            Search across Indeed, Glassdoor, and Wellfound
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={filters.remote === true ? "primary" : "secondary"}
            onClick={() => handleFilterChange({ remote: filters.remote === true ? undefined : true })}
            aria-pressed={filters.remote === true}
          >
            <Home className="mr-2 h-4 w-4" />
            {filters.remote === true ? "Remote Only" : "All Locations"}
          </Button>
          <Button onClick={openCreateSearch}>
            <Plus className="mr-2 h-4 w-4" />
            Save Search
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilters((prev) => ({ ...prev, page: 1 }));
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-4"
        >
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="keywords">Keywords</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" />
              <Input
                id="keywords"
                type="text"
                className="pl-10"
                placeholder="Python, React, Senior Engineer..."
                value={filters.keywords ?? ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, keywords: e.target.value, page: 1 }))}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" />
              <Input
                id="location"
                type="text"
                className="pl-10"
                placeholder="San Francisco, NY..."
                value={filters.location ?? ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value, page: 1 }))}
              />
            </div>
          </div>
          <div className="flex items-end">
            <Button type="submit" className="w-full">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </div>
        </form>
      </Card>

      <JobFiltersComponent
        filters={filters}
        onChange={handleFilterChange}
        hasActiveFilters={hasActiveFilters}
        onClear={() =>
          setFilters({
            keywords: "",
            location: "",
            remote: undefined,
            job_type: undefined,
            board: undefined,
            skills: undefined,
            salary_min: undefined,
            salary_max: undefined,
            page: 1,
            per_page: 20,
          })
        }
      />

      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-sm text-ink-muted dark:text-ink-muted-dark">
            <span>
              {data?.total ?? 0} {data?.total === 1 ? "job" : "jobs"} found
            </span>
            {hasActiveFilters && <Badge>Filtered</Badge>}
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="per_page" className="text-sm text-ink-muted dark:text-ink-muted-dark">
              Per page:
            </Label>
            <Select
              id="per_page"
              className="w-auto"
              value={filters.per_page}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, per_page: parseInt(e.target.value, 10), page: 1 }))
              }
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </Select>
          </div>
        </div>

        {isLoading && !data ? (
          <JobCardSkeletonGrid count={6} />
        ) : isError ? (
          <EmptyState
            title="Couldn't load jobs"
            description="Something went wrong while fetching listings. Please try again."
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        ) : data?.listings.length === 0 ? (
          <EmptyState
            variant="jobs"
            title="No jobs found"
            action={
              <Button onClick={openCreateSearch}>
                <Plus className="mr-2 h-4 w-4" />
                Create Saved Search
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data?.listings.map((job) => <JobCard key={job.listing_id} job={job} />)}
            </div>

            {data && data.total_pages > 1 && (
              <Pagination currentPage={data.page} totalPages={data.total_pages} onPageChange={handlePageChange} />
            )}
          </>
        )}
      </div>

      <Dialog open={showCreateSearch} onOpenChange={setShowCreateSearch}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Saved Search</DialogTitle>
            <DialogDescription>We'll run this search automatically and collect new matching jobs.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSearch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-keywords">
                Keywords <span className="text-danger dark:text-danger-dark">*</span>
              </Label>
              <Input
                id="create-keywords"
                type="text"
                placeholder="Python, React, Senior Engineer..."
                value={createSearchForm.keywords}
                onChange={(e) => setCreateSearchForm((prev) => ({ ...prev, keywords: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="create-location">Location</Label>
              <Input
                id="create-location"
                type="text"
                placeholder="San Francisco, New York, Remote..."
                value={createSearchForm.location ?? ""}
                onChange={(e) => setCreateSearchForm((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Work Type</Label>
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 transition-colors hover:border-accent dark:border-line-dark">
                  <input
                    type="radio"
                    name="remote"
                    checked={createSearchForm.remote === true}
                    onChange={() => setCreateSearchForm((prev) => ({ ...prev, remote: true }))}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <div>
                    <p className="font-medium text-ink dark:text-ink-dark">Remote Only</p>
                    <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Show only remote positions</p>
                  </div>
                </label>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 transition-colors hover:border-accent dark:border-line-dark">
                  <input
                    type="radio"
                    name="remote"
                    checked={createSearchForm.remote !== true}
                    onChange={() => setCreateSearchForm((prev) => ({ ...prev, remote: false }))}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <div>
                    <p className="font-medium text-ink dark:text-ink-dark">All Locations</p>
                    <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Include on-site and hybrid roles</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-job_type">Job Type</Label>
                <Select
                  id="create-job_type"
                  value={createSearchForm.job_type}
                  onChange={(e) =>
                    setCreateSearchForm((prev) => ({
                      ...prev,
                      job_type: (e.target.value || "full-time") as JobSearchCreate["job_type"],
                    }))
                  }
                >
                  <option value="full-time">Full-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="create-frequency">Frequency</Label>
                <Select
                  id="create-frequency"
                  value={createSearchForm.frequency}
                  onChange={(e) =>
                    setCreateSearchForm((prev) => ({
                      ...prev,
                      frequency: (e.target.value || "6h") as JobSearchCreate["frequency"],
                    }))
                  }
                >
                  <option value="6h">Every 6 hours</option>
                  <option value="24h">Every 24 hours</option>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setShowCreateSearch(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={createSearch.isPending}>
                Save Search
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
