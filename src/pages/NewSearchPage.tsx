import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useCreateJobSearch } from "@/hooks/useJobSearch";
import { useErrorToast } from "@/hooks/useToast";
import { ArrowLeft, Briefcase, MapPin, Home, Save } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Select } from "@/components/ui/Select";
import type { JobSearchCreate } from "@/types/jobSearch";

export function NewSearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const createSearch = useCreateJobSearch();
  const errorToast = useErrorToast();

  const [formData, setFormData] = useState<JobSearchCreate>({
    keywords: searchParams.get("keywords") || "",
    location: searchParams.get("location") || "",
    remote: searchParams.get("remote") === "true",
    job_type: (searchParams.get("job_type") as JobSearchCreate["job_type"]) || "full-time",
    frequency: (searchParams.get("frequency") as JobSearchCreate["frequency"]) || "6h",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createSearch.mutateAsync(formData);
      navigate("/app/jobs/saved");
    } catch {
      errorToast("Failed to create search", "Please try again.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Go back">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink dark:text-ink-dark">Create Saved Search</h1>
          <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">Get automatic job matches delivered to you</p>
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="keywords">
              Keywords <span className="text-danger dark:text-danger-dark">*</span>
            </Label>
            <Input
              id="keywords"
              type="text"
              placeholder="Python, React, Senior Engineer, Machine Learning..."
              value={formData.keywords}
              onChange={(e) => setFormData((prev) => ({ ...prev, keywords: e.target.value }))}
              required
            />
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
              Enter skills, job titles, or technologies. Multiple terms will be searched together.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" />
              <Input
                id="location"
                type="text"
                className="pl-10"
                placeholder="San Francisco, New York, London, Remote..."
                value={formData.location ?? ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
              />
            </div>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
              Leave empty for worldwide. Use city, state, or country names.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Work Type</Label>
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-line p-3 transition-colors hover:border-accent dark:border-line-dark">
                  <input
                    type="radio"
                    name="remote"
                    checked={formData.remote === true}
                    onChange={() => setFormData((prev) => ({ ...prev, remote: true }))}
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
                    checked={formData.remote !== true}
                    onChange={() => setFormData((prev) => ({ ...prev, remote: false }))}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <div>
                    <p className="font-medium text-ink dark:text-ink-dark">All Locations</p>
                    <p className="text-xs text-ink-muted dark:text-ink-muted-dark">Include on-site and hybrid roles</p>
                  </div>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="job_type">Job Type</Label>
              <Select
                id="job_type"
                value={formData.job_type}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, job_type: e.target.value as JobSearchCreate["job_type"] }))
                }
              >
                <option value="full-time">Full-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="frequency">How often to run</Label>
            <Select
              id="frequency"
              value={formData.frequency}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, frequency: e.target.value as JobSearchCreate["frequency"] }))
              }
            >
              <option value="6h">Every 6 hours</option>
              <option value="24h">Every 24 hours</option>
            </Select>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
              Automatic runs. You can also run manually anytime from the dashboard.
            </p>
          </div>

          <div className="rounded-lg border border-line bg-surface-sunken p-4 dark:border-line-dark dark:bg-surface-sunken-dark">
            <h4 className="mb-3 font-medium text-ink dark:text-ink-dark">Search Preview</h4>
            <div className="space-y-2 text-sm text-ink-muted dark:text-ink-muted-dark">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                <span>
                  <strong className="text-ink dark:text-ink-dark">Keywords:</strong> {formData.keywords || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>
                  <strong className="text-ink dark:text-ink-dark">Location:</strong> {formData.location || "Anywhere"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Home className="h-4 w-4" />
                <span>
                  <strong className="text-ink dark:text-ink-dark">Type:</strong>{" "}
                  {formData.remote ? "Remote only" : "All locations"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>
                  <strong className="text-ink dark:text-ink-dark">Job Type:</strong> {formData.job_type}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>
                  <strong className="text-ink dark:text-ink-dark">Frequency:</strong>{" "}
                  {formData.frequency === "6h" ? "Every 6 hours" : "Every 24 hours"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-end gap-3 border-t border-line pt-4 sm:flex-row dark:border-line-dark">
            <Button type="button" variant="secondary" asChild>
              <Link to="/app/jobs/saved">Cancel</Link>
            </Button>
            <Button type="submit" loading={createSearch.isPending}>
              Save Search
              <Save className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
