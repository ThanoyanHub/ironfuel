import React from "react";

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <button
        className="rounded-full border border-maroon-100 px-4 py-2 text-sm font-medium text-maroon-500 disabled:opacity-40"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`h-9 w-9 rounded-full text-sm font-semibold transition ${
            p === page ? "bg-maroon-500 text-peach-50" : "text-maroon-500 hover:bg-peach-100"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        className="rounded-full border border-maroon-100 px-4 py-2 text-sm font-medium text-maroon-500 disabled:opacity-40"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
