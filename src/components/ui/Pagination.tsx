import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, Fragment } from "react";
import { Button } from "./Button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = useMemo(() => {
    if (totalPages <= 1) return [] as (number | "ellipsis")[];
    const pages: (number | "ellipsis")[] = [];
    const showPages = 2;

    pages.push(1);

    if (currentPage - showPages > 2) {
      pages.push("ellipsis");
    }

    for (let i = Math.max(2, currentPage - showPages); i <= Math.min(totalPages - 1, currentPage + showPages); i++) {
      pages.push(i);
    }

    if (currentPage + showPages < totalPages - 1) {
      pages.push("ellipsis");
    }

    if (totalPages > 1) {
      pages.push(totalPages);
    }

    return pages;
  }, [currentPage, totalPages]);

  if (pages.length === 0) return null;

  return (
    <nav className="flex items-center justify-center gap-1" aria-label="Pagination">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-1">
        {pages.map((page, index) => (
          <Fragment key={index}>
            {page === "ellipsis" ? (
              <span className="px-2 text-ink-muted dark:text-ink-muted-dark">...</span>
            ) : (
              <Button
                variant={page === currentPage ? "primary" : "ghost"}
                size="sm"
                className="min-w-[40px]"
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? "page" : undefined}
              >
                {page}
              </Button>
            )}
          </Fragment>
        ))}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  );
}
