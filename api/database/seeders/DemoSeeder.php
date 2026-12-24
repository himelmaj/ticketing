<?php

namespace Database\Seeders;

use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $extraAgents = User::factory()->count(3)->agent()->create();
        $extraUsers = User::factory()->count(10)->create();

        $staff = User::whereIn('role', [UserRole::Admin->value, UserRole::Agent->value])->get();
        $demoUser = User::where('email', 'user@ticketing.com')->first();
        $allUsers = $extraUsers->when($demoUser, fn ($c) => $c->push($demoUser));

        $tickets = collect();

        if ($demoUser) {
            foreach (TicketStatus::cases() as $status) {
                $tickets->push(
                    Ticket::factory()->create([
                        'user_id' => $demoUser->id,
                        'status' => $status,
                        'assigned_to' => $status === TicketStatus::Open ? null : $staff->random()->id,
                        'resolved_at' => in_array($status, [TicketStatus::Resolved, TicketStatus::Closed], true)
                            ? now()->subDays(fake()->numberBetween(1, 5))
                            : null,
                    ])
                );
            }
        }

        for ($i = 0; $i < 31; $i++) {
            $status = fake()->randomElement(TicketStatus::cases());
            $assignedTo = $status === TicketStatus::Open && fake()->boolean(45)
                ? null
                : $staff->random()->id;

            $tickets->push(
                Ticket::factory()->create([
                    'user_id' => $allUsers->random()->id,
                    'status' => $status,
                    'assigned_to' => $assignedTo,
                    'resolved_at' => in_array($status, [TicketStatus::Resolved, TicketStatus::Closed], true)
                        ? now()->subDays(fake()->numberBetween(1, 10))
                        : null,
                ])
            );
        }

        foreach ($tickets as $ticket) {
            $publicCount = fake()->numberBetween(1, 3);

            for ($i = 0; $i < $publicCount; $i++) {
                $author = $i % 2 === 0 ? $ticket->user_id : ($ticket->assigned_to ?? $staff->random()->id);

                TicketComment::factory()->create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $author,
                    'is_internal' => false,
                ]);
            }

            if (fake()->boolean(65)) {
                TicketComment::factory()->internal()->create([
                    'ticket_id' => $ticket->id,
                    'user_id' => $ticket->assigned_to ?? $staff->random()->id,
                ]);
            }
        }
    }
}
