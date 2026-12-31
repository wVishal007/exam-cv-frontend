import { useParams } from 'react-router-dom';
import { useJobListing } from '@/hooks/useJobSearch';
import { MapPin, Briefcase, DollarSign, ExternalLink, Clock, Share2 } from 'lucide-react';
import { formatSalary, getBoardLabel, getRemoteLabel, getJobTypeLabel, formatDateTime } from '@/utils/format';

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const listingId = parseInt(id || '0');
  const { data: job, isLoading, error } = useJobListing(listingId);

  if (isLoading) {
    return (
      <div className="card p-8 animate-pulse">
        <div className="skeleton h-8 w-1/3 mb-4" />
        <div className="skeleton h-4 w-1/4 mb-6" />
        <div className="skeleton h-4 w-full mb-2" />
        <div className="skeleton h-4 w-3/4 mb-2" />
        <div className="skeleton h-4 w-1/2" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="empty-state">
        <Briefcase className="empty-state-icon" />
        <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">Job not found</h3>
        <p>The job you're looking for doesn't exist or has been removed.</p>
        <a href="/jobs" className="btn btn-primary mt-4">Back to Jobs</a>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="badge badge-primary">{getBoardLabel(job.board)}</span>
          {job.is_remote && <span className="badge badge-success">{getRemoteLabel(true)}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost btn-sm btn-icon" title="Share">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">{job.title}</h1>
          <p className="text-[var(--color-primary)] text-lg font-medium">{job.company}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-3 p-3 bg-[var(--color-bg)] rounded-lg">
            <MapPin className="w-5 h-5 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Location</p>
              <p className="font-medium text-sm">{job.location || 'Not specified'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[var(--color-bg)] rounded-lg">
            <Briefcase className="w-5 h-5 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Job Type</p>
              <p className="font-medium text-sm">{getJobTypeLabel(job.job_type)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[var(--color-bg)] rounded-lg">
            <DollarSign className="w-5 h-5 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Salary</p>
              <p className="font-medium text-sm">{formatSalary(job.salary_min, job.salary_max)}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-[var(--color-bg)] rounded-lg">
            <Clock className="w-5 h-5 text-[var(--color-text-muted)]" />
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Posted</p>
              <p className="font-medium text-sm">{formatDateTime(job.created_at)}</p>
            </div>
          </div>
        </div>

        {job.skills.length > 0 && (
          <div>
            <h3 className="font-semibold text-[var(--color-text)] mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {job.skills.map((skill: string) => (
                <span
                  key={skill}
                  className="px-3 py-1 text-sm rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] border border-[var(--color-primary)]/20"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {job.description && (
          <div className="pt-4 border-t border-[var(--color-border)]">
            <h3 className="font-semibold text-[var(--color-text)] mb-3">Description</h3>
            <div className="prose prose-sm max-w-none text-[var(--color-text-muted)] whitespace-pre-wrap">
              {job.description}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-[var(--color-border)]">
          {job.apply_url && (
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary flex-1 sm:flex-none"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Apply on {getBoardLabel(job.board)}
            </a>
          )}
          <button className="btn btn-secondary flex-1 sm:flex-none">Save Job</button>
        </div>
      </div>

      <div className="card p-4 bg-[var(--color-bg)]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-[var(--color-text-muted)]">Source</p>
            <p className="font-medium capitalize">{job.board}</p>
          </div>
          <div>
            <p className="text-[var(--color-text-muted)]">Source ID</p>
            <p className="font-medium font-mono text-xs">{job.board_job_id}</p>
          </div>
          <div>
            <p className="text-[var(--color-text-muted)]">Scraped</p>
            <p className="font-medium">{formatDateTime(job.last_scraped_at)}</p>
          </div>
          <div>
            <p className="text-[var(--color-text-muted)]">Status</p>
            <p className="font-medium capitalize">{job.scrape_status}</p>
          </div>
        </div>
      </div>
    </div>
  )
}