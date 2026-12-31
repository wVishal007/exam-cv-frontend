import { useState } from "react";
import { SlidersHorizontal, ChevronDown, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import type { JobFilters } from "@/types/jobSearch";

interface JobFiltersProps {
  filters: JobFilters;
  onChange: (filters: Partial<JobFilters>) => void;
  hasActiveFilters: boolean;
  onClear: () => void;
}

export function JobFiltersComponent({ filters, onChange, hasActiveFilters, onClear }: JobFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <Card className="p-4">
      <button
        type="button"
        onClick={() => setShowAdvanced((prev) => !prev)}
        className="flex items-center gap-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
        aria-expanded={showAdvanced}
      >
        <SlidersHorizontal className="h-4 w-4" />
        Advanced Filters
        {hasActiveFilters && <Badge>Active</Badge>}
        <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`} />
      </button>

      {showAdvanced && (
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-3 dark:border-line-dark">
          <div className="space-y-2">
            <Label htmlFor="job_type">Job Type</Label>
            <Select
              id="job_type"
              value={filters.job_type || ""}
              onChange={(e) => onChange({ job_type: e.target.value || undefined })}
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="board">Job Board</Label>
            <Select
              id="board"
              value={filters.board || ""}
              onChange={(e) => onChange({ board: (e.target.value || undefined) as JobFilters["board"] })}
            >
              <option value="">All Boards</option>
              <option value="indeed">Indeed</option>
              <option value="glassdoor">Glassdoor</option>
              <option value="wellfound">Wellfound</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Skills</Label>
            <Input
              id="skills"
              type="text"
              placeholder="Python, React, SQL..."
              value={filters.skills?.join(", ") ?? ""}
              onChange={(e) => {
                const skills = e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                onChange({ skills: skills.length > 0 ? skills : undefined });
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="salary_min">Min Salary (k/year)</Label>
            <Input
              id="salary_min"
              type="number"
              min={0}
              placeholder="e.g. 120"
              value={filters.salary_min ?? ""}
              onChange={(e) =>
                onChange({ salary_min: e.target.value ? parseInt(e.target.value, 10) : undefined })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="salary_max">Max Salary (k/year)</Label>
            <Input
              id="salary_max"
              type="number"
              min={0}
              placeholder="e.g. 200"
              value={filters.salary_max ?? ""}
              onChange={(e) =>
                onChange({ salary_max: e.target.value ? parseInt(e.target.value, 10) : undefined })
              }
            />
          </div>

          <div className="flex flex-col justify-end gap-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={filters.remote === true}
                onChange={(e) => onChange({ remote: e.target.checked ? true : undefined })}
                className="h-4 w-4 rounded border-line-strong accent-[var(--color-accent)] dark:border-line-strong-dark"
              />
              <span className="text-sm text-ink dark:text-ink-dark">Remote Only</span>
            </label>
            <Button type="button" variant="ghost" onClick={onClear} className="justify-start">
              <X className="mr-2 h-4 w-4" />
              Clear All
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
