import { Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { getMonthNameID, INDONESIAN_MONTHS } from '../../../shared/utils/formatDateID';
import { formatRupiah } from '../../../shared/utils/formatRupiah';
import { listTransactions } from '../../transactions/api/transactionsApi';
import { deleteBudget, listBudgets, type BudgetItem } from '../api/budgetsApi';
import { BudgetFormModal } from '../components/BudgetFormModal';

interface BudgetWithUsage extends BudgetItem {
  spent: number;
  remaining: number;
  percentage: number;
}

export function BudgetsPage() {
  const { showToast } = useToast();
  const now = new Date();
  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [budgets, setBudgets] = useState<BudgetWithUsage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetItem | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadBudgets = useCallback(async () => {
    setIsLoading(true);
    try {
      const [budgetList, txResult] = await Promise.all([
        listBudgets(month, year),
        listTransactions({ type: 'expense', month, year, per_page: 100 }),
      ]);

      const spentByCategory = new Map<number, number>();
      for (const tx of txResult.items) {
        spentByCategory.set(
          tx.category_id,
          (spentByCategory.get(tx.category_id) ?? 0) + tx.amount,
        );
      }

      const enriched: BudgetWithUsage[] = budgetList.map((b) => {
        const spent = spentByCategory.get(b.category_id) ?? 0;
        const remaining = Math.max(0, b.amount_limit - spent);
        const percentage = b.amount_limit > 0 ? Math.round((spent / b.amount_limit) * 1000) / 10 : 0;
        return { ...b, spent, remaining, percentage };
      });

      setBudgets(enriched);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal memuat anggaran.'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    loadBudgets();
  }, [loadBudgets]);

  const handleDelete = async () => {
    if (!deletingBudget) return;
    setIsDeleting(true);
    try {
      await deleteBudget(deletingBudget.id);
      showToast('Anggaran berhasil dihapus.');
      setDeletingBudget(null);
      loadBudgets();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal menghapus anggaran.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-rose-500';
    if (percentage >= 75) return 'bg-amber-400';
    return 'bg-emerald-500';
  };

  const getBadgeStyle = (percentage: number) => {
    if (percentage >= 100) return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
    if (percentage >= 75) return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Anggaran Bulanan</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Pantau batas pengeluaran untuk periode {getMonthNameID(month)} {year}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            aria-label="Pilih bulan anggaran"
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            {INDONESIAN_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={2000}
            max={32767}
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || now.getFullYear())}
            aria-label="Tahun anggaran"
            className="w-24 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
          />

          <Button
            onClick={() => {
              setEditingBudget(null);
              setIsFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Anggaran</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : budgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-16 text-center">
          <PiggyBank className="mx-auto mb-3 h-10 w-10 text-slate-500" />
          <h3 className="text-sm font-bold text-white">Belum ada anggaran pada periode ini</h3>
          <p className="mt-1 text-xs text-slate-400">
            Tetapkan batas pengeluaran per kategori agar arus kas tetap sehat.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {budgets.map((budget) => (
            <div
              key={budget.id}
              className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 transition-colors duration-150 hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">{budget.category_name}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Terpakai{' '}
                    <span className="font-semibold text-slate-200">
                      {formatRupiah(budget.spent)}
                    </span>{' '}
                    dari {formatRupiah(budget.amount_limit)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${getBadgeStyle(budget.percentage)}`}
                  >
                    {budget.percentage}%
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBudget(budget);
                      setIsFormOpen(true);
                    }}
                    aria-label={`Edit anggaran ${budget.category_name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-indigo-400"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingBudget(budget)}
                    aria-label={`Hapus anggaran ${budget.category_name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Adaptive Progress Bar */}
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-950">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${getProgressColor(budget.percentage)}`}
                  style={{ width: `${Math.min(100, budget.percentage)}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  {budget.percentage >= 100
                    ? 'Melebihi batas anggaran!'
                    : budget.percentage >= 75
                      ? 'Mendekati batas anggaran'
                      : 'Anggaran masih aman'}
                </span>
                <span className="font-semibold text-slate-200">
                  Sisa: {formatRupiah(budget.remaining)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <BudgetFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={loadBudgets}
        defaultMonth={month}
        defaultYear={year}
        editingBudget={editingBudget}
      />

      {/* Custom Delete Confirmation Modal (No window.confirm) */}
      <Modal
        isOpen={Boolean(deletingBudget)}
        onClose={() => setDeletingBudget(null)}
        title="Hapus Anggaran"
        subtitle="Konfirmasi penghapusan batas anggaran"
        maxWidth="sm"
      >
        <p className="text-xs leading-relaxed text-slate-300">
          Apakah Anda yakin ingin menghapus anggaran kategori{' '}
          <span className="font-bold text-white">{deletingBudget?.category_name}</span> untuk{' '}
          {deletingBudget ? `${getMonthNameID(deletingBudget.month)} ${deletingBudget.year}` : ''}?
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeletingBudget(null)}>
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
