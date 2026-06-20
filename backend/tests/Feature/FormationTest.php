<?php

namespace Tests\Feature;

use App\Models\Formation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FormationTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_formations()
    {
        Formation::factory()->count(5)->create(['status' => 'published']);

        $response = $this->getJson('/api/v1/formations');

        $response->assertStatus(200)
            ->assertJsonCount(5, 'data');
    }

    public function test_can_create_inscription()
    {
        $formation = Formation::factory()->create(['status' => 'published']);

        $data = [
            'first_name' => 'John',
            'last_name' => 'Doe',
            'gender' => 'M',
            'birth_date' => '2000-01-01',
            'phone' => '+243999999999',
            'email' => 'john@example.com',
            'city' => 'Kinshasa',
            'commune' => 'Gombe',
            'quarter' => 'Centre',
            'education_level' => 'licence',
            'motivation' => 'Je veux apprendre et développer mes compétences pour contribuer au développement de mon pays.',
        ];

        $response = $this->postJson("/api/v1/formations/{$formation->slug}/enroll", $data);

        $response->assertStatus(201)
            ->assertJson(['message' => 'Votre inscription a été enregistrée avec succès !']);
    }

    public function test_cannot_enroll_in_full_formation()
    {
        $formation = Formation::factory()->create([
            'status' => 'published',
            'max_students' => 1,
        ]);

        // First inscription
        $this->postJson("/api/v1/formations/{$formation->slug}/enroll", [
            // ... data
        ]);

        // Second inscription should fail
        $response = $this->postJson("/api/v1/formations/{$formation->slug}/enroll", [
            // ... data
        ]);

        $response->assertStatus(400);
    }
}
