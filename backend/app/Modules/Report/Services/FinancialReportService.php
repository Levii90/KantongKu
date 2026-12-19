<?php

namespace App\Modules\Report\Services;

use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Support\Collection;

class FinancialReportService
{
    public function getDashboardSummary(User $user, ?int $month = null, ?int $year = null): array
    {
        $month ??= now()->month;
        $year ??= now()->year;

        $periodStart = Carbon::create($year, $month, 1, 0, 0, 0);
        $periodEnd = $periodStart->copy()->endOfMonth();

        $monthIncome = $this->getTotalsForPeriod($user, $periodStart->toDateString(), $periodEnd->toDateString(), 'income');
        $monthExpense = $this->getTotalsForPeriod($user, $periodStart->toDateString(), $periodEnd->toDateString(), 'expense');
        $totalIncome = $this->getTotalsForType($user, 'income');
        $totalExpense = $this->getTotalsForType($user, 'expense');

        $currentBalance = (float) $totalIncome - (float) $totalExpense;
        $recentTransactions = $user->transactions()->with('category')->orderByDesc('transaction_date')->orderByDesc('id')->limit(5)->get()->map(function ($transaction) {
            return [
                'id' => (int) $transaction->id,
                'type' => $transaction->type,
                'category_name' => $transaction->category?->name ?? 'Uncategorized',
                'amount' => (float) $transaction->amount,
                'transaction_date' => $transaction->transaction_date->format('Y-m-d'),
                'description' => $transaction->description,
            ];
        })->values()->all();

        return [
            'current_balance' => round($currentBalance, 2),
            'total_income_this_month' => round((float) $monthIncome, 2),
            'total_expense_this_month' => round((float) $monthExpense, 2),
            'recent_transactions' => $recentTransactions,
            'insights' => $this->generateInsights($user, $periodStart, $periodEnd),
        ];
    }

    public function getSummary(User $user, string $startDate, string $endDate): array
    {
        $totalsByType = $user->transactions()
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->selectRaw('type, SUM(amount) as total_amount')
            ->groupBy('type')
            ->pluck('total_amount', 'type');

        $totalIncome = (float) ($totalsByType['income'] ?? 0);
        $totalExpense = (float) ($totalsByType['expense'] ?? 0);
        $netSavings = $totalIncome - $totalExpense;

        $categoryBreakdown = $user->transactions()
            ->leftJoin('categories', 'transactions.category_id', '=', 'categories.id')
            ->where('transactions.type', 'expense')
            ->whereBetween('transactions.transaction_date', [$startDate, $endDate])
            ->selectRaw("COALESCE(categories.name, 'Uncategorized') as category_name, SUM(transactions.amount) as total_amount")
            ->groupBy('transactions.category_id', 'categories.name')
            ->orderByDesc('total_amount')
            ->get()
            ->map(function ($row) use ($totalExpense) {
                $sum = (float) $row->total_amount;

                return [
                    'category_name' => $row->category_name,
                    'total_amount' => round($sum, 2),
                    'percentage' => $totalExpense > 0 ? round((($sum / $totalExpense) * 100), 2) : 0,
                ];
            })
            ->values()
            ->all();

        $dailyTotals = $user->transactions()
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->selectRaw('transaction_date, type, SUM(amount) as total_amount')
            ->groupBy('transaction_date', 'type')
            ->get();

        $monthlyTrends = $this->buildMonthlyTrend($dailyTotals, $startDate, $endDate);

        return [
            'total_income' => round($totalIncome, 2),
            'total_expense' => round($totalExpense, 2),
            'net_savings' => round($netSavings, 2),
            'category_breakdown' => $categoryBreakdown,
            'monthly_trends' => $monthlyTrends,
        ];
    }

    public function getChartData(User $user, string $startDate, string $endDate): array
    {
        return $this->getSummary($user, $startDate, $endDate);
    }

    protected function generateInsights(User $user, Carbon $periodStart, Carbon $periodEnd): array
    {
        $thisMonthExpense = $this->getTotalsForPeriod($user, $periodStart->toDateString(), $periodEnd->toDateString(), 'expense');
        $thisMonthIncome = $this->getTotalsForPeriod($user, $periodStart->toDateString(), $periodEnd->toDateString(), 'income');

        if ((float) $thisMonthExpense === 0 && (float) $thisMonthIncome === 0) {
            return ['Belum ada transaksi untuk periode ini.'];
        }

        $previousMonthStart = $periodStart->copy()->subMonth()->startOfMonth();
        $previousMonthEnd = $previousMonthStart->copy()->endOfMonth();
        $previousMonthExpense = $this->getTotalsForPeriod($user, $previousMonthStart->toDateString(), $previousMonthEnd->toDateString(), 'expense');

        $insights = [];
        if ((float) $previousMonthExpense > 0) {
            $changePercent = ((float) $thisMonthExpense - (float) $previousMonthExpense) / (float) $previousMonthExpense * 100;
            $direction = $changePercent >= 0 ? 'meningkat' : 'turun';
            $insights[] = 'Pengeluaran Anda bulan ini '.$direction.' '.round(abs($changePercent), 2).'% dibanding bulan lalu.';
        }

        $largestCategory = $user->transactions()
            ->leftJoin('categories', 'transactions.category_id', '=', 'categories.id')
            ->where('transactions.type', 'expense')
            ->whereBetween('transactions.transaction_date', [$periodStart->toDateString(), $periodEnd->toDateString()])
            ->selectRaw("COALESCE(categories.name, 'Uncategorized') as category_name, SUM(transactions.amount) as total_amount")
            ->groupBy('transactions.category_id', 'categories.name')
            ->orderByDesc('total_amount')
            ->value('category_name');

        if ($largestCategory) {
            $insights[] = 'Kategori pengeluaran terbesar bulan ini adalah '.$largestCategory.'.';
        }

        return $insights;
    }

    protected function getTotalsForType(User $user, string $type): float
    {
        return (float) $user->transactions()->where('type', $type)->sum('amount');
    }

    protected function getTotalsForPeriod(User $user, string $startDate, string $endDate, string $type): float
    {
        return (float) $user->transactions()->where('type', $type)->whereBetween('transaction_date', [$startDate, $endDate])->sum('amount');
    }

    protected function buildMonthlyTrend(Collection $dailyTotals, string $startDate, string $endDate): array
    {
        $periodStart = Carbon::parse($startDate)->startOfMonth();
        $periodEnd = Carbon::parse($endDate)->endOfMonth();
        $totalsByMonth = $dailyTotals->groupBy(
            fn ($row) => Carbon::parse($row->transaction_date)->format('Y-m'),
        );

        $trend = [];
        foreach (CarbonPeriod::create($periodStart, '1 month', $periodEnd) as $month) {
            $monthRows = $totalsByMonth->get($month->format('Y-m'), collect());

            $trend[] = [
                'month' => $month->format('Y-m'),
                'income' => round((float) $monthRows->where('type', 'income')->sum('total_amount'), 2),
                'expense' => round((float) $monthRows->where('type', 'expense')->sum('total_amount'), 2),
            ];
        }

        return $trend;
    }
}
