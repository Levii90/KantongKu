import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../../lib/api';
import { Button } from '../../../shared/components/Button';
import { useToast } from '../../../shared/components/Toast';
import {
  formatDateID,
  getMonthNameID,
  INDONESIAN_MONTHS,
} from '../../../shared/utils/formatDateID';
import { formatRupiah } from '../../../shared/utils/formatRupiah';
import { useAuth } from '../../auth/hooks/useAuth';
import { TransactionFormModal } from '../../transactions/components/TransactionFormModal';
import {
  getDashboardSummary,
  getReportSummary,
  type DashboardSummary,
  type ReportSummary,
} from '../api/dashboardApi';
import { CashflowChart } from '../components/CashflowChart';

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const now = new Date();

  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTxModalOpen, setIsTxModalOpen] = useState<boolean>(false);

  const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const endDate = new Date(year, month, 0).toISOString().slice(0, 10);
      const startObj = new Date(year, month - 6, 1);
      const startDate = startObj.toISOString().slice(0, 10);

      const [dashData, reportData] = await Promise.all([
        getDashboardSummary(month, year),
        getReportSummary(startDate, endDate),
      ]);
      setSummary(dashData);
      setReport(reportData);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Gagal memuat ringkasan dashboard.'), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [month, year, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const maskOrFormat = (amount: number, prefix = '') =>
    privacyMode ? '••••••' : `${prefix}${formatRupiah(amount)}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Halo, <span className="text-indigo-400">{user?.name}</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-sm">
            Ringkasan arus kas untuk periode {getMonthNameID(month)} {year}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPrivacyMode((prev) => !prev)}
            title={privacyMode ? 'Tampilkan nominal' : 'Sembunyikan nominal (Privacy Mode)'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition-colors duration-150 hover:bg-slate-800 hover:text-white"
          >
            {privacyMode ? <EyeOff className="h-4 w-4 text-indigo-400" /> : <Eye className="h-4 w-4" />}
            <span>{privacyMode ? 'Mode Privasi Aktif' : 'Sembunyikan Saldo'}</span>
          </button>

          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            aria-label="Filter bulan"
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            {INDONESIAN_MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            aria-label="Filter tahun"
            className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 focus:border-indigo-500 focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <Button onClick={() => setIsTxModalOpen(true)} className="hidden sm:inline-flex">
            <Plus className="h-4 w-4" />
            <span>Catat Transaksi</span>
          </Button>
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 transition-colors duration-150 hover:border-slate-700">
          <div className="mb-2 flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Saldo</span>
            <span className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2 text-indigo-400">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {isLoading ? '...' : maskOrFormat(summary?.current_balance ?? 0)}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {(summary?.current_balance ?? 0) >= 0 ? 'Saldo keuangan aktif' : 'Defisit anggaran'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 transition-colors duration-150 hover:border-slate-700">
          <div className="mb-2 flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Pemasukan Bulan Ini</span>
            <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2 text-emerald-400">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold tracking-tight text-emerald-400 sm:text-3xl">
            {isLoading ? '...' : maskOrFormat(summary?.total_income_this_month ?? 0, '+')}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {getMonthNameID(month)} {year}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 transition-colors duration-150 hover:border-slate-700 sm:col-span-2 lg:col-span-1">
          <div className="mb-2 flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Pengeluaran Bulan Ini</span>
            <span className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-400">
              <ArrowDownLeft className="h-4 w-4" />
            </span>
          </div>
          <div className="text-2xl font-extrabold tracking-tight text-rose-400 sm:text-3xl">
            {isLoading ? '...' : maskOrFormat(summary?.total_expense_this_month ?? 0, '-')}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {getMonthNameID(month)} {year}
          </p>
        </div>
      </div>

      {/* Insights */}
      {summary && summary.insights.length > 0 && (
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-950/20 p-5">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-indigo-500/15 p-2 text-indigo-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-white">Insight Finansial</h2>
              {summary.insights.map((text, idx) => (
                <p key={idx} className="text-xs leading-relaxed text-slate-300">
                  • {text}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Chart + Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Tren Arus Kas
            </h2>
            <span className="text-[11px] text-slate-400">6 Bulan Terakhir</span>
          </div>
          <CashflowChart trends={report?.monthly_trends ?? []} privacyMode={privacyMode} />
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Transaksi Terbaru
              </h2>
              <p className="text-xs text-slate-400">5 catatan terakhir Anda</p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 transition-colors hover:text-indigo-300"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!summary || summary.recent_transactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 py-12 text-center">
              <p className="text-sm font-bold text-white">Belum ada data transaksi</p>
              <p className="mt-1 mb-4 text-xs text-slate-400">
                Mulai catat transaksi pertama Anda untuk memantau arus kas.
              </p>
              <Button onClick={() => setIsTxModalOpen(true)}>
                <Plus className="h-4 w-4" />
                <span>Catat Transaksi Pertama</span>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {summary.recent_transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-3.5 transition-colors hover:bg-slate-800/20"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                        tx.type === 'income'
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                          : 'border-rose-500/20 bg-rose-500/10 text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {tx.description || tx.category_name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {tx.category_name} • {formatDateID(tx.transaction_date)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-bold ${
                      tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {privacyMode
                      ? '••••••'
                      : `${tx.type === 'income' ? '+' : '-'}${formatRupiah(tx.amount)}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TransactionFormModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSaved={loadData}
      />
    </div>
  );
}
