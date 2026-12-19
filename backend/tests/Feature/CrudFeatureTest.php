<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Category\Models\Category;
use App\Modules\Report\Models\FinancialInsight;
use App\Modules\Transaction\Models\Transaction;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CrudFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(CategorySeeder::class);
    }

    public function test_api_supports_owned_category_and_transaction_crud(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $token = $user->createToken('crud-test')->plainTextToken;
        $headers = ['Authorization' => 'Bearer '.$token];

        $categoryResponse = $this->withHeaders($headers)->postJson('/api/v1/categories', [
            'name' => 'Freelance',
            'type' => 'income',
            'icon' => 'briefcase',
            'color' => '#22AA77',
        ])->assertCreated();
        $categoryId = $categoryResponse->json('data.id');

        $this->withHeaders($headers)->getJson('/api/v1/categories/'.$categoryId)
            ->assertOk()
            ->assertJsonPath('data.name', 'Freelance');

        $this->withHeaders($headers)->putJson('/api/v1/categories/'.$categoryId, [
            'name' => 'Proyek',
            'type' => 'income',
            'icon' => 'wallet',
            'color' => '#3366FF',
        ])->assertOk()->assertJsonPath('data.name', 'Proyek');
        $transaction = $this->withHeaders($headers)->postJson('/api/v1/transactions', [
            'type' => 'income',
            'category_id' => $categoryId,
            'amount' => 1000000,
            'transaction_date' => '2026-11-11',
            'description' => 'Pekerjaan pertama',
        ])->assertCreated()->json('data');

        $this->withHeaders($headers)->putJson('/api/v1/transactions/'.$transaction['id'], [
            'type' => 'income',
            'category_id' => $categoryId,
            'amount' => 1500000,
            'transaction_date' => '2026-11-12',
            'description' => 'Pekerjaan diperbarui',
        ])->assertOk()->assertJsonPath('data.amount', 1500000);

        $this->withHeaders($headers)->putJson('/api/v1/categories/'.$categoryId, [
            'name' => 'Proyek',
            'type' => 'expense',
            'icon' => 'wallet',
            'color' => '#3366FF',
        ])->assertUnprocessable();

        $otherCategory = Category::create([
            'user_id' => $otherUser->id,
            'name' => 'Income private',
            'type' => 'income',
            'is_system_default' => false,
        ]);
        $this->withHeaders($headers)->putJson('/api/v1/categories/'.$otherCategory->id, [
            'name' => 'Unauthorized edit',
            'type' => 'income',
        ])->assertNotFound();
        $this->withHeaders($headers)->getJson('/api/v1/categories/'.$otherCategory->id)->assertNotFound();

        $otherTransaction = Transaction::create([
            'user_id' => $otherUser->id,
            'category_id' => Category::query()->whereNull('user_id')->where('type', 'income')->firstOrFail()->id,
            'type' => 'income',
            'amount' => 30000,
            'transaction_date' => '2026-11-11',
        ]);
        $this->withHeaders($headers)->deleteJson('/api/v1/transactions/'.$otherTransaction->id)->assertNotFound();

        $this->withHeaders($headers)->deleteJson('/api/v1/categories/'.$categoryId)->assertUnprocessable();
        $this->withHeaders($headers)->deleteJson('/api/v1/transactions/'.$transaction['id'])->assertOk();
        $this->withHeaders($headers)->deleteJson('/api/v1/categories/'.$categoryId)->assertOk();
        $this->assertDatabaseMissing('categories', ['id' => $categoryId]);
    }

    public function test_api_supports_manual_insight_crud_and_owner_scoping(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $token = $user->createToken('insight-test')->plainTextToken;
        $headers = ['Authorization' => 'Bearer '.$token];

        $insight = $this->withHeaders($headers)->postJson('/api/v1/insights', [
            'message' => 'Sisihkan 10 persen pemasukan.',
            'month' => 11,
            'year' => 2026,
        ])->assertCreated()->json('data');

        $this->withHeaders($headers)->getJson('/api/v1/insights')
            ->assertOk()
            ->assertJsonPath('data.0.message', 'Sisihkan 10 persen pemasukan.');

        $this->withHeaders($headers)->putJson('/api/v1/insights/'.$insight['id'], [
            'message' => 'Sisihkan 15 persen pemasukan.',
            'month' => 12,
            'year' => 2026,
        ])->assertOk()->assertJsonPath('data.message', 'Sisihkan 15 persen pemasukan.');

        $otherInsight = FinancialInsight::create([
            'user_id' => $otherUser->id,
            'message' => 'Catatan privat pengguna lain',
            'month' => 11,
            'year' => 2026,
        ]);
        $this->withHeaders($headers)->getJson('/api/v1/insights/'.$otherInsight->id)->assertNotFound();
        $this->withHeaders($headers)->deleteJson('/api/v1/insights/'.$otherInsight->id)->assertNotFound();

        $this->withHeaders($headers)->deleteJson('/api/v1/insights/'.$insight['id'])->assertOk();
        $this->assertDatabaseMissing('financial_insights', ['id' => $insight['id']]);
    }
}
