import { ArrowLeftRight, LayoutDashboard, Moon, PiggyBank, Plus, Sun, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Modal } from './Modal';
import { useTheme } from '../hooks/useTheme';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQuickAdd: () => void;
}

export function CommandPaletteModal({
  isOpen,
  onClose,
  onOpenQuickAdd,
}: CommandPaletteModalProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  const actions = [
    {
      id: 'new-tx',
      label: 'Catat Transaksi Baru',
      hint: 'Buka form pemasukan / pengeluaran cepat',
      icon: Plus,
      run: () => {
        onClose();
        onOpenQuickAdd();
      },
    },
    {
      id: 'dashboard',
      label: 'Buka Dashboard',
      hint: 'Ringkasan saldo, tren arus kas, & insight',
      icon: LayoutDashboard,
      run: () => {
        navigate('/dashboard');
        onClose();
      },
    },
    {
      id: 'transactions',
      label: 'Lihat Riwayat Transaksi',
      hint: 'Filter, edit, dan pagination transaksi',
      icon: ArrowLeftRight,
      run: () => {
        navigate('/transactions');
        onClose();
      },
    },
    {
      id: 'budgets',
      label: 'Kelola Anggaran Bulanan',
      hint: 'Pantau batas pengeluaran per kategori',
      icon: PiggyBank,
      run: () => {
        navigate('/budgets');
        onClose();
      },
    },
    {
      id: 'categories',
      label: 'Kelola Kategori',
      hint: 'Atur kategori pemasukan & pengeluaran',
      icon: Tag,
      run: () => {
        navigate('/categories');
        onClose();
      },
    },
    {
      id: 'theme',
      label: theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode',
      hint: 'Ubah tampilan tema aplikasi',
      icon: theme === 'dark' ? Sun : Moon,
      run: () => {
        toggleTheme();
        onClose();
      },
    },
  ];

  const filtered = actions.filter(
    (a) =>
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.hint.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Aksi Cepat KantongKu"
      subtitle="Navigasi instan atau catat transaksi baru"
      maxWidth="md"
    >
      <div className="space-y-3">
        <input
          type="text"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ketik perintah atau halaman..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#1E3A8A] focus:outline-none dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-[#3B82F6]"
        />

        <div className="grid gap-1.5">
          {filtered.map(({ id, label, hint, icon: Icon, run }) => (
            <button
              key={id}
              type="button"
              onClick={run}
              className="flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors duration-150 hover:border-slate-200/80 hover:bg-slate-100/80 dark:hover:border-white/[0.08] dark:hover:bg-white/[0.04]"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">{label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Perintah tidak ditemukan.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
