import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';
import { AppLayout } from './AppLayout';

const LoginPage = lazy(() =>
  import('../features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('../features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })),
);
const TransitionEnterPage = lazy(() =>
  import('../features/auth/pages/TransitionEnterPage').then((m) => ({
    default: m.TransitionEnterPage,
  })),
);
const DashboardPage = lazy(() =>
  import('../features/dashboard/pages/DashboardPage').then((m) => ({
    default: m.DashboardPage,
  })),
);
const TransactionsPage = lazy(() =>
  import('../features/transactions/pages/TransactionsPage').then((m) => ({
    default: m.TransactionsPage,
  })),
);
const BudgetsPage = lazy(() =>
  import('../features/budgets/pages/BudgetsPage').then((m) => ({ default: m.BudgetsPage })),
);
const CategoriesPage = lazy(() =>
  import('../features/categories/pages/CategoriesPage').then((m) => ({
    default: m.CategoriesPage,
  })),
);

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#1E3A8A] border-t-transparent dark:border-[#3B82F6]" />
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Memuat halaman...
        </p>
      </div>
    </div>
  );
}

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    path: '/register',
    element: withSuspense(<RegisterPage />),
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/welcome',
        element: withSuspense(<TransitionEnterPage />),
      },
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: withSuspense(<DashboardPage />) },
          { path: '/transactions', element: withSuspense(<TransactionsPage />) },
          { path: '/budgets', element: withSuspense(<BudgetsPage />) },
          { path: '/categories', element: withSuspense(<CategoriesPage />) },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
