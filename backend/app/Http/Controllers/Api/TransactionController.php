<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TransactionIndexRequest;
use App\Http\Requests\TransactionStoreRequest;
use App\Models\Transaction;
use App\Services\TransactionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TransactionController extends Controller
{
    public function __construct(private readonly TransactionService $transactionService) {}

    public function index(TransactionIndexRequest $request): JsonResponse
    {
        $paginator = $this->transactionService->listForUser(auth()->user(), $request->validated());

        return response()->json([
            'status' => 'success',
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'last_page' => $paginator->lastPage(),
            ],
        ]);
    }

    public function store(TransactionStoreRequest $request): JsonResponse
    {
        $transaction = $this->transactionService->createForUser(auth()->user(), $request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Transaksi berhasil dicatat.',
            'data' => [
                'id' => (int) $transaction->id,
                'type' => $transaction->type,
                'amount' => (float) $transaction->amount,
                'transaction_date' => $transaction->transaction_date->format('Y-m-d'),
                'category_id' => (int) $transaction->category_id,
                'description' => $transaction->description,
            ],
        ], 201);
    }

    public function show(Transaction $transaction): JsonResponse
    {
        if ($transaction->user_id !== auth()->id()) {
            abort(404, 'Resource not found');
        }

        return response()->json([
            'status' => 'success',
            'data' => $this->serializeTransaction($transaction),
        ]);
    }

    public function update(Transaction $transaction, TransactionStoreRequest $request): JsonResponse
    {
        $transaction = $this->transactionService->updateForUser(
            $request->user(),
            $transaction,
            $request->validated(),
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => $this->serializeTransaction($transaction),
        ]);
    }

    public function destroy(Transaction $transaction, Request $request): JsonResponse
    {
        $this->transactionService->deleteForUser($request->user(), $transaction);

        return response()->json([
            'status' => 'success',
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }

    private function serializeTransaction(Transaction $transaction): array
    {
        return [
            'id' => (int) $transaction->id,
            'type' => $transaction->type,
            'amount' => (float) $transaction->amount,
            'transaction_date' => $transaction->transaction_date->format('Y-m-d'),
            'category_id' => (int) $transaction->category_id,
            'description' => $transaction->description,
        ];
    }
}
