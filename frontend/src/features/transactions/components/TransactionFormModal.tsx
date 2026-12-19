import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { CurrencyInput } from '../../../shared/components/CurrencyInput';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { listCategories, type Category } from '../../categories/api/categoriesApi';
import { createTransaction, updateTransaction } from '../api/transactionsApi';
import type { TransactionItem, TransactionType } from '../types/transaction.types';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingTransaction?: TransactionItem | null;
}

const QUICK_AMOUNTS = [10000, 50000, 100000];

export function TransactionFormModal({
  isOpen,
  onClose,
  onSaved,
  editingTransaction,
}: TransactionFormModalProps) {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<number>(0);
  const [categoryId, setCategoryId] = useState<number>(0);
  const [transactionDate, setTransactionDate] = useState<string>(
    new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    listCategories()
      .then(setCategories)
      .catch(() => {});
  }, [isOpen]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(Math.round(editingTransaction.amount));
      setCategoryId(editingTransaction.category_id);
      setTransactionDate(editingTransaction.transaction_date);
      setDescription(editingTransaction.description ?? '');
    } else {
      setType('expense');
      setAmount(0);
      setTransactionDate(new Date().toISOString().slice(0, 10));
      setDescription('');
    }
    setError('');
  }, [editingTransaction, isOpen]);

  useEffect(() => {
    if (filteredCategories.length > 0 && !filteredCategories.some((c) => c.id === categoryId)) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [filteredCategories, categoryId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (amount <= 0) {
      setError('Jumlah transaksi harus lebih dari Rp 0.');
      return;
    }
    if (!categoryId) {
      setError('Pilih kategori terlebih dahulu.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const payload = {
        type,
        category_id: categoryId,
        amount,
        transaction_date: transactionDate,
        description: description.trim() || undefined,
      };

      if (editingTransaction) {
        await updateTransaction(editingTransaction.id, payload);
        showToast('Transaksi berhasil diperbarui.');
      } else {
        await createTransaction(payload);
        showToast('Transaksi berhasil dicatat.');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan transaksi.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTransaction ? 'Edit Transaksi' : 'Catat Transaksi Baru'}
      subtitle="Masukkan nominal dan detail arus kas Anda"
      maxWidth="lg"
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Jenis Transaksi
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'expense'
                  ? 'border-rose-500/40 bg-rose-500/20 text-rose-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4 text-rose-400" />
              <span>Pengeluaran</span>
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'income'
                  ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowUpRight className="h-4 w-4 text-emerald-400" />
              <span>Pemasukan</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="tx-amount" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Jumlah (Rp)
          </label>
          <CurrencyInput
            id="tx-amount"
            value={amount}
            onChange={setAmount}
            placeholder="50.000"
            required
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_AMOUNTS.map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setAmount((prev) => prev + quick)}
                className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:border-indigo-500/40 hover:text-indigo-300"
              >
                +{new Intl.NumberFormat('id-ID').format(quick)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="tx-category" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Kategori
            </label>
            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tx-date" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tanggal
            </label>
            <input
              id="tx-date"
              type="date"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tx-desc" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Catatan (Opsional)
          </label>
          <input
            id="tx-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Makan siang kantor"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingTransaction ? 'Simpan Perubahan' : 'Simpan Transaksi'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
