import { api } from '../../../lib/api';

export interface RecentTransaction {
  id: number;
  type: 'income' | 'expense';
  category_name: string;
  amount: number;
  transaction_date: string;
  description: string | null;
}

export interface DashboardSummary {
  current_balance: number;
  total_income_this_month: number;
  total_expense_this_month: number;
  recent_transactions: RecentTransaction[];
  insights: string[];
}

export interface ReportSummary {
  total_income: number;
  total_expense: number;
  net_savings: number;
  category_breakdown: Array<{
    category_name: string;
    total_amount: number;
    percentage: number;
  }>;
  monthly_trends: Array<{
    month: string;
    income: number;
    expense: number;
  }>;
}

export async function getDashboardSummary(month: number, year: number): Promise<DashboardSummary> {
  const { data } = await api.get<{ status: string; data: DashboardSummary }>('/dashboard/summary', {
    params: { month, year },
  });
  return data.data;
}

export async function getReportSummary(startDate: string, endDate: string): Promise<ReportSummary> {
  const { data } = await api.get<{ status: string; data: ReportSummary }>('/reports/summary', {
    params: { start_date: startDate, end_date: endDate },
  });
  return data.data;
}
