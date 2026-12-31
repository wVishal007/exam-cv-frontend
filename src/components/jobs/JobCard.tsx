import { NavLink } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Building2, ExternalLink, Clock } from 'lucide-react';
import { formatSalary, getBoardLabel, getRemoteLabel, getJobTypeLabel, formatDate } from '@/utils/format';
import type { JobListing } from '@/types/jobSearch';

interface JobCardProps {
  job: JobListing;
}

export function JobCard({ job }: JobCardProps) {
  const hasSalary = job.salary_min || job.salary_max;
  const topSkills = job.skills.slice(0, 4);

  return (
    <NavLink to={`/jobs/${job.listing_id}`} className="card p-5 block hover:shadow-lg transition-all duration-200 hover:border-accent/30 group">
      {/* Header: Board badge + Remote badge */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="badge badge-primary text-xs font-medium px-2.5 py-1">{getBoardLabel(job.board)}</span>
          {job.is_remote && (
            <span className="badge badge-success text-xs font-medium px-2.5 py-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {getRemoteLabel(true)}
            </span>
          )}
        </div>
      </div>

      {/* Job Title - prominent */}
      <h3 className="text-lg font-semibold text-[var(--color-text)] mb-1.5 line-clamp-2 group-hover:text-accent transition-colors">
        {job.title}
      </h3>

      {/* Company - with logo placeholder */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-light)] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
          <Building2 className="w-5 h-5 text-[var(--color-primary)]" />
        </div>
        <p className="text-[var(--color-primary)] font-medium text-sm truncate">
          {job.company}
        </p>
      </div>

      {/* Meta info - Location, Job Type, Salary */}
      <div className="space-y-2.5 text-sm text-[var(--color-text-muted)] mb-4">
        {job.location && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 flex-shrink-0 text-[var(--color-text-light)]" />
            <span className="truncate">{job.location}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 flex-shrink-0 text-[var(--color-text-light)]" />
          <span>{getJobTypeLabel(job.job_type)}</span>
        </div>

        {hasSalary && (
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 flex-shrink-0 text-[var(--color-text-light)]" />
            <span className="font-semibold text-[var(--color-text)]">{formatSalary(job.salary_min, job.salary_max)}</span>
            <span className="text-xs text-[var(--color-text-light)]">/yr</span>
          </div>
        )}
      </div>

      {/* Skills - pill style */}
      {job.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {topSkills.map((skill) => (
            <span
              key={skill}
              className="px-2.5 py-1 text-xs rounded-full bg-[var(--color-surface-hover)] text-[var(--color-text-muted)] border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] transition-all duration-200"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 4 && (
            <span className="px-2.5 py-1 text-xs rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] border border-[var(--color-primary)]/30">
              +{job.skills.length - 4} more
            </span>
          )}
        </div>
      )}

      {/* Footer: Posted date + Apply button */}
      <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)]">
        <div className="flex items-center gap-2 text-xs text-[var(--color-text-light)]">
          <Clock className="w-3.5 h-3.5" />
          <span>Posted {formatDate(job.created_at)}</span>
        </div>
        <div className="flex items-center gap-2">
          {job.apply_url && (
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm flex items-center gap-1.5 group"
              onClick={(e) => e.stopPropagation()}
              title={`Apply on ${getBoardLabel(job.board)}`}
            >
              <ExternalLink className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              <span className="font-medium">Apply</span>
            </a>
          )}
        </div>
      </div>
    </NavLink>
  )
}