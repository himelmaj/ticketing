<?php

namespace Tests\Feature\Api;

use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_creates_ticket_and_cannot_view_others_or_change_status(): void
    {
        $user = User::factory()->create();
        $otherTicket = Ticket::factory()->create(['status' => TicketStatus::Open]);

        Sanctum::actingAs($user);

        $created = $this->postJson('/api/tickets', [
            'title' => 'Fallo VPN',
            'description' => 'No conecta desde casa',
            'priority' => 'high',
        ])->assertCreated()
            ->assertJsonPath('data.status', 'open');

        $ticketId = $created->json('data.id');

        $this->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson("/api/tickets/{$otherTicket->id}")
            ->assertForbidden();

        $this->patchJson("/api/tickets/{$ticketId}", [
            'status' => 'closed',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);
    }

    public function test_agent_resolves_ticket_and_internal_notes_are_hidden_from_user(): void
    {
        $user = User::factory()->create();
        $agent = User::factory()->agent()->create();
        $ticket = Ticket::factory()->create([
            'user_id' => $user->id,
            'status' => TicketStatus::Open,
            'resolved_at' => null,
        ]);

        Sanctum::actingAs($agent);

        $resolved = $this->patchJson("/api/tickets/{$ticket->id}", [
            'status' => 'resolved',
            'assigned_to' => $agent->id,
        ])->assertOk();

        $this->assertNotNull($resolved->json('data.resolved_at'));

        $this->postJson("/api/tickets/{$ticket->id}/comments", [
            'body' => 'Respuesta pública',
        ])->assertCreated();

        $this->postJson("/api/tickets/{$ticket->id}/comments", [
            'body' => 'Nota interna',
            'is_internal' => true,
        ])->assertCreated();

        $this->getJson("/api/tickets/{$ticket->id}/comments")
            ->assertOk()
            ->assertJsonCount(2, 'data');

        Sanctum::actingAs($user);

        $this->getJson("/api/tickets/{$ticket->id}/comments")
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }
}
