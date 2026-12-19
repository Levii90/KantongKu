import { ArrowDownLeft, ArrowUpRight, Calendar } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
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
  const [manualDateMode, setManualDateMode] = useState<boolean>(false);
  const [manualDateText, setManualDateText] = useState<string>('');
  const dateInputRef = useRef<HTMLInputElement>(null);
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
      setManualDateText(toDisplayDate(editingTransaction.transaction_date));
      setDescription(editingTransaction.description ?? '');
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setType('expense');
      setAmount(0);
      setTransactionDate(today);
      setManualDateText(toDisplayDate(today));
      setDescription('');
    }
    setManualDateMode(false);
    setError('');
  }, [editingTransaction, isOpen]);

  function toDisplayDate(iso: string): string {
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function parseManualDate(raw: string): string | null {
    const trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (dmy) {
      const [, dd, mm, yyyy] = dmy;
      const d = Number(dd);
      const m = Number(mm);
      const y = Number(yyyy);
      const candidate = new Date(y, m - 1, d);
      if (
        candidate.getFullYear() === y &&
        candidate.getMonth() === m - 1 &&
        candidate.getDate() === d
      ) {
        return `${yyyy}-${mm}-${dd}`;
      }
    }
    return null;
  }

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

    let resolvedDate = transactionDate;
    if (manualDateMode) {
      const parsed = parseManualDate(manualDateText);
      if (!parsed) {
        setError('Format tanggal manual tidak valid. Gunakan DD/MM/YYYY atau YYYY-MM-DD.');
        return;
      }
      resolvedDate = parsed;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const payload = {
        type,
        category_id: categoryId,
        amount,
        transaction_date: resolvedDate,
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
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Jenis Transaksi
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.08] dark:bg-[#0B0F19]">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'expense'
                  ? 'border-rose-500/30 bg-rose-500/15 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4 text-rose-500 dark:text-rose-400" />
              <span>Pengeluaran</span>
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'income'
                  ? 'border-[#0D9488]/30 bg-[#0D9488]/15 text-[#0D9488] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/20 dark:text-[#2DD4BF]'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <ArrowUpRight className="h-4 w-4 text-[#0D9488] dark:text-[#2DD4BF]" />
              <span>Pemasukan</span>
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-amount"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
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
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:border-[#3B82F6]/40 dark:hover:text-[#3B82F6]"
              >
                +{new Intl.NumberFormat('id-ID').format(quick)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-category"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Kategori
            </label>
            <select
              id="tx-category"
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
            >
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="tx-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Tanggal
              </label>
              <button
                type="button"
                onClick={() => {
                  if (!manualDateMode) {
                    setManualDateText(toDisplayDate(transactionDate));
                  } else {
                    const parsed = parseManualDate(manualDateText);
                    if (parsed) setTransactionDate(parsed);
                  }
                  setManualDateMode((prev) => !prev);
                }}
                className="text-[11px] font-semibold text-[#1E3A8A] transition-colors hover:underline dark:text-[#3B82F6]"
              >
                {manualDateMode ? 'Pilih dari Kalender' : 'Ketik manual'}
              </button>
            </div>

            {manualDateMode ? (
              <div className="relative">
                <input
                  id="tx-date"
                  type="text"
                  value={manualDateText}
                  onChange={(e) => setManualDateText(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-sm text-slate-900 placeholder-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
                />
                <Calendar className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-400" />
              </div>
            ) : (
              <div className="relative">
                <input
                  ref={dateInputRef}
                  id="tx-date"
                  type="date"
                  value={transactionDate}
                  onChange={(e) => setTransactionDate(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-9 pl-3 text-sm text-slate-900 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20 [&::-webkit-calendar-picker-indicator]:opacity-0"
                />
                <button
                  type="button"
                  onClick={() => {
                    const input = dateInputRef.current;
                    if (!input) return;
                    if (typeof input.showPicker === 'function') {
                      input.showPicker();
                    } else {
                      input.focus();
                    }
                  }}
                  aria-label="Buka pemilih kalender"
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 transition-colors hover:text-[#1E3A8A] dark:text-slate-300 dark:hover:text-[#3B82F6]"
                >
                  <Calendar className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-desc"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Catatan (Opsional)
          </label>
          <input
            id="tx-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Makan siang kantor"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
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
