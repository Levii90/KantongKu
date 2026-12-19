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

const COLOR_PRESETS = ['#6366F1', '#10B981', '#EF4444', '#F59E0B', '#3B82F6', '#EC4899', '#14B8A6', '#8B5CF6'];

export function CategoryFormModal({
  isOpen,
  onClose,
  onSaved,
  editingCategory,
}: CategoryFormModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [color, setColor] = useState('#6366F1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setColor(editingCategory.color || '#6366F1');
    } else {
      setName('');
      setType('expense');
      setColor('#6366F1');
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
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tipe Kategori
          </label>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800 bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`rounded-lg py-2 text-xs font-bold transition-all duration-150 ${
                type === 'expense'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`rounded-lg py-2 text-xs font-bold transition-all duration-150 ${
                type === 'income'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Pemasukan
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="cat-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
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
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Warna Label
          </label>
          <div className="flex flex-wrap gap-2">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setColor(preset)}
                className={`h-7 w-7 rounded-full border-2 transition-transform duration-150 ${
                  color === preset ? 'scale-110 border-white' : 'border-transparent opacity-80 hover:opacity-100'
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
