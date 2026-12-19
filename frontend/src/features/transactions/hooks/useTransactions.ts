import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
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
  const [items, setItems] = useState<TransactionItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await listTransactions(filters);
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal memuat daftar transaksi.'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [filters, showToast]);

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
