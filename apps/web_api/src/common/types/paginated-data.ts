import { IPagination } from './pagination';

export type IPaginatedData<T> = {
  data: T[];
  pagination: IPagination & { total: number };
};
