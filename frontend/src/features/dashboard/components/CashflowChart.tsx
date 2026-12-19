import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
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
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(51, 65, 85, 0.35)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 11 }}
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
            cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }}
            contentStyle={{
              backgroundColor: '#0f172a',
              borderColor: '#1e293b',
              borderRadius: '0.75rem',
              fontSize: '12px',
              color: '#f1f5f9',
            }}
            formatter={(value) =>
              privacyMode ? '••••••' : formatRupiah(Number(value ?? 0))
            }
          />
          <Bar dataKey="Pemasukan" fill="#10b981" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
