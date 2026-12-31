import { useParams, Link } from "react-router-dom";
import { useJobListing } from "@/hooks/useJobSearch";
import { useSuccessToast, useErrorToast } from "@/hooks/useToast";
import { MapPin, Briefcase, DollarSign, ExternalLink, Clock, Share2 } from "lucide-react";
import { formatSalary, getBoardLabel, getRemoteLabel, getJobTypeLabel, formatDateTime } from "@/utils/format";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const listingId = parseInt(id || "0", 10);
  const { data: job, isLoading, error } = useJobListing(listingId);
  const successToast = useSuccessToast();
  const errorToast = useErrorToast();

  if (isLoading) {
    return (
      <Card className="mx-auto max-w-3xl p-8">
        <Skeleton className="mb-4 h-8 w-1/3" />
        <Skeleton className="mb-6 h-4 w-1/4" />
        <Skeleton className="mb-2 h-4 w-full" />
        <Skeleton className="mb-2 h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </Card>
    );
  }

  if (error || !job) {
    return (
      <EmptyState
        title="Job not found"
        description="The job you're looking for doesn't exist or has been removed."
        action={
          <Button asChild>
            <Link to="/app/jobs">Back to Jobs</Link>
          </Button>
        }
      />
    );
  }

  const skills = job.skills ?? [];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      successToast("Link copied", "Job link copied to your clipboard.");
    } catch {
      errorToast("Couldn't copy link", "Please copy it from the address bar.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{getBoardLabel(job.board)}</Badge>
          {job.is_remote && (
            <Badge
              variant="outline"
              className="border-good bg-good-soft text-good dark:border-good-dark dark:bg-good-soft-dark dark:text-good-dark"
            >
              {getRemoteLabel(true)}
            </Badge>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={handleShare} title="Copy link" aria-label="Copy job link">
          <Share2 className="h-4 w-4" />
        </Button>
      </div>

      <Card className="space-y-6 p-6">
        <div>
          <h1 className="mb-2 font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">{job.title}</h1>
          <p className="text-lg font-medium text-accent dark:text-accent-dark">{job.company}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-line pt-4 md:grid-cols-4 dark:border-line-dark">
          <div className="flex items-center gap-3 rounded-lg bg-surface-sunken p-3 dark:bg-surface-sunken-dark">
            <MapPin className="h-5 w-5 text-ink-muted dark:text-ink-muted-dark" />
            <div>
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Location</p>
              <p className="text-sm font-medium text-ink dark:text-ink-dark">{job.location || "Not specified"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-surface-sunken p-3 dark:bg-surface-sunken-dark">
            <Briefcase className="h-5 w-5 text-ink-muted dark:text-ink-muted-dark" />
            <div>
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Job Type</p>
              <p className="text-sm font-medium text-ink dark:text-ink-dark">{getJobTypeLabel(job.job_type)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-surface-sunken p-3 dark:bg-surface-sunken-dark">
            <DollarSign className="h-5 w-5 text-ink-muted dark:text-ink-muted-dark" />
            <div>
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Salary</p>
              <p className="text-sm font-medium text-ink dark:text-ink-dark">{formatSalary(job.salary_min, job.salary_max)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-lg bg-surface-sunken p-3 dark:bg-surface-sunken-dark">
            <Clock className="h-5 w-5 text-ink-muted dark:text-ink-muted-dark" />
            <div>
              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Posted</p>
              <p className="text-sm font-medium text-ink dark:text-ink-dark">{formatDateTime(job.created_at)}</p>
            </div>
          </div>
        </div>

        {skills.length > 0 && (
          <div>
            <h3 className="mb-3 font-semibold text-ink dark:text-ink-dark">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill: string) => (
                <Badge key={skill} variant="outline" className="px-3 py-1 text-sm">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {job.description && (
          <div className="border-t border-line pt-4 dark:border-line-dark">
            <h3 className="mb-3 font-semibold text-ink dark:text-ink-dark">Description</h3>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted dark:text-ink-muted-dark">
              {job.description}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-line pt-4 sm:flex-row dark:border-line-dark">
          {job.apply_url && (
            <Button asChild className="flex-1 sm:flex-none">
              <a href={job.apply_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                Apply on {getBoardLabel(job.board)}
              </a>
            </Button>
          )}
          <Button asChild variant="secondary" className="flex-1 sm:flex-none">
            <Link to="/app/jobs">Back to Jobs</Link>
          </Button>
        </div>
      </Card>

      <Card className="bg-surface-sunken p-4 dark:bg-surface-sunken-dark">
        <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
          <div>
            <p className="text-ink-muted dark:text-ink-muted-dark">Source</p>
            <p className="font-medium capitalize text-ink dark:text-ink-dark">{job.board}</p>
          </div>
          <div>
            <p className="text-ink-muted dark:text-ink-muted-dark">Source ID</p>
            <p className="font-mono text-xs text-ink dark:text-ink-dark">{job.board_job_id}</p>
          </div>
          <div>
            <p className="text-ink-muted dark:text-ink-muted-dark">Scraped</p>
            <p className="font-medium text-ink dark:text-ink-dark">{formatDateTime(job.last_scraped_at)}</p>
          </div>
          <div>
            <p className="text-ink-muted dark:text-ink-muted-dark">Status</p>
            <p className="font-medium capitalize text-ink dark:text-ink-dark">{job.scrape_status}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
