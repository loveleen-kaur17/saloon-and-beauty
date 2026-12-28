import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  totalItems = 0,
  pageSize = 5,
  currentPage = 1,
  onPageChange,
  label = "items",
  alwaysShow = false,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0 || (!alwaysShow && totalItems <= pageSize)) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * pageSize + 1;
  const endItem = Math.min(totalItems, safePage * pageSize);

  const getPages = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, safePage - 2);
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
          className="elora-page-btn elora-page-nav"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
          <span>Previous</span>
        </button>

        {getPages().map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            className={`elora-page-btn ${pageNum === safePage ? "active" : ""}`}
            onClick={() => onPageChange(pageNum)}
            aria-current={pageNum === safePage ? "page" : undefined}
          >
            {pageNum}
          </button>
        ))}

        <button
          type="button"
          className="elora-page-btn elora-page-nav"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
