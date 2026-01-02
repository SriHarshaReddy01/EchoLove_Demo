import { z } from "zod";

export const paginationSchema = z.object({
  page: z.preprocess(
    (arg) => (typeof arg === "string" ? Number(arg) : arg),
    z.number().positive().default(1)
  ),
  pageSize: z.preprocess(
    (arg) => (typeof arg === "string" ? Number(arg) : arg),
    z.number().positive().default(10)
  ),
});

export type Pagination = z.infer<typeof paginationSchema>;
