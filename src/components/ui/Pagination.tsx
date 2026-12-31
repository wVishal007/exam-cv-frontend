import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, Fragment } from 'react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = useMemo(() => {
    if (totalPages <= 1) return [] as (number | 'ellipsis')[]
    const pages: (number | 'ellipsis')[] = []
    const showPages = 2

    pages.push(1)

    if (currentPage - showPages > 2) {
      pages.push('ellipsis')
    }

    for (let i = Math.max(2, currentPage - showPages); i <= Math.min(totalPages - 1, currentPage + showPages); i++) {
      pages.push(i)
    }

    if (currentPage + showPages < totalPages - 1) {
      pages.push('ellipsis')
    }

    if (totalPages > 1) {
      pages.push(totalPages)
    }

    return pages
  }, [currentPage, totalPages])

  if (pages.length === 0) return null

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="btn btn-ghost btn-sm btn-icon"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-1">
        {pages.map((page, index) => (
          <Fragment key={index}>
            {page === 'ellipsis' ? (
              <span className="px-2 text-[var(--color-text-muted)]">...</span>
            ) : (
              <button
                onClick={() => onPageChange(page)}
                className={`btn btn-sm min-w-[40px] ${
                  page === currentPage
                    ? 'btn-primary'
                    : 'btn-ghost'
                }`}
              >
                {page}
              </button>
            )}
          </Fragment>
        ))}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="btn btn-ghost btn-sm btn-icon"
        aria-label="Next page"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  )
}