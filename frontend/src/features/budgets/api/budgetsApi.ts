import { api } from '../../../lib/api';
import { invalidateCache } from '../../../lib/queryCache';

export interface BudgetItem {
  id: number;
  category_id: number;
  category_name: string;
  amount_limit: number;
  month: number;
  year: number;
}

export interface BudgetPayload {
  category_id: number;
  amount_limit: number;
  month: number;
  year: number;
}

export async function listBudgets(month: number, year: number): Promise<BudgetItem[]> {
  const { data } = await api.get<{ status: string; data: BudgetItem[] }>('/budgets', {
    params: { month, year },
  });
  return data.data;
}

export async function createBudget(payload: BudgetPayload): Promise<BudgetItem> {
  const { data } = await api.post<{ status: string; data: BudgetItem }>('/budgets', payload);
  invalidateCache('budgets:');
  return data.data;
}

export async function updateBudget(id: number, payload: BudgetPayload): Promise<BudgetItem> {
  const { data } = await api.put<{ status: string; data: BudgetItem }>(`/budgets/${id}`, payload);
  invalidateCache('budgets:');
  return data.data;
}

export async function deleteBudget(id: number): Promise<void> {
  await api.delete(`/budgets/${id}`);
  invalidateCache('budgets:');
}
