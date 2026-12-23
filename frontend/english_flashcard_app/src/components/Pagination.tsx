import { memo } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

interface PaginationProps {
  current_page: number;
  total_pages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const Pagination = memo(({
  current_page,
  total_pages,
  onPageChange,
  className = "mb-3 mt-3",
}: PaginationProps) => {
  const handlePrevious = () => {
    if (current_page > 1) {
      onPageChange(current_page - 1);
    }
  };

  const handleNext = () => {
    if (current_page < total_pages) {
      onPageChange(current_page + 1);
    }
  };

  const handlePageClick = (page) => {
    if (page !== current_page) {
      onPageChange(page);
    }
  };

  const renderPageNumbers = () => {
    const normalizedCurrentPage = Math.min(
      Math.max(Number(current_page) || 1, 1),
      total_pages,
    );
    const normalizedTotalPages = Math.max(Number(total_pages) || 1, 1);
    const siblingCount = 1;
    const visiblePages = new Set([1, normalizedTotalPages]);

    for (
      let page = normalizedCurrentPage - siblingCount;
      page <= normalizedCurrentPage + siblingCount;
      page++
    ) {
      if (page > 1 && page < normalizedTotalPages) {
        visiblePages.add(page);
      }
    }

    const sortedPages = [...visiblePages].sort((a, b) => a - b);
    const items = [];

    sortedPages.forEach((page, index) => {
      const previousPage = sortedPages[index - 1];
      if (previousPage && page - previousPage > 1) {
        const middlePage = Math.floor((previousPage + page) / 2);
        items.push(
          <li key={`ellipsis-${previousPage}-${page}`} className="page-item">
            <button
              className="page-link"
              onClick={() => handlePageClick(middlePage)}
              aria-label={`Jump to middle page ${middlePage}`}
              title={`Go to page ${middlePage}`}
            >
              …
            </button>
          </li>,
        );
      }

      items.push(
        <li
          key={page}
          className={`page-item ${page === normalizedCurrentPage ? "active" : ""}`}
        >
          <button
            className="page-link"
            onClick={() => handlePageClick(page)}
            aria-label={`Go to page ${page}`}
            aria-current={page === normalizedCurrentPage ? "page" : undefined}
          >
            {page}
          </button>
        </li>,
      );
    });

    return items;
  };

  return (
    <div className={`pagination-container ${className}`}>
      <div className="pagination-info">
        <ul className="pagination">
          <li className={`page-item ${current_page == 1 ? "disabled" : ""}`}>
            <button
              className="page-link"
              onClick={handlePrevious}
              disabled={current_page == 1}
            >
              « Pre
            </button>
          </li>
          {renderPageNumbers()}
          <li
            className={`page-item ${
              current_page == total_pages ? "disabled" : ""
            }`}
          >
            <button
              className="page-link"
              onClick={handleNext}
              disabled={current_page == total_pages}
            >
              Next »
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
});

export default Pagination;