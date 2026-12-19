import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../../shared/hooks/useTheme';
import { formatYearMonthID } from '../../../shared/utils/formatDateID';
import { formatRupiah } from '../../../shared/utils/formatRupiah';

interface CashflowChartProps {
  trends: Array<{
    month: string;
    income: number;
    expense: number;
  }>;
  privacyMode?: boolean;
}

export function CashflowChart({ trends, privacyMode = false }: CashflowChartProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const chartData = trends.map((item) => ({
    label: formatYearMonthID(item.month),
    Pemasukan: item.income,
    Pengeluaran: item.expense,
  }));

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-slate-500">
        Belum ada data tren arus kas.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(15, 23, 42, 0.08)'}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val: number) => {
              if (privacyMode) return '•••';
              if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}Jt`;
              if (val >= 1_000) return `${Math.round(val / 1_000)}Rb`;
              return String(val);
            }}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(59, 130, 246, 0.08)' : 'rgba(30, 58, 138, 0.06)' }}
            contentStyle={{
              backgroundColor: isDark ? '#111827' : '#ffffff',
              borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: isDark ? '#f8fafc' : '#0f172a',
            }}
            formatter={(value) =>
              privacyMode ? '••••••' : formatRupiah(Number(value ?? 0))
            }
          />
          <Bar
            dataKey="Pemasukan"
            fill={isDark ? '#2DD4BF' : '#0D9488'}
            radius={[6, 6, 0, 0]}
            animationDuration={260}
          />
          <Bar
            dataKey="Pengeluaran"
            fill="#ef4444"
            radius={[6, 6, 0, 0]}
            animationDuration={260}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
