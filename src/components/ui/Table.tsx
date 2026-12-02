"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Rows per page; omit to disable pagination. */
  pageSize?: number;
  dense?: boolean;
  empty?: ReactNode;
  caption?: string;
  labels?: { previous: string; next: string; page: (from: number, to: number, total: number) => string };
  className?: string;
}

/** Bordered, horizontally scrollable table with optional client-side pagination. */
export function DataTable<T>({ columns, rows, rowKey, pageSize, dense, empty, caption, labels, className }: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const pages = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  const current = Math.min(page, pages - 1);
  const visible = useMemo(
    () => (pageSize ? rows.slice(current * pageSize, current * pageSize + pageSize) : rows),
    [rows, pageSize, current],
  );
  if (rows.length === 0 && empty) return <>{empty}</>;
  const cell = dense ? "px-3 py-2" : "px-4 py-3";
  return (
    <div className={className}>
      <div className="overflow-x-auto rounded-xl border border-sand-200 bg-white">
        <table className={cn("w-full text-left", dense ? "text-xs" : "text-sm")}>
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="border-b border-sand-200 bg-sand-50 text-xs uppercase tracking-wider text-charcoal-500">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn(cell, "font-semibold", c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <motion.tbody
            key={current}
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.03 } } }}
            className="divide-y divide-sand-200"
          >
            {visible.map((row) => (
              <motion.tr
                key={rowKey(row)}
                variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.25 } } }}
                className="hover:bg-sand-50"
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn(cell, "align-top", c.className)}>
                    {c.cell(row)}
                  </td>
                ))}
              </motion.tr>
            ))}
          </motion.tbody>
        </table>
      </div>
      {pageSize && rows.length > pageSize && (
        <Pagination
          page={current}
          pages={pages}
          onPage={setPage}
          summary={labels?.page(current * pageSize + 1, Math.min(rows.length, (current + 1) * pageSize), rows.length)}
          labels={labels}
        />
      )}
    </div>
  );
}

export interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
  summary?: string;
  labels?: { previous: string; next: string };
}

/** Previous / numbered / next page controls. */
export function Pagination({ page, pages, onPage, summary, labels = { previous: "Previous", next: "Next" } }: PaginationProps) {
  const numbers = Array.from({ length: pages }, (_, i) => i).filter((i) => i === 0 || i === pages - 1 || Math.abs(i - page) <= 1);
  return (
    <nav aria-label="Pagination" className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-xs text-charcoal-500">{summary}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page === 0}
          className="rounded-md p-1.5 text-charcoal-700 hover:bg-forest-50 disabled:opacity-40"
          aria-label={labels.previous}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {numbers.map((n, i) => (
          <span key={n} className="flex items-center">
            {i > 0 && n - numbers[i - 1] > 1 && <span className="px-1 text-charcoal-500">…</span>}
            <button
              type="button"
              onClick={() => onPage(n)}
              aria-current={n === page ? "page" : undefined}
              className={cn(
                "min-w-8 rounded-md px-2 py-1 text-xs font-semibold",
                n === page ? "bg-forest-800 text-white" : "text-charcoal-700 hover:bg-forest-50",
              )}
            >
              {n + 1}
            </button>
          </span>
        ))}
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages - 1}
          className="rounded-md p-1.5 text-charcoal-700 hover:bg-forest-50 disabled:opacity-40"
          aria-label={labels.next}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
