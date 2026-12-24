<?php

namespace Database\Factories;

use App\Models\TicketComment;
use Illuminate\Database\Eloquent\Factories\Factory;
use App\Models\Ticket;
use App\Models\User;

/**
 * @extends Factory<TicketComment>
 */
class TicketCommentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ticket_id' => Ticket::factory(),
            'user_id' => User::factory(),
            'body' => fake()->sentences(2, true),
            'is_internal' => false,
        ];
    }

    public function internal(): static
    {
        return $this->state(fn() => ['is_internal' => true]);
    }
}
