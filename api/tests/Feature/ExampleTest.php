<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_the_application_returns_a_successful_json_response(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertJson([
                'name' => 'Ticketing API',
                'status' => 'ok',
            ]);
    }
}
