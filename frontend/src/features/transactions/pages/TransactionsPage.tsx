import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { formatDateID, INDONESIAN_MONTHS } from '../../../shared/utils/formatDateID';
import { formatRupiah } from '../../../shared/utils/formatRupiah';
import { listCategories, type Category } from '../../categories/api/categoriesApi';
import { deleteTransaction } from '../api/transactionsApi';
import { TransactionFormModal } from '../components/TransactionFormModal';
import { useTransactions } from '../hooks/useTransactions';
import type { TransactionItem, TransactionType } from '../types/transaction.types';

export function TransactionsPage() {
  const { showToast } = useToast();
  const { items, meta, filters, isLoading, updateFilters, reload } = useTransactions();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [deletingTx, setDeletingTx] = useState<TransactionItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1];

  useEffect(() => {
    listCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const handleDelete = async () => {
    if (!deletingTx) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(deletingTx.id);
      showToast('Transaksi berhasil dihapus.');
      setDeletingTx(null);
      reload();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal menghapus transaksi.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-white/[0.06] sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Riwayat Transaksi
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Pantau seluruh catatan pemasukan dan pengeluaran Anda.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingTx(null);
            setIsFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>Catat Transaksi</span>
        </Button>
      </div>

      {/* Glass Filter Bar */}
      <div className="gd-glass-panel grid grid-cols-1 gap-3 rounded-[22px] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tipe
          </label>
          <select
            value={filters.type ?? ''}
            onChange={(e) =>
              updateFilters({ type: (e.target.value as TransactionType | '') || '' })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-[#1E3A8A] focus:outline-none dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-200 dark:focus:border-[#3B82F6]"
          >
            <option value="">Semua Tipe</option>
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Kategori
          </label>
          <select
            value={filters.category_id ?? ''}
            onChange={(e) =>
              updateFilters({ category_id: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-[#1E3A8A] focus:outline-none dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-200 dark:focus:border-[#3B82F6]"
          >
            <option value="">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Bulan
          </label>
          <select
            value={filters.month ?? ''}
            onChange={(e) =>
              updateFilters({ month: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-[#1E3A8A] focus:outline-none dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-200 dark:focus:border-[#3B82F6]"
          >
            <option value="">Semua Bulan</option>
            {INDONESIAN_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tahun
          </label>
          <select
            value={filters.year ?? ''}
            onChange={(e) =>
              updateFilters({ year: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-[#1E3A8A] focus:outline-none dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-200 dark:focus:border-[#3B82F6]"
          >
            <option value="">Semua Tahun</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Glass Transaction List */}
      <div className="gd-glass-panel overflow-hidden rounded-[22px]">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 animate-pulse rounded-xl bg-slate-200/60 dark:bg-slate-800/50"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <ReceiptText className="mx-auto mb-3 h-10 w-10 text-slate-400 dark:text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Tidak ada transaksi ditemukan
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ubah filter atau catat transaksi baru untuk mulai melacak keuangan Anda.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {items.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors duration-150 hover:bg-slate-100/60 dark:hover:bg-white/[0.03] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      tx.type === 'income'
                        ? 'border-[#0D9488]/20 bg-[#0D9488]/10 text-[#0D9488] dark:border-[#2DD4BF]/25 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                        : 'border-rose-500/20 bg-rose-500/10 text-rose-500 dark:text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? (
                      <ArrowUpRight className="h-5 w-5" />
                    ) : (
                      <ArrowDownLeft className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {tx.description || tx.category_name}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          tx.type === 'income'
                            ? 'bg-[#0D9488]/10 text-[#0D9488] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {tx.category_name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatDateID(tx.transaction_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`text-sm font-bold tracking-tight ${
                      tx.type === 'income'
                        ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatRupiah(tx.amount)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTx(tx);
                        setIsFormOpen(true);
                      }}
                      aria-label="Edit transaksi"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-[#1E3A8A] dark:hover:bg-white/[0.06] dark:hover:text-[#3B82F6]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTx(tx)}
                      aria-label="Hapus transaksi"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Footer */}
        {meta.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 text-xs text-slate-500 dark:border-white/[0.06] dark:bg-[#0B0F19]/40 dark:text-slate-400 sm:flex-row">
            <span>
              Menampilkan halaman{' '}
              <strong className="text-slate-900 dark:text-white">{meta.current_page}</strong> dari{' '}
              <strong className="text-slate-900 dark:text-white">{meta.last_page}</strong> (
              {meta.total} transaksi)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={meta.current_page <= 1}
                onClick={() => updateFilters({ page: meta.current_page - 1 })}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Sebelumnya</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => updateFilters({ page: meta.current_page + 1 })}
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <TransactionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={reload}
        editingTransaction={editingTx}
      />

      <Modal
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        title="Hapus Transaksi"
        subtitle="Konfirmasi penghapusan catatan"
        maxWidth="sm"
      >
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Apakah Anda yakin ingin menghapus transaksi{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {deletingTx?.description || deletingTx?.category_name}
          </span>{' '}
          sebesar{' '}
          <span className="font-bold text-slate-900 dark:text-white">
            {formatRupiah(deletingTx?.amount ?? 0)}
          </span>
          ?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeletingTx(null)}>
            Batal
          </Button>
          <Button variant="danger" isLoading={isDeleting} onClick={handleDelete}>
            Ya, Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}
