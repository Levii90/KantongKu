import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-150 hover:bg-slate-100 active:scale-[0.98] dark:border-white/[0.08] dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-white/[0.15] dark:hover:bg-slate-800"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#2DD4BF]" />
      ) : (
        <Moon className="h-4 w-4 text-[#1E3A8A]" />
      )}
      {!compact && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
