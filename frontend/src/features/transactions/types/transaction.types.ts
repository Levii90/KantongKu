export type TransactionType = 'income' | 'expense';

export interface TransactionItem {
  id: number;
  type: TransactionType;
  category_id: number;
  category_name: string;
  amount: number;
  transaction_date: string;
  description: string | null;
}

export interface TransactionPayload {
  type: TransactionType;
  category_id: number;
  amount: number;
  transaction_date: string;
  description?: string;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface TransactionFilters {
  type?: TransactionType | '';
  category_id?: number | '';
  month?: number | '';
  year?: number | '';
  per_page?: number;
  page?: number;
}
