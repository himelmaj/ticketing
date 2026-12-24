<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::updateOrCreate(
            ['email' => 'admin@ticketing.com'],
            [
                'name' => 'Admin',
                'password' => 'password',
                'role' => UserRole::Admin,
            ]
        );

        User::updateOrCreate(
            ['email' => 'agent@ticketing.com'],
            [
                'name' => 'Agente Soporte',
                'password' => 'password',
                'role' => UserRole::Agent,
            ]
        );

        User::updateOrCreate(
            ['email' => 'user@ticketing.com'],
            [
                'name' => 'Usuario Demo',
                'password' => 'password',
                'role' => UserRole::User,
            ]
        );

        if (! app()->isProduction() && class_exists(\Faker\Factory::class)) {
            $this->call(DemoSeeder::class);
        }
    }
}
