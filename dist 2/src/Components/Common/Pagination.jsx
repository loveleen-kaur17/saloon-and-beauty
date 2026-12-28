import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  totalItems = 0,
  pageSize = 8,
  currentPage = 1,
  onPageChange,
  label = "items",
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, currentPage * pageSize);

  const getPages = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="elora-pagination" role="navigation" aria-label={`Pagination for ${label}`}>
      <span className="elora-pagination-info">
        Showing {startItem}–{endItem} of {totalItems} {label}
      </span>
      <div className="elora-pagination-controls">
        <button
          type="button"
          className="elora-page-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        {getPages().map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            className={`elora-page-btn ${pageNum === currentPage ? "active" : ""}`}
            onClick={() => onPageChange(pageNum)}
            aria-current={pageNum === currentPage ? "page" : undefined}
          >
            {pageNum}
          </button>
        ))}

        <button
          type="button"
          className="elora-page-btn"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
