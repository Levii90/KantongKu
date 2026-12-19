import { api } from '../../../lib/api';
import { invalidateCache } from '../../../lib/queryCache';

export interface Category {
  id: number;
  name: string;
  type: 'income' | 'expense';
  icon: string | null;
  color: string;
  is_system_default: boolean;
}

export interface CategoryPayload {
  name: string;
  type: 'income' | 'expense';
  icon?: string;
  color?: string;
}

export async function listCategories(type?: 'income' | 'expense'): Promise<Category[]> {
  const { data } = await api.get<{ status: string; data: Category[] }>('/categories', {
    params: type ? { type } : undefined,
  });
  return data.data;
}

export async function createCategory(payload: CategoryPayload): Promise<Category> {
  const { data } = await api.post<{ status: string; data: Category }>('/categories', payload);
  invalidateCache('categories:');
  return data.data;
}

export async function updateCategory(id: number, payload: CategoryPayload): Promise<Category> {
  const { data } = await api.put<{ status: string; data: Category }>(`/categories/${id}`, payload);
  invalidateCache();
  return data.data;
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/categories/${id}`);
  invalidateCache('categories:');
}
