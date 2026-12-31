import { formatDistanceToNow, format } from 'date-fns'

export function formatRelativeTime(dateString: string | null | undefined): string {
  if (!dateString) return 'Never'
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true })
  } catch {
    return 'Unknown'
  }
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—'
  try {
    return format(new Date(dateString), 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return '—'
  try {
    return format(new Date(dateString), 'MMM d, yyyy h:mm a')
  } catch {
    return '—'
  }
}

export function formatSalary(min: number | null, max: number | null): string {
  if (!min && !max) return 'Not specified'
  if (min && max) return `$${min}k - $${max}k`
  if (min) return `From $${min}k`
  return `Up to $${max}k`
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num)
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}

export function getJobTypeLabel(type: string): string {
  switch (type) {
    case 'full-time':
      return 'Full-time'
    case 'contract':
      return 'Contract'
    case 'internship':
      return 'Internship'
    default:
      return type
  }
}

export function getBoardLabel(board: string): string {
  switch (board) {
    case 'indeed':
      return 'Indeed'
    case 'glassdoor':
      return 'Glassdoor'
    case 'wellfound':
      return 'Wellfound'
    default:
      return board
  }
}

export function getRemoteLabel(remote: boolean): string {
  return remote ? 'Remote' : 'On-site'
}
export function formatFrequency(frequency: string): string {
  switch (frequency) {
    case '6h':
      return 'Every 6 hours'
    case '24h':
      return 'Every 24 hours'
    default:
      return frequency
  }
}
