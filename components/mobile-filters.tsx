"use client";

import { useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";

export function MobileFilters({
  children,
  count,
}: {
  children: React.ReactNode;
  count: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="mobile-filters">
      <button
        type="button"
        className="button outline"
        onClick={() => dialog.current?.showModal()}
      >
        <SlidersHorizontal size={17} /> Filter and sort properties
        {count > 0 && ` (${count})`}
      </button>
      <dialog
        ref={dialog}
        className="filter-dialog"
        aria-labelledby="filter-dialog-title"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a"))
            dialog.current?.close();
        }}
      >
        <div className="result-head">
          <h2 id="filter-dialog-title">Filter properties</h2>
          <button
            type="button"
            className="button small outline"
            aria-label="Close filters"
            onClick={() => dialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </dialog>
    </div>
  );
}
