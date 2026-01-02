"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { parseAsInteger, useQueryState } from "nuqs";
import { useCallback, useMemo } from "react";

export interface PaginationConfig {
  totalItems: number;
  defaultPageSize?: number;
  pageSizeOptions?: number[];
  pageParameterKey?: string;
  pageSizeParameterKey?: string;
  siblingCount?: number;
  showPageSizeSelector?: boolean;
  className?: string;
}

export const Pagination = ({
  totalItems,
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  pageParameterKey = "page",
  pageSizeParameterKey = "pageSize",
  siblingCount = 1,
  showPageSizeSelector = true,
  className,
}: PaginationConfig) => {
  // URL query parameter state management
  const [currentPage, setCurrentPage] = useQueryState(
    pageParameterKey,
    parseAsInteger.withDefault(1).withOptions({
      shallow: false,
    })
  );

  const [itemsPerPage, setItemsPerPage] = useQueryState(
    pageSizeParameterKey,
    parseAsInteger.withDefault(defaultPageSize).withOptions({
      shallow: false,
    })
  );

  // Ensure page size is one of the allowed options
  const validatedItemsPerPage = useMemo(() => {
    return pageSizeOptions.includes(itemsPerPage)
      ? itemsPerPage
      : defaultPageSize;
  }, [itemsPerPage, pageSizeOptions, defaultPageSize]);

  // Calculate pagination metadata
  const totalPages = Math.max(1, Math.ceil(totalItems / validatedItemsPerPage));
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;
  const startItem = Math.min(
    (currentPage - 1) * validatedItemsPerPage + 1,
    totalItems
  );
  const endItem = Math.min(currentPage * validatedItemsPerPage, totalItems);

  // Page navigation handlers
  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalPages) {
        setCurrentPage(newPage);
      }
    },
    [setCurrentPage, totalPages]
  );

  const handlePageSizeChange = useCallback(
    (value: string) => {
      const newPageSize = Number.parseInt(value, 10);
      if (pageSizeOptions.includes(newPageSize)) {
        setItemsPerPage(newPageSize);
        // Reset to first page when changing page size to avoid empty pages
        setCurrentPage(1);
      }
    },
    [pageSizeOptions, setItemsPerPage, setCurrentPage]
  );

  const paginationItems = useMemo(() => {
    const getItems = (availableSiblings: number) => {
      const items: Array<number | "ellipsis"> = [];
      const rangeStart = Math.max(1, currentPage - availableSiblings);
      const rangeEnd = Math.min(totalPages, currentPage + availableSiblings);

      // Add first page and ellipsis if needed
      if (rangeStart > 1) {
        items.push(1);
        if (rangeStart > 2) items.push("ellipsis");
      }

      // Add pages in the current range
      for (let i = rangeStart; i <= rangeEnd; i++) {
        items.push(i);
      }

      // Add ellipsis and last page if needed
      if (rangeEnd < totalPages) {
        if (rangeEnd < totalPages - 1) items.push("ellipsis");
        items.push(totalPages);
      }

      return items;
    };

    // Different configurations based on available space
    return {
      // Full desktop view
      desktop: getItems(siblingCount),
      // Tablet view with fewer siblings
      tablet: getItems(Math.min(siblingCount, 1)),
      // Mobile view with minimal siblings
      mobile: getItems(0),
    };
  }, [currentPage, totalPages, siblingCount]);

  // Don't render pagination for single pages
  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        "mt-4 flex flex-col justify-between gap-y-3 sm:flex-row sm:items-center",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-y-2 text-neutral-500 text-xs sm:text-sm dark:text-neutral-400">
        <span className="whitespace-nowrap">
          {startItem}-{endItem} of {totalItems}
        </span>

        {showPageSizeSelector && (
          <div className="ml-auto flex items-center sm:ml-4">
            <span className="mr-2 xs:inline-block hidden">Rows per page:</span>
            <span className="mr-2 xs:hidden">Per page:</span>
            <Select
              value={String(validatedItemsPerPage)}
              onValueChange={handlePageSizeChange}
            >
              <SelectTrigger className="h-7 w-[60px] text-xs">
                <SelectValue placeholder={validatedItemsPerPage} />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <nav
        aria-label="Pagination"
        className="flex items-center justify-center space-x-1 sm:justify-end"
      >
        {/* Always visible navigation controls */}
        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(1)}
          disabled={isFirstPage}
          aria-label="Go to first page"
          className="h-7 w-7 md:h-8 md:w-8"
        >
          <ChevronsLeft className="h-3 w-3 md:h-4 md:w-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={isFirstPage}
          aria-label="Go to previous page"
          className="h-7 w-7 md:h-8 md:w-8"
        >
          <ChevronLeft className="h-3 w-3 md:h-4 md:w-4" />
        </Button>

        {/* Desktop pagination with all items */}
        <div className="hidden items-center space-x-1 md:flex">
          {paginationItems.desktop.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-d-${index}`}
                className="px-2 text-neutral-400"
              >
                •••
              </span>
            ) : (
              <Button
                key={`page-d-${item}`}
                variant={currentPage === item ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={currentPage === item ? "page" : undefined}
                className="h-7 w-7 p-0 md:h-8 md:w-8"
              >
                {item}
              </Button>
            )
          )}
        </div>

        {/* Tablet pagination with fewer items */}
        <div className="hidden items-center space-x-1 sm:flex md:hidden">
          {paginationItems.tablet.map((item, index) =>
            item === "ellipsis" ? (
              <span
                key={`ellipsis-t-${index}`}
                className="px-1 text-neutral-400"
              >
                •••
              </span>
            ) : (
              <Button
                key={`page-t-${item}`}
                variant={currentPage === item ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={currentPage === item ? "page" : undefined}
                className="h-7 w-7 p-0"
              >
                {item}
              </Button>
            )
          )}
        </div>

        {/* Mobile pagination with minimal items */}
        <div className="flex items-center sm:hidden">
          <span className="px-2 font-medium text-xs">
            {currentPage} / {totalPages}
          </span>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={isLastPage}
          aria-label="Go to next page"
          className="h-7 w-7 md:h-8 md:w-8"
        >
          <ChevronRight className="h-3 w-3 md:h-4 md:w-4" />
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={() => handlePageChange(totalPages)}
          disabled={isLastPage}
          aria-label="Go to last page"
          className="h-7 w-7 md:h-8 md:w-8"
        >
          <ChevronsRight className="h-3 w-3 md:h-4 md:w-4" />
        </Button>
      </nav>
    </div>
  );
};
