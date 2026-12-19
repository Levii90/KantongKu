<?php

use App\Modules\Report\Controllers\DashboardController;
use App\Modules\Report\Controllers\FinancialInsightController;
use App\Modules\Report\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);

    Route::prefix('insights')->group(function () {
        Route::get('/', [FinancialInsightController::class, 'index']);
        Route::post('/', [FinancialInsightController::class, 'store']);
        Route::get('/{insight}', [FinancialInsightController::class, 'show']);
        Route::put('/{insight}', [FinancialInsightController::class, 'update']);
        Route::delete('/{insight}', [FinancialInsightController::class, 'destroy']);
    });

    Route::prefix('reports')->group(function () {
        Route::get('/summary', [ReportController::class, 'summary']);
        Route::get('/chart-data', [ReportController::class, 'chartData']);
    });
});
