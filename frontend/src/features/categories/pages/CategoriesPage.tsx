import { Lock, Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { useToast } from '../../../shared/components/Toast';
import { deleteCategory, listCategories, type Category } from '../api/categoriesApi';
import { CategoryFormModal } from '../components/CategoryFormModal';

export function CategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await listCategories(filterType === 'all' ? undefined : filterType);
      setCategories(items);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal memuat kategori.'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [filterType, showToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleDelete = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    try {
      await deleteCategory(deletingCategory.id);
      showToast('Kategori berhasil dihapus.');
      setDeletingCategory(null);
      loadCategories();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Kategori tidak dapat dihapus.'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">Kategori Keuangan</h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Kelola kategori pemasukan dan pengeluaran sesuai kebutuhan Anda.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex rounded-xl border border-slate-800 bg-slate-900 p-1 text-xs">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterType(t)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition-colors duration-150 ${
                  filterType === t
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t === 'all' ? 'Semua' : t === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
              </button>
            ))}
          </div>

          <Button
            onClick={() => {
              setEditingCategory(null);
              setIsFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Kategori</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-24 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 py-14 text-center">
          <Tag className="mx-auto mb-3 h-8 w-8 text-slate-500" />
          <p className="text-sm font-semibold text-white">Belum ada kategori</p>
          <p className="mt-1 text-xs text-slate-400">Tambahkan kategori kustom pertama Anda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 transition-colors duration-150 hover:border-slate-700"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10"
                  style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                >
                  <Tag className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{cat.name}</span>
                    {cat.is_system_default && (
                      <span
                        title="Kategori bawaan sistem"
                        className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-400"
                      >
                        <Lock className="h-2.5 w-2.5" />
                        Sistem
                      </span>
                    )}
                  </div>
                  <span
                    className={`mt-1 inline-block text-[11px] font-semibold ${
                      cat.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {cat.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                  </span>
                </div>
              </div>

              {!cat.is_system_default && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCategory(cat);
                      setIsFormOpen(true);
                    }}
                    aria-label={`Edit ${cat.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-indigo-400"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingCategory(cat)}
                    aria-label={`Hapus ${cat.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={loadCategories}
        editingCategory={editingCategory}
      />

      <Modal
        isOpen={Boolean(deletingCategory)}
        onClose={() => setDeletingCategory(null)}
        title="Hapus Kategori"
        subtitle="Tindakan ini tidak dapat dibatalkan"
        maxWidth="sm"
      >
        <p className="text-xs leading-relaxed text-slate-300">
          Apakah Anda yakin ingin menghapus kategori{' '}
          <span className="font-bold text-white">{deletingCategory?.name}</span>? Kategori yang
          sudah dipakai transaksi atau anggaran tidak dapat dihapus.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeletingCategory(null)}>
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
