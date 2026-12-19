import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { getCached, setCached } from '../../../lib/queryCache';
import { useToast } from '../../../shared/components/Toast';
import { listTransactions } from '../api/transactionsApi';
import type {
  PaginationMeta,
  TransactionFilters,
  TransactionItem,
} from '../types/transaction.types';

const DEFAULT_META: PaginationMeta = {
  current_page: 1,
  per_page: 15,
  total: 0,
  last_page: 1,
};

export function useTransactions(initialFilters: TransactionFilters = {}) {
  const { showToast } = useToast();
  const [filters, setFilters] = useState<TransactionFilters>({
    per_page: 15,
    page: 1,
    ...initialFilters,
  });

  const cacheKey = `tx:${JSON.stringify(filters)}`;
  const initialCached = getCached<{ items: TransactionItem[]; meta: PaginationMeta }>(cacheKey);

  const [items, setItems] = useState<TransactionItem[]>(() => initialCached?.items ?? []);
  const [meta, setMeta] = useState<PaginationMeta>(() => initialCached?.meta ?? DEFAULT_META);
  const [isLoading, setIsLoading] = useState(() => !initialCached);

  const reload = useCallback(async () => {
    const cached = getCached<{ items: TransactionItem[]; meta: PaginationMeta }>(cacheKey);
    if (cached) {
      setItems(cached.items);
      setMeta(cached.meta);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    try {
      const result = await listTransactions(filters);
      setCached(cacheKey, result);
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      if (!cached) {
        showToast(getApiErrorMessage(err, 'Gagal memuat daftar transaksi.'), 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [filters, cacheKey, showToast]);

  useEffect(() => {
    reload();
  }, [reload]);

  const updateFilters = useCallback((patch: Partial<TransactionFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...patch,
      page: patch.page ?? 1,
    }));
  }, []);

  return {
    items,
    meta,
    filters,
    isLoading,
    updateFilters,
    reload,
  };
}
