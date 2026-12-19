import { motion } from 'framer-motion';
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Plus,
  Search,
  Tag,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { TransactionFormModal } from '../features/transactions/components/TransactionFormModal';
import { AmbientSilkBackground } from '../shared/components/AmbientSilkBackground';
import { CommandPaletteModal } from '../shared/components/CommandPaletteModal';
import { ThemeToggle } from '../shared/components/ThemeToggle';
import { useToast } from '../shared/components/Toast';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transaksi', icon: ArrowLeftRight },
  { to: '/budgets', label: 'Anggaran', icon: PiggyBank },
  { to: '/categories', label: 'Kategori', icon: Tag },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    showToast('Anda telah keluar.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors duration-200 dark:bg-[#0B0F19] dark:text-slate-100">
      <AmbientSilkBackground />

      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-3 pt-4 pb-28 sm:px-8 sm:pt-6 lg:px-10">
        {/* Floating Pill Top Bar (.gd-top) */}
        <header className="gd-glass-rail flex flex-wrap items-center justify-between gap-3 rounded-3xl px-3.5 py-2 sm:flex-nowrap sm:rounded-full sm:px-4">
          {/* Brand */}
          <NavLink to="/dashboard" className="flex items-center gap-2.5 pl-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-[#1E3A8A] to-[#0D9488] text-white shadow-sm dark:from-[#3B82F6] dark:to-[#2DD4BF]">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <strong className="block text-xs font-extrabold tracking-[0.16em] text-slate-900 dark:text-white">
                KANTONG<span className="text-[#0D9488] dark:text-[#2DD4BF]">KU</span>
              </strong>
              <small className="block text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {user?.name ?? 'Personal Finance'}
              </small>
            </div>
          </NavLink>

          {/* Center Glowing Orb Command Pill */}
          <button
            type="button"
            onClick={() => setIsCommandOpen(true)}
            className="order-3 flex w-full items-center gap-2.5 rounded-full border border-slate-200/80 bg-white/60 px-3 py-2 text-left transition-colors duration-150 hover:bg-white/90 dark:border-white/[0.08] dark:bg-[#0B0F19]/60 dark:hover:bg-[#111827]/90 sm:order-2 sm:max-w-[380px]"
          >
            <span className="gd-orb" aria-hidden="true" />
            <span className="truncate text-xs font-semibold text-slate-600 dark:text-slate-300">
              Catat cepat atau cari halaman...
            </span>
            <span className="ml-auto hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 dark:border-white/10 sm:inline">
              Ctrl K
            </span>
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400 sm:hidden" />
          </button>

          {/* Right Actions */}
          <div className="order-2 flex items-center gap-2 sm:order-3">
            <ThemeToggle compact />

            <button
              type="button"
              onClick={() => setIsQuickAddOpen(true)}
              aria-label="Catat transaksi baru"
              title="Catat transaksi baru"
              className="hidden h-9 items-center gap-1.5 rounded-full bg-[#1E3A8A] px-3.5 text-xs font-bold text-white shadow-sm transition-all duration-150 hover:bg-[#172554] active:scale-[0.98] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Catat</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar"
              title="Keluar"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white/70 text-rose-600 transition-colors hover:bg-rose-500/10 dark:border-white/[0.08] dark:bg-slate-900/70 dark:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Frosted Glass Stage (symmetrical, clean spacing) */}
        <main className="gd-glass-stage mt-4 min-h-[calc(100vh-170px)] rounded-[24px] p-4 sm:rounded-[34px] sm:p-7 lg:p-9">
          <Outlet />
        </main>
      </div>

      {/* Mobile Floating Quick-Add (+) Button */}
      <button
        type="button"
        onClick={() => setIsQuickAddOpen(true)}
        aria-label="Catat transaksi cepat"
        className="fixed right-4 bottom-20 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#1E3A8A] text-white shadow-lg shadow-[#1E3A8A]/35 transition-transform duration-150 active:scale-95 dark:bg-[#3B82F6] dark:shadow-[#3B82F6]/40 sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Unified Centered Floating Bottom Dock (Desktop & Mobile) */}
      <nav
        aria-label="Navigasi utama"
        className="gd-glass-rail fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full p-1.5"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const isActive = location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition-colors duration-150 sm:px-4 ${
                isActive
                  ? 'text-white'
                  : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="nav-dock-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#1E3A8A] shadow-md dark:bg-[#3B82F6]"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10 hidden sm:inline">{label}</span>
            </NavLink>
          );
        })}
      </nav>

      <CommandPaletteModal
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
      />

      <TransactionFormModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSaved={() => window.location.reload()}
      />
    </div>
  );
}
