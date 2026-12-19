import { useEffect, useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { CurrencyInput } from '../../../shared/components/CurrencyInput';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { INDONESIAN_MONTHS } from '../../../shared/utils/formatDateID';
import { listCategories, type Category } from '../../categories/api/categoriesApi';
import { createBudget, updateBudget, type BudgetItem } from '../api/budgetsApi';

interface BudgetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  defaultMonth: number;
  defaultYear: number;
  editingBudget?: BudgetItem | null;
}

export function BudgetFormModal({
  isOpen,
  onClose,
  onSaved,
  defaultMonth,
  defaultYear,
  editingBudget,
}: BudgetFormModalProps) {
  const { showToast } = useToast();
  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [amountLimit, setAmountLimit] = useState<number>(0);
  const [month, setMonth] = useState<number>(defaultMonth);
  const [year, setYear] = useState<number>(defaultYear);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    listCategories('expense')
      .then((cats) => {
        setExpenseCategories(cats);
        if (!editingBudget && cats.length > 0) {
          setCategoryId(cats[0].id);
        }
      })
      .catch(() => {});
  }, [isOpen, editingBudget]);

  useEffect(() => {
    if (editingBudget) {
      setCategoryId(editingBudget.category_id);
      setAmountLimit(Math.round(editingBudget.amount_limit));
      setMonth(editingBudget.month);
      setYear(editingBudget.year);
    } else {
      setAmountLimit(0);
      setMonth(defaultMonth);
      setYear(defaultYear);
    }
    setError('');
  }, [editingBudget, defaultMonth, defaultYear, isOpen]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (amountLimit <= 0) {
      setError('Batas anggaran harus lebih dari Rp 0.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const payload = {
        category_id: categoryId,
        amount_limit: amountLimit,
        month,
        year,
      };
      if (editingBudget) {
        await updateBudget(editingBudget.id, payload);
        showToast('Anggaran berhasil diperbarui.');
      } else {
        await createBudget(payload);
        showToast('Anggaran berhasil ditetapkan.');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan anggaran.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBudget ? 'Edit Anggaran' : 'Tetapkan Anggaran Bulanan'}
      subtitle="Batasi pengeluaran per kategori agar keuangan tetap terkendali"
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="budget-cat"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Kategori Pengeluaran
          </label>
          <select
            id="budget-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(Number(e.target.value))}
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
          >
            {expenseCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="budget-limit"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Batas Anggaran (Rp)
          </label>
          <CurrencyInput
            id="budget-limit"
            value={amountLimit}
            onChange={setAmountLimit}
            placeholder="1.500.000"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="budget-month"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Bulan
            </label>
            <select
              id="budget-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
            >
              {INDONESIAN_MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="budget-year"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Tahun
            </label>
            <input
              id="budget-year"
              type="number"
              min={2000}
              max={32767}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingBudget ? 'Simpan Perubahan' : 'Tetapkan Anggaran'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
