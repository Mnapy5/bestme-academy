<?php

namespace Database\Seeders;

use App\Models\Formation;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FormationSeeder extends Seeder
{
    public function run(): void
    {
        $formations = [
            [
                'title' => 'Leadership Transformationnel',
                'description' => 'Développez vos compétences en leadership pour devenir un leader inspirant et efficace. Cette formation couvre la communication, la prise de décision, et la gestion d\'équipe.',
                'objectives' => json_encode([
                    'Comprendre les styles de leadership',
                    'Maîtriser l\'art de la communication',
                    'Développer l\'intelligence émotionnelle',
                    'Savoir motiver et inspirer une équipe',
                ]),
                'duration' => '12 semaines',
                'price' => 250.00,
                'category' => 'Leadership',
                'prerequisites' => json_encode(['Aucun prérequis']),
                'status' => 'published',
                'max_students' => 50,
            ],
            [
                'title' => 'Entrepreneuriat et Création d\'Entreprise',
                'description' => 'Apprenez à transformer votre idée en entreprise prospère. De la conception du business plan à la recherche de financement.',
                'objectives' => json_encode([
                    'Élaborer un business plan solide',
                    'Comprendre le marché congolais',
                    'Maîtriser les bases de la comptabilité',
                    'Stratégies de financement',
                ]),
                'duration' => '16 semaines',
                'price' => 300.00,
                'category' => 'Entrepreneuriat',
                'prerequisites' => json_encode(['Avoir une idée de projet']),
                'status' => 'published',
                'max_students' => 40,
            ],
            [
                'title' => 'Art Oratoire et Prise de Parole en Public',
                'description' => 'Surmontez votre peur de parler en public et devenez un orateur captivant. Techniques de rhétorique, gestion du trac et langage corporel.',
                'objectives' => json_encode([
                    'Vaincre le trac',
                    'Structurer un discours',
                    'Maîtriser le langage non verbal',
                    'Captiver son audience',
                ]),
                'duration' => '8 semaines',
                'price' => 200.00,
                'category' => 'Communication',
                'prerequisites' => json_encode(['Aucun prérequis']),
                'status' => 'published',
                'max_students' => 30,
            ],
            [
                'title' => 'Marketing Digital et Réseaux Sociaux',
                'description' => 'Maîtrisez les outils du marketing digital pour promouvoir votre entreprise ou votre marque personnelle sur les réseaux sociaux.',
                'objectives' => json_encode([
                    'Stratégie de contenu',
                    'Publicité Facebook et Instagram',
                    'SEO et référencement',
                    'Analyse des performances',
                ]),
                'duration' => '10 semaines',
                'price' => 275.00,
                'category' => 'Marketing Digital',
                'prerequisites' => json_encode(['Connaissances de base en informatique']),
                'status' => 'published',
                'max_students' => 45,
            ],
            [
                'title' => 'Intelligence Artificielle et Outils Numériques',
                'description' => 'Découvrez comment l\'IA transforme le monde professionnel. Apprenez à utiliser les outils d\'IA pour augmenter votre productivité.',
                'objectives' => json_encode([
                    'Comprendre les bases de l\'IA',
                    'Utiliser ChatGPT et autres outils',
                    'Automatiser des tâches',
                    'Éthique de l\'IA',
                ]),
                'duration' => '6 semaines',
                'price' => 350.00,
                'category' => 'IA & Numérique',
                'prerequisites' => json_encode(['Ordinateur portable']),
                'status' => 'published',
                'max_students' => 25,
            ],
            [
                'title' => 'Éducation Financière et Investissement',
                'description' => 'Apprenez à gérer vos finances personnelles, à épargner efficacement et à investir pour votre avenir.',
                'objectives' => json_encode([
                    'Budget personnel',
                    'Épargne et investissement',
                    'Gestion des dettes',
                    'Planification financière',
                ]),
                'duration' => '8 semaines',
                'price' => 225.00,
                'category' => 'Finance',
                'prerequisites' => json_encode(['Aucun prérequis']),
                'status' => 'published',
                'max_students' => 50,
            ],
        ];

        foreach ($formations as $formation) {
            $formation['slug'] = Str::slug($formation['title']);
            Formation::create($formation);
        }
    }
}
