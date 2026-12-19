import { motion } from 'framer-motion';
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
import { getCached, setCached } from '../../../lib/queryCache';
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
import { getNextRotatingInsight } from '../data/financialInsights';

const panelVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.16,
      delay: Math.min(index * 0.02, 0.08),
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const now = new Date();

  const [month, setMonth] = useState<number>(now.getMonth() + 1);
  const [year, setYear] = useState<number>(now.getFullYear());
  const [privacyMode, setPrivacyMode] = useState<boolean>(false);
  const dashKey = `dash:${month}:${year}`;
  const reportKey = `report:${month}:${year}`;

  const [summary, setSummary] = useState<DashboardSummary | null>(() => getCached(dashKey));
  const [report, setReport] = useState<ReportSummary | null>(() => getCached(reportKey));
  const [isLoading, setIsLoading] = useState<boolean>(() => !getCached(dashKey));
  const [isTxModalOpen, setIsTxModalOpen] = useState<boolean>(false);
  const [rotatingInsight] = useState<string>(() => getNextRotatingInsight());

  const years = [
    now.getFullYear() - 2,
    now.getFullYear() - 1,
    now.getFullYear(),
    now.getFullYear() + 1,
  ];

  const loadData = useCallback(async () => {
    const cachedDash = getCached<DashboardSummary>(dashKey);
    const cachedReport = getCached<ReportSummary>(reportKey);
    if (cachedDash && cachedReport) {
      setSummary(cachedDash);
      setReport(cachedReport);
      setIsLoading(false);
    } else {
      setIsLoading(true);
    }

    try {
      const endDate = new Date(year, month, 0).toISOString().slice(0, 10);
      const startObj = new Date(year, month - 6, 1);
      const startDate = startObj.toISOString().slice(0, 10);

      const [dashData, reportData] = await Promise.all([
        getDashboardSummary(month, year),
        getReportSummary(startDate, endDate),
      ]);
      setCached(dashKey, dashData);
      setCached(reportKey, reportData);
      setSummary(dashData);
      setReport(reportData);
    } catch (err) {
      if (!cachedDash) {
        showToast(getApiErrorMessage(err, 'Gagal memuat ringkasan dashboard.'), 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [month, year, dashKey, reportKey, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const maskOrFormat = (amount: number, prefix = '') =>
    privacyMode ? '••••••' : `${prefix}${formatRupiah(amount)}`;

  const netThisMonth =
    (summary?.total_income_this_month ?? 0) - (summary?.total_expense_this_month ?? 0);

  return (
    <div className="space-y-5">
      {/* View Head (.gd-view-head) */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-slate-900 dark:text-white sm:text-4xl">
            Halo, <span className="text-[#1E3A8A] dark:text-[#3B82F6]">{user?.name}</span>
          </h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Ringkasan arus kas untuk periode {getMonthNameID(month)} {year}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPrivacyMode((prev) => !prev)}
            title={privacyMode ? 'Tampilkan nominal' : 'Sembunyikan nominal (Privacy Mode)'}
            className="gd-glass-rail inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-slate-700 transition-transform duration-150 active:scale-[0.98] dark:text-slate-200"
          >
            {privacyMode ? (
              <EyeOff className="h-3.5 w-3.5 text-[#0D9488] dark:text-[#2DD4BF]" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>{privacyMode ? 'Privasi Aktif' : 'Sembunyikan Saldo'}</span>
          </button>

          <div className="gd-glass-rail inline-flex items-center gap-1 rounded-full p-1">
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              aria-label="Filter bulan"
              className="rounded-full bg-transparent px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none dark:text-slate-200"
            >
              {INDONESIAN_MONTHS.map((m) => (
                <option key={m.value} value={m.value} className="bg-white dark:bg-[#111827]">
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-label="Filter tahun"
              className="rounded-full bg-transparent px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none dark:text-slate-200"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-white dark:bg-[#111827]">
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Glassy Command Grid: Left Hero Balance + Right Metrics & Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Hero Balance Panel (.gd-balance) */}
        <motion.div
          custom={0}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          className="gd-glass-panel flex flex-col justify-between rounded-[22px] p-5 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Saldo
                </span>
              </div>
              <span className="rounded-md bg-slate-200/70 px-2 py-1 text-[10px] font-extrabold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                IDR
              </span>
            </div>

            <div className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-slate-900 dark:text-white sm:text-4xl">
              {isLoading && !summary ? '...' : maskOrFormat(summary?.current_balance ?? 0)}
            </div>

            <p className="mt-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              {(summary?.current_balance ?? 0) >= 0 ? 'Saldo keuangan aktif' : 'Defisit anggaran'}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button onClick={() => setIsTxModalOpen(true)} className="w-full">
                <Plus className="h-3.5 w-3.5" />
                <span>Catat Transaksi</span>
              </Button>
              <Link
                to="/budgets"
                className="inline-flex items-center justify-center rounded-full border border-slate-200/80 bg-white/70 px-4 py-2 text-xs font-bold text-slate-700 transition-colors hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                Cek Anggaran
              </Link>
            </div>
          </div>

          {/* Streams Strip (.gd-streams) */}
          <div className="mt-5 grid grid-cols-2 divide-x divide-slate-200/70 rounded-xl bg-slate-100/70 p-3 dark:divide-white/[0.08] dark:bg-[#0B0F19]/50">
            <div className="pr-3">
              <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Arus Bersih Bulan Ini
              </span>
              <strong
                className={`mt-1 block text-xs font-extrabold ${
                  netThisMonth >= 0
                    ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {isLoading ? '...' : maskOrFormat(netThisMonth, netThisMonth >= 0 ? '+' : '')}
              </strong>
            </div>
            <div className="pl-3">
              <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                Periode Aktif
              </span>
              <strong className="mt-1 block text-xs font-extrabold text-slate-800 dark:text-slate-200">
                {getMonthNameID(month)} {year}
              </strong>
            </div>
          </div>
        </motion.div>

        {/* Right Summary Metrics + Chart */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {/* Featured Teal/Mint Metric Card (.gd-metric[data-tone="teal"]) */}
          <motion.div
            custom={1}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col justify-between rounded-[22px] border border-[#0D9488]/30 bg-gradient-to-br from-[#0D9488] to-[#1E3A8A] p-5 text-white shadow-lg shadow-[#0D9488]/20 dark:border-[#2DD4BF]/30 dark:from-[#0D9488]/90 dark:to-[#1E3A8A]/95"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white/85">
                Pemasukan Bulan Ini
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="my-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {isLoading && !summary ? '...' : maskOrFormat(summary?.total_income_this_month ?? 0, '+')}
            </div>
            <span className="text-[11px] font-medium text-white/80">
              Total pemasukan {getMonthNameID(month)} {year}
            </span>
          </motion.div>

          {/* Expense Metric Card */}
          <motion.div
            custom={2}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            className="gd-glass-panel flex flex-col justify-between rounded-[22px] p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pengeluaran Bulan Ini
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500 dark:text-rose-400">
                <ArrowDownLeft className="h-4 w-4" />
              </span>
            </div>
            <div className="my-3 text-2xl font-extrabold tracking-tight text-rose-600 dark:text-rose-400 sm:text-3xl">
              {isLoading && !summary ? '...' : maskOrFormat(summary?.total_expense_this_month ?? 0, '-')}
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Total pengeluaran {getMonthNameID(month)} {year}
            </span>
          </motion.div>

          {/* Cashflow Chart Panel */}
          <motion.div
            custom={3}
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            className="gd-glass-panel rounded-[22px] p-5 sm:col-span-2"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Tren Arus Kas 6 Bulan
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Perbandingan pemasukan &amp; pengeluaran bulanan
                </p>
              </div>
            </div>
            <CashflowChart trends={report?.monthly_trends ?? []} privacyMode={privacyMode} />
          </motion.div>
        </div>
      </div>

      {/* Bottom Row: Insights + Recent Transactions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <motion.div
          custom={4}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          className="gd-glass-panel rounded-[22px] p-5 lg:col-span-4"
        >
          <div className="mb-3 flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6]">
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Insight Finansial
              </h2>
            </div>
            <span className="rounded-full bg-[#0D9488]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0D9488] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
              Tips
            </span>
          </div>
          <div className="space-y-2">
            <p className="rounded-xl border border-[#0D9488]/20 bg-[#0D9488]/[0.06] px-3 py-2.5 text-xs font-medium leading-relaxed text-slate-700 dark:border-[#2DD4BF]/20 dark:bg-[#2DD4BF]/[0.08] dark:text-slate-200">
              {rotatingInsight}
            </p>
            {(summary?.insights ?? []).map((text, idx) => (
              <p
                key={idx}
                className="rounded-xl bg-slate-100/70 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:bg-[#0B0F19]/45 dark:text-slate-300"
              >
                {text}
              </p>
            ))}
          </div>
        </motion.div>

        <motion.div
          custom={5}
          variants={panelVariants}
          initial="hidden"
          animate="visible"
          className="gd-glass-panel rounded-[22px] p-5 lg:col-span-8"
        >
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Transaksi Terbaru
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                5 catatan terakhir Anda
              </p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1E3A8A] transition-colors hover:underline dark:text-[#3B82F6]"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!summary || summary.recent_transactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 py-10 text-center dark:border-white/[0.08] dark:bg-[#0B0F19]/40">
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Belum ada data transaksi
              </p>
              <p className="mt-1 mb-4 text-xs text-slate-500 dark:text-slate-400">
                Mulai catat transaksi pertama Anda untuk memantau arus kas.
              </p>
              <Button onClick={() => setIsTxModalOpen(true)}>
                <Plus className="h-4 w-4" />
                <span>Catat Transaksi Pertama</span>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {summary.recent_transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl px-2 py-3 transition-colors duration-150 hover:bg-slate-100/70 dark:hover:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                        tx.type === 'income'
                          ? 'border-[#0D9488]/20 bg-[#0D9488]/10 text-[#0D9488] dark:border-[#2DD4BF]/25 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]'
                          : 'border-rose-500/20 bg-rose-500/10 text-rose-500 dark:text-rose-400'
                      }`}
                    >
                      {tx.type === 'income' ? (
                        <ArrowUpRight className="h-4 w-4" />
                      ) : (
                        <ArrowDownLeft className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {tx.description || tx.category_name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tx.category_name} • {formatDateID(tx.transaction_date)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-sm font-bold ${
                      tx.type === 'income'
                        ? 'text-[#0D9488] dark:text-[#2DD4BF]'
                        : 'text-rose-600 dark:text-rose-400'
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
        </motion.div>
      </div>

      <TransactionFormModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSaved={loadData}
      />
    </div>
  );
}
