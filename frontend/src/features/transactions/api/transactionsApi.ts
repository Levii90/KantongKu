import { api } from '../../../lib/api';
import { invalidateCache } from '../../../lib/queryCache';
import type {
  PaginationMeta,
  TransactionFilters,
  TransactionItem,
  TransactionPayload,
} from '../types/transaction.types';

interface TransactionListResponse {
  status: string;
  data: TransactionItem[];
  meta: PaginationMeta;
}

export async function listTransactions(
  filters: TransactionFilters = {},
): Promise<{ items: TransactionItem[]; meta: PaginationMeta }> {
  const cleanParams = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined && v !== null),
  );

  const { data } = await api.get<TransactionListResponse>('/transactions', {
    params: cleanParams,
  });

  return {
    items: data.data,
    meta: data.meta,
  };
}

export async function createTransaction(payload: TransactionPayload) {
  const { data } = await api.post('/transactions', payload);
  invalidateCache();
  return data.data;
}

export async function updateTransaction(id: number, payload: TransactionPayload) {
  const { data } = await api.put(`/transactions/${id}`, payload);
  invalidateCache();
  return data.data;
}

export async function deleteTransaction(id: number): Promise<void> {
  await api.delete(`/transactions/${id}`);
  invalidateCache();
}
