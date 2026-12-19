import { useEffect, useState, type FormEvent } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { createCategory, updateCategory, type Category } from '../api/categoriesApi';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingCategory?: Category | null;
}

const COLOR_PRESETS = [
  '#1E3A8A',
  '#3B82F6',
  '#0D9488',
  '#2DD4BF',
  '#EF4444',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
];

export function CategoryFormModal({
  isOpen,
  onClose,
  onSaved,
  editingCategory,
}: CategoryFormModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [color, setColor] = useState('#3B82F6');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setColor(editingCategory.color || '#3B82F6');
    } else {
      setName('');
      setType('expense');
      setColor('#3B82F6');
    }
    setError('');
  }, [editingCategory, isOpen]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name, type, color, icon: 'tag' });
        showToast('Kategori berhasil diperbarui.');
      } else {
        await createCategory({ name, type, color, icon: 'tag' });
        showToast('Kategori berhasil dibuat.');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Gagal menyimpan kategori.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
      subtitle="Atur kategori pemasukan atau pengeluaran pribadi Anda"
    >
      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tipe Kategori
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/[0.08] dark:bg-[#0B0F19]">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'expense'
                  ? 'border-rose-500/30 bg-rose-500/15 text-rose-600 dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-lg border py-2 text-xs font-bold transition-all duration-150 ${
                type === 'income'
                  ? 'border-[#0D9488]/30 bg-[#0D9488]/15 text-[#0D9488] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/20 dark:text-[#2DD4BF]'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="cat-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Nama Kategori
          </label>
          <input
            id="cat-name"
            type="text"
            maxLength={100}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Kopi & Camilan"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#1E3A8A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#3B82F6] dark:focus:ring-[#3B82F6]/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Warna Label
          </label>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setColor(preset)}
                className={`h-7 w-7 rounded-full border-2 transition-transform duration-150 ${
                  color === preset
                    ? 'scale-110 border-slate-900 dark:border-white'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
                style={{ backgroundColor: preset }}
                aria-label={`Pilih warna ${preset}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {editingCategory ? 'Simpan Perubahan' : 'Buat Kategori'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
