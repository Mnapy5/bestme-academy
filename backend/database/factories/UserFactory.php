<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'first_name' => fake()->firstName(),
            'last_name' => fake()->lastName(),
            'middle_name' => fake()->optional()->firstName(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'phone' => '+243' . fake()->numerify('#########'),
            'whatsapp' => fake()->optional()->phoneNumber(),
            'password' => bcrypt('password'),
            'gender' => fake()->randomElement(['M', 'F']),
            'birth_date' => fake()->dateTimeBetween('-35 years', '-18 years'),
            'city' => fake()->randomElement(['Kinshasa', 'Lubumbashi', 'Goma', 'Bukavu', 'Kisangani']),
            'commune' => fake()->word(),
            'quarter' => fake()->streetName(),
            'education_level' => fake()->randomElement(['secondaire', 'graduat', 'licence', 'master']),
            'profession' => fake()->optional()->jobTitle(),
            'interest_domain' => fake()->optional()->randomElement(['technologie', 'business', 'art', 'education']),
            'photo' => null,
            'bio' => fake()->optional()->paragraph(),
            'role' => 'apprenant',
            'is_active' => true,
            'remember_token' => Str::random(10),
        ];
    }

    public function admin(): static
    {
        return $this->state(fn(array $attributes) => [
            'role' => 'admin',
        ]);
    }

    public function formateur(): static
    {
        return $this->state(fn(array $attributes) => [
            'role' => 'formateur',
        ]);
    }
}
