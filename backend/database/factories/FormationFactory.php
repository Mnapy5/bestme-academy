<?php

namespace Database\Factories;

use App\Models\Formation;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class FormationFactory extends Factory
{
    protected $model = Formation::class;

    public function definition(): array
    {
        $title = fake()->unique()->sentence(3);

        return [
            'title' => $title,
            'slug' => Str::slug($title),
            'description' => fake()->paragraphs(3, true),
            'objectives' => json_encode(fake()->sentences(4)),
            'duration' => fake()->randomElement(['6 semaines', '8 semaines', '12 semaines', '16 semaines']),
            'price' => fake()->randomFloat(2, 0, 500),
            'image' => null,
            'status' => fake()->randomElement(['draft', 'published', 'archived']),
            'max_students' => fake()->optional()->numberBetween(20, 100),
            'start_date' => fake()->optional()->dateTimeBetween('now', '+3 months'),
            'end_date' => fake()->optional()->dateTimeBetween('+3 months', '+6 months'),
            'category' => fake()->randomElement(['Leadership', 'Entrepreneuriat', 'Communication', 'Marketing Digital', 'IA & Numérique', 'Finance']),
            'prerequisites' => json_encode(fake()->optional()->sentences(2)),
        ];
    }
}
