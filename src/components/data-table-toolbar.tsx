import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function useDataTable<T>(items: T[], options?: { pageSize?: number; searchFields?: (keyof T)[] }) {
  const pageSize = options?.pageSize ?? 10;
  const searchFields = options?.searchFields ?? [];
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter((item) =>
      searchFields.some((field) => {
        const val = item[field];
        if (val == null) return false;
        return String(val).toLowerCase().includes(q);
      })
    );
  }, [items, search, searchFields]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return { search, setSearch, page: safePage, setPage, totalPages, filtered, paginated, total: filtered.length };
}

export function DataTableToolbar({ search, setSearch, total, placeholder }: {
  search: string;
  setSearch: (v: string) => void;
  total: number;
  placeholder?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Input
        placeholder={placeholder ?? "Search..."}
        value={search}
        onChange={(e) => { setSearch(e.target.value); }}
        className="max-w-xs"
      />
      <span className="text-xs text-muted-foreground whitespace-nowrap">{total} record{total === 1 ? "" : "s"}</span>
    </div>
  );
}

export function DataTablePagination({ page, totalPages, setPage }: {
  page: number;
  totalPages: number;
  setPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between pt-4">
      <p className="text-xs text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let pageNum: number;
          if (totalPages <= 5) {
            pageNum = i + 1;
          } else if (page <= 3) {
            pageNum = i + 1;
          } else if (page >= totalPages - 2) {
            pageNum = totalPages - 4 + i;
          } else {
            pageNum = page - 2 + i;
          }
          return (
            <Button
              key={pageNum}
              variant={pageNum === page ? "default" : "outline"}
              size="sm"
              onClick={() => setPage(pageNum)}
            >
              {pageNum}
            </Button>
          );
        })}
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
