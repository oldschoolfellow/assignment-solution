import React from 'react';

export const Pagination: React.FC<{
  page: number;
  maxPage: number;
  onPageChange: (page: number) => void;
}> = ({ page, maxPage, onPageChange }) => {
  const goFirst = () => onPageChange(1);
  const goLast = () => onPageChange(maxPage);

  return (
    <div className="pagination">
      <button className="page-btn" disabled={page <= 1} onClick={goFirst} aria-label="First page">«</button>

      <span className="page-info">Page {page} / {maxPage}</span>

      <button className="page-btn" disabled={page >= maxPage} onClick={goLast} aria-label="Last page">»</button>
    </div>
  );
};

