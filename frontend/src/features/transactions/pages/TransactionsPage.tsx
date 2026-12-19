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
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Riwayat Transaksi</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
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

      {/* Filter Bar */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Tipe
          </label>
          <select
            value={filters.type ?? ''}
            onChange={(e) =>
              updateFilters({ type: (e.target.value as TransactionType | '') || '' })
            }
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Semua Tipe</option>
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Kategori
          </label>
          <select
            value={filters.category_id ?? ''}
            onChange={(e) =>
              updateFilters({ category_id: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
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
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Bulan
          </label>
          <select
            value={filters.month ?? ''}
            onChange={(e) =>
              updateFilters({ month: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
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
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Tahun
          </label>
          <select
            value={filters.year ?? ''}
            onChange={(e) =>
              updateFilters({ year: e.target.value ? Number(e.target.value) : '' })
            }
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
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

      {/* Transaction List */}
      <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-800/50" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <ReceiptText className="mx-auto mb-3 h-10 w-10 text-slate-500" />
            <h3 className="text-sm font-bold text-white">Tidak ada transaksi ditemukan</h3>
            <p className="mt-1 text-xs text-slate-400">
              Ubah filter atau catat transaksi baru untuk mulai melacak keuangan Anda.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {items.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 transition-colors duration-150 hover:bg-slate-800/30 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      tx.type === 'income'
                        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                        : 'border-rose-500/20 bg-rose-500/10 text-rose-400'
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
                      <span className="text-sm font-semibold text-white">
                        {tx.description || tx.category_name}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          tx.type === 'income'
                            ? 'bg-emerald-500/10 text-emerald-300'
                            : 'bg-rose-500/10 text-rose-300'
                        }`}
                      >
                        {tx.category_name}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDateID(tx.transaction_date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`text-sm font-bold tracking-tight ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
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
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-indigo-400"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTx(tx)}
                      aria-label="Hapus transaksi"
                      className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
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
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 bg-slate-950/40 px-5 py-3.5 text-xs text-slate-400 sm:flex-row">
            <span>
              Menampilkan halaman <strong className="text-white">{meta.current_page}</strong> dari{' '}
              <strong className="text-white">{meta.last_page}</strong> ({meta.total} transaksi)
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
        <p className="text-xs leading-relaxed text-slate-300">
          Apakah Anda yakin ingin menghapus transaksi{' '}
          <span className="font-bold text-white">
            {deletingTx?.description || deletingTx?.category_name}
          </span>{' '}
          sebesar <span className="font-bold text-white">{formatRupiah(deletingTx?.amount ?? 0)}</span>?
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
