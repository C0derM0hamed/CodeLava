import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

export interface BlogPaginationProps {
  page: number;
  pageCount: number;
  label: string;
  status: string;
  previousLabel: string;
  nextLabel: string;
  hrefFor: (page: number) => string;
}

export function BlogPagination({
  page,
  pageCount,
  label,
  status,
  previousLabel,
  nextLabel,
  hrefFor,
}: BlogPaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav
      aria-label={label}
      className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#151c2c]/10 pt-8"
    >
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} rel="prev" className="blg-page-btn group" data-cursor="pointer">
          <ArrowLeft
            aria-hidden="true"
            className="rtl-flip size-4 text-[#e45500] transition-transform duration-200 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
          />
          <span>{previousLabel}</span>
        </Link>
      ) : (
        <span aria-hidden="true" className="hidden sm:block sm:w-28" />
      )}

      <p
        className="rounded-full border border-[#151c2c]/10 bg-white px-4 py-1.5 text-sm font-semibold text-[#444b5d] shadow-[0_6px_16px_-10px_rgba(21,28,44,0.16)] tabular-nums"
        aria-current="page"
      >
        {status}
      </p>

      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} rel="next" className="blg-page-btn group" data-cursor="pointer">
          <span>{nextLabel}</span>
          <ArrowRight
            aria-hidden="true"
            className="rtl-flip size-4 text-[#e45500] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
          />
        </Link>
      ) : (
        <span aria-hidden="true" className="hidden sm:block sm:w-28" />
      )}
    </nav>
  );
}
