<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Budget\Models\Budget;
use App\Modules\Category\Models\Category;
use App\Modules\Report\Models\FinancialInsight;
use App\Modules\Transaction\Models\Transaction;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
    }

    public function test_idor_protection_across_all_modules(): void
    {
        $attacker = User::factory()->create();
        $victim = User::factory()->create();

        $victimCategory = Category::create([
            'user_id' => $victim->id,
            'name' => 'Victim Private',
            'type' => 'expense',
            'is_system_default' => false,
        ]);
        $victimTx = Transaction::create([
            'user_id' => $victim->id,
            'category_id' => $victimCategory->id,
            'type' => 'expense',
            'amount' => 50000,
            'transaction_date' => '2026-11-10',
        ]);
        $victimBudget = Budget::create([
            'user_id' => $victim->id,
            'category_id' => $victimCategory->id,
            'amount_limit' => 500000,
            'month' => 11,
            'year' => 2026,
        ]);
        $victimInsight = FinancialInsight::create([
            'user_id' => $victim->id,
            'message' => 'Victim insight',
            'month' => 11,
            'year' => 2026,
        ]);

        $token = $attacker->createToken('attacker')->plainTextToken;
        $headers = ['Authorization' => 'Bearer '.$token];

        foreach ([
            '/api/v1/categories/'.$victimCategory->id,
            '/api/v1/transactions/'.$victimTx->id,
            '/api/v1/budgets/'.$victimBudget->id,
            '/api/v1/insights/'.$victimInsight->id,
        ] as $url) {
            $this->withHeaders($headers)->getJson($url)->assertNotFound();
            $this->withHeaders($headers)->deleteJson($url)->assertNotFound();
        }
    }

    public function test_mass_assignment_cannot_override_user_id_and_security_headers_are_set(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $expenseCategory = Category::query()->whereNull('user_id')->where('type', 'expense')->firstOrFail();

        $token = $user->createToken('user-token')->plainTextToken;
        $headers = ['Authorization' => 'Bearer '.$token];

        $response = $this->withHeaders($headers)->postJson('/api/v1/transactions', [
            'user_id' => $otherUser->id,
            'type' => 'expense',
            'category_id' => $expenseCategory->id,
            'amount' => 25000,
            'transaction_date' => '2026-11-15',
            'description' => 'Mass assignment probe',
        ]);

        $response->assertCreated()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY');

        $this->assertDatabaseHas('transactions', [
            'id' => $response->json('data.id'),
            'user_id' => $user->id,
        ]);
    }
}
