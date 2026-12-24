<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_admin_can_create_and_list_users(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->getJson('/api/users')->assertForbidden();

        Sanctum::actingAs(User::factory()->agent()->create());
        $this->getJson('/api/users')->assertForbidden();

        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson('/api/users', [
            'name' => 'Nuevo Agente',
            'email' => 'agente@example.com',
            'password' => 'secret123',
            'role' => 'agent',
        ])->assertCreated()
            ->assertJsonPath('data.role', 'agent');

        $this->getJson('/api/users?role=agent')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_admin_cannot_delete_own_account(): void
    {
        $admin = User::factory()->admin()->create();
        $other = User::factory()->create();

        Sanctum::actingAs($admin);

        $this->deleteJson("/api/users/{$admin->id}")
            ->assertUnprocessable();

        $this->deleteJson("/api/users/{$other->id}")
            ->assertNoContent();
    }
}
