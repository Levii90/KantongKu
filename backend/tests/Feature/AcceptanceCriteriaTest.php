<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Category\Models\Category;
use App\Modules\Transaction\Models\Transaction;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcceptanceCriteriaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
    }

    /**
     * TC-AUTH-01: Login dengan kredensial yang salah harus return HTTP 422
     * dan menampilkan pesan validasi error pada API.
     */
    public function test_tc_auth_01_invalid_credentials_returns_422(): void
    {
        $apiResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'wrong@example.com',
            'password' => 'invalidpassword',
        ]);

        $apiResponse->assertStatus(422)
            ->assertJsonPath('status', 'error')
            ->assertJsonStructure(['errors' => ['email']]);
    }

    /**
     * TC-DASH-01: Dashboard ketika pengguna baru belum memiliki transaksi
     * harus menampilkan Total Saldo 0, status 200, dan recent_transactions kosong.
     */
    public function test_tc_dash_01_empty_dashboard_shows_zero_balance_and_empty_state(): void
    {
        $user = User::factory()->create();

        $token = $user->createToken('test')->plainTextToken;
        $apiResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/dashboard/summary?month=11&year=2026');

        $apiResponse->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.current_balance', 0)
            ->assertJsonPath('data.total_income_this_month', 0)
            ->assertJsonPath('data.total_expense_this_month', 0)
            ->assertJsonPath('data.recent_transactions', []);
    }

    /**
     * TC-TX-01: Pembuatan transaksi melalui API.
     */
    public function test_tc_tx_01_transaction_creation_and_attributes(): void
    {
        $user = User::factory()->create();
        $category = Category::where('user_id', $user->id)->first() ?? Category::first();
        $token = $user->createToken('test')->plainTextToken;

        $postResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/v1/transactions', [
                'type' => $category->type,
                'amount' => 50000,
                'category_id' => $category->id,
                'transaction_date' => '2026-11-11',
                'description' => 'Makan siang uji coba',
            ]);

        $postResponse->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.amount', 50000);

        $this->assertDatabaseHas('transactions', [
            'user_id' => $user->id,
            'amount' => 50000,
            'category_id' => $category->id,
        ]);
    }

    /**
     * TC-REP-01: Filter rentang tanggal pada laporan
     * Grafik tren dan persentase kategori diperbarui sesuai rentang tanggal.
     */
    public function test_tc_rep_01_reports_date_range_filtering(): void
    {
        $user = User::factory()->create();
        $expenseCategory = Category::where('type', 'expense')->first();

        // Buat transaksi di bulan Oktober
        Transaction::create([
            'user_id' => $user->id,
            'category_id' => $expenseCategory->id,
            'type' => 'expense',
            'amount' => 150000,
            'transaction_date' => '2026-10-15',
            'description' => 'Transaksi Oktober',
        ]);

        // Buat transaksi di bulan November
        Transaction::create([
            'user_id' => $user->id,
            'category_id' => $expenseCategory->id,
            'type' => 'expense',
            'amount' => 200000,
            'transaction_date' => '2026-11-05',
            'description' => 'Transaksi November',
        ]);

        // Test API Endpoint
        $token = $user->createToken('test')->plainTextToken;
        $apiResponse = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/v1/reports/summary?start_date=2026-10-01&end_date=2026-10-31');

        $apiResponse->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.total_expense', 150000);
    }

    /**
     * TC-SEC-01: Pengguna terautentikasi mencoba mengakses ID transaksi milik pengguna lain melalui API
     * Expected Output: HTTP 404 (Resource not found, mencegah IDOR & kebocoran ID).
     */
    public function test_tc_sec_01_cannot_access_other_users_transaction(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $category = Category::first();

        $transactionB = Transaction::create([
            'user_id' => $userB->id,
            'category_id' => $category->id,
            'type' => 'expense',
            'amount' => 99000,
            'transaction_date' => '2026-11-10',
            'description' => 'Rahasia User B',
        ]);

        $tokenA = $userA->createToken('token-a')->plainTextToken;

        // User A mencoba mengakses transaksi milik User B
        $response = $this->withHeader('Authorization', 'Bearer ' . $tokenA)
            ->getJson('/api/v1/transactions/' . $transactionB->id);

        $response->assertStatus(404);
    }
}
