import { useNavigate } from "react-router-dom";
import { MapPin, Briefcase, DollarSign, Building2, ExternalLink, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatSalary, getBoardLabel, getRemoteLabel, getJobTypeLabel, formatDate } from "@/utils/format";
import type { JobListing } from "@/types/jobSearch";

interface JobCardProps {
  job: JobListing;
}

export function JobCard({ job }: JobCardProps) {
  const navigate = useNavigate();
  const hasSalary = job.salary_min || job.salary_max;
  const skills = job.skills ?? [];
  const topSkills = skills.slice(0, 4);

  const openDetail = () => navigate(`/app/jobs/${job.listing_id}`);

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={(e) => {
        if (e.key === "Enter") openDetail();
      }}
      className="group cursor-pointer p-5 transition-shadow duration-200 hover:border-accent/40 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-accent"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge>{getBoardLabel(job.board)}</Badge>
        {job.is_remote && (
          <Badge variant="outline" className="border-good bg-good-soft text-good dark:border-good-dark dark:bg-good-soft-dark dark:text-good-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {getRemoteLabel(true)}
          </Badge>
        )}
      </div>

      <h3 className="mb-1.5 line-clamp-2 text-lg font-semibold text-ink transition-colors group-hover:text-accent dark:text-ink-dark dark:group-hover:text-accent-dark">
        {job.title}
      </h3>

      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-accent-soft transition-transform duration-200 group-hover:scale-105 dark:bg-accent-soft-dark">
          <Building2 className="h-5 w-5 text-accent dark:text-accent-dark" />
        </div>
        <p className="truncate text-sm font-medium text-accent dark:text-accent-dark">{job.company}</p>
      </div>

      <div className="mb-4 space-y-2.5 text-sm text-ink-muted dark:text-ink-muted-dark">
        {job.location && (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Briefcase className="h-4 w-4 flex-shrink-0" />
          <span>{getJobTypeLabel(job.job_type)}</span>
        </div>

        {hasSalary && (
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 flex-shrink-0" />
            <span className="font-semibold text-ink dark:text-ink-dark">{formatSalary(job.salary_min, job.salary_max)}</span>
            <span className="text-xs">/yr</span>
          </div>
        )}
      </div>

      {skills.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {topSkills.map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-line bg-surface-sunken px-2.5 py-1 text-xs text-ink-muted transition-colors dark:border-line-dark dark:bg-surface-sunken-dark dark:text-ink-muted-dark"
            >
              {skill}
            </span>
          ))}
          {skills.length > 4 && (
            <Badge variant="outline">+{skills.length - 4} more</Badge>
          )}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-line pt-3 dark:border-line-dark">
        <div className="flex items-center gap-2 text-xs text-ink-muted dark:text-ink-muted-dark">
          <Clock className="h-3.5 w-3.5" />
          <span>Posted {formatDate(job.created_at)}</span>
        </div>
        {job.apply_url && (
          <Button asChild size="sm">
            <a
              href={job.apply_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={`Apply on ${getBoardLabel(job.board)}`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Apply
            </a>
          </Button>
        )}
      </div>
    </Card>
  );
}
