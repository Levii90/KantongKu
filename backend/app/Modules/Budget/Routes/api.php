<?php

use App\Modules\Budget\Controllers\BudgetController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->prefix('budgets')->group(function () {
    Route::get('/', [BudgetController::class, 'index']);
    Route::post('/', [BudgetController::class, 'store']);
    Route::get('/{budget}', [BudgetController::class, 'show']);
    Route::put('/{budget}', [BudgetController::class, 'update']);
    Route::delete('/{budget}', [BudgetController::class, 'destroy']);
});
