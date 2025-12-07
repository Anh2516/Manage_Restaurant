import React from 'react';
import './Pagination.css';

const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.totalPages <= 1) {
    return null;
  }

  const { page, totalPages } = pagination;

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      onPageChange(newPage);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={() => handlePageChange(page - 1)}
        disabled={page === 1}
      >
        « Trước
      </button>

      {(() => {
        const pages = getPageNumbers();
        const start = pages[0];
        const end = pages[pages.length - 1];
        
        return (
          <>
            {start > 1 && (
              <>
                <button className="pagination-btn" onClick={() => handlePageChange(1)}>
                  1
                </button>
                {start > 2 && <span className="pagination-ellipsis">...</span>}
              </>
            )}

            {pages.map((num) => (
              <button
                key={num}
                className={`pagination-btn ${num === page ? 'active' : ''}`}
                onClick={() => handlePageChange(num)}
              >
                {num}
              </button>
            ))}

            {end < totalPages && (
              <>
                {end < totalPages - 1 && <span className="pagination-ellipsis">...</span>}
                <button className="pagination-btn" onClick={() => handlePageChange(totalPages)}>
                  {totalPages}
                </button>
              </>
            )}
          </>
        );
      })()}

      <button
        className="pagination-btn"
        onClick={() => handlePageChange(page + 1)}
        disabled={page === totalPages}
      >
        Sau »
      </button>

      <span className="pagination-info">
        Trang {page} / {totalPages} (Tổng: {pagination.total})
      </span>
    </div>
  );
};

export default Pagination;

