<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogPostSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('role', 'admin')->first() ?? User::factory()->admin()->create();

        $posts = [
            [
                'title' => 'Comment développer son leadership en 2024',
                'content' => "Le leadership est une compétence essentielle dans le monde professionnel actuel...",
                'excerpt' => 'Découvrez les clés pour devenir un leader inspirant.',
                'category' => 'Leadership',
            ],
            [
                'title' => 'Les tendances du marketing digital en RDC',
                'content' => "Le marketing digital en République Démocratique du Congo connaît une croissance...",
                'excerpt' => 'Explorez les opportunités du digital au Congo.',
                'category' => 'Marketing Digital',
            ],
            [
                'title' => '5 conseils pour réussir son entretien d\'embauche',
                'content' => "L'entretien d'embauche est une étape cruciale dans votre carrière...",
                'excerpt' => 'Préparez-vous efficacement pour vos entretiens.',
                'category' => 'Carrière',
            ],
        ];

        foreach ($posts as $post) {
            BlogPost::create([
                ...$post,
                'slug' => Str::slug($post['title']),
                'author_id' => $admin->id,
                'status' => 'published',
                'published_at' => now(),
            ]);
        }
    }
}
