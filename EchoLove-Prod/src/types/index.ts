export type OffsetPaginationOptions<T> = {
  page?: number;
  pageSize?: number;
  where?: T;
  orderBy?: Record<string, "asc" | "desc">;
};

export type PaginatedResult<T> = {
  data: T[];
  pagination: {
    totalCount: number;
    pageSize: number;
    currentPage?: number;
    totalPages?: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    nextCursor?: string;
    prevCursor?: string;
  };
};
