import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCreateJobSearch } from '@/hooks/useJobSearch'
import { ArrowLeft, Briefcase, MapPin, Home, Save } from 'lucide-react'
import type { JobSearchCreate } from '@/types/jobSearch'

export function NewSearchPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const createSearch = useCreateJobSearch()

  const [formData, setFormData] = useState<JobSearchCreate>({
    keywords: searchParams.get('keywords') || '',
    location: searchParams.get('location') || '',
    remote: searchParams.get('remote') === 'true',
    job_type: (searchParams.get('job_type') as JobSearchCreate['job_type']) || 'full-time',
    frequency: (searchParams.get('frequency') as JobSearchCreate['frequency']) || '6h',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createSearch.mutateAsync(formData)
      navigate('/jobs/saved')
    } catch (error) {
      console.error('Failed to create search:', error)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-ghost btn-icon"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Create Saved Search</h1>
          <p className="text-[var(--color-text-muted)]">Get automatic job matches delivered to you</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <div>
          <label htmlFor="keywords" className="label">Keywords <span className="text-[var(--color-error)]">*</span></label>
          <input
            id="keywords"
            type="text"
            className="input"
            placeholder="Python, React, Senior Engineer, Machine Learning..."
            value={formData.keywords}
            onChange={(e) => setFormData(prev => ({ ...prev, keywords: e.target.value }))}
            required
          />
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Enter skills, job titles, or technologies. Multiple terms will be searched together.
          </p>
        </div>

        <div>
          <label htmlFor="location" className="label">Location</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-light)]" />
            <input
              id="location"
              type="text"
              className="input pl-10"
              placeholder="San Francisco, New York, London, Remote..."
              value={formData.location}
              onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            />
          </div>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Leave empty for worldwide. Use city, state, or country names.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="label">Work Type</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-light)]/50 transition-colors">
                <input
                  type="radio"
                  name="remote"
                  checked={formData.remote === true}
                  onChange={() => setFormData(prev => ({ ...prev, remote: true }))}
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
                  checked={formData.remote !== true}
                  onChange={() => setFormData(prev => ({ ...prev, remote: false }))}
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
            <label htmlFor="job_type" className="label">Job Type</label>
            <select
              id="job_type"
              className="input select"
              value={formData.job_type}
              onChange={(e) => setFormData(prev => ({ ...prev, job_type: e.target.value as JobSearchCreate['job_type'] }))}
            >
              <option value="full-time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="frequency" className="label">How often to run</label>
          <select
            id="frequency"
            className="input select"
            value={formData.frequency}
            onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value as JobSearchCreate['frequency'] }))}
          >
            <option value="6h">Every 6 hours</option>
            <option value="24h">Every 24 hours</option>
          </select>
          <p className="text-xs text-[var(--color-text-muted)] mt-1">
            Automatic runs. You can also run manually anytime from the dashboard.
          </p>
        </div>

        <div className="bg-[var(--color-bg)] rounded-lg p-4 border border-[var(--color-border)]">
          <h4 className="font-medium text-[var(--color-text)] mb-3">Search Preview</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[var(--color-text-muted)]" />
              <span><strong>Keywords:</strong> {formData.keywords || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[var(--color-text-muted)]" />
              <span><strong>Location:</strong> {formData.location || 'Anywhere'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Home className="w-4 h-4 text-[var(--color-text-muted)]" />
              <span><strong>Type:</strong> {formData.remote ? 'Remote only' : 'All locations'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span><strong>Job Type:</strong> {formData.job_type}</span>
            </div>
            <div className="flex items-center gap-2">
              <span><strong>Frequency:</strong> {formData.frequency === '6h' ? 'Every 6 hours' : 'Every 24 hours'}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-end pt-4 border-t border-[var(--color-border)]">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={createSearch.isPending} className="btn btn-primary">
            {createSearch.isPending ? 'Saving...' : 'Save Search'}
            <Save className="w-4 h-4 ml-2" />
          </button>
        </div>
      </form>
    </div>
  )
}