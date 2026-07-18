<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Resource;
use App\Models\Formation;
use Illuminate\Support\Str;

class ResourceSeeder extends Seeder
{
    public function run(): void
    {
        $formations = Formation::all();

        $resources = [
            // Formation 1 : Leadership
            [
                'formation_id' => 1,
                'title' => 'Guide complet du Leadership Transformationnel',
                'type' => 'pdf',
                'file_name' => 'guide-leadership.pdf',
                'file_size' => '2.4 MB',
                'description' => 'Guide complet couvrant tous les modules de la formation.',
                'order' => 1,
            ],
            [
                'formation_id' => 1,
                'title' => 'Exercices pratiques de Leadership',
                'type' => 'document',
                'file_name' => 'exercices-leadership.docx',
                'file_size' => '500 KB',
                'description' => 'Exercices à compléter pour valider vos compétences.',
                'order' => 2,
            ],
            [
                'formation_id' => 1,
                'title' => 'Vidéo - Étude de cas : Leader inspirant',
                'type' => 'video',
                'file_name' => 'etude-cas-leadership.mp4',
                'file_size' => '45 min',
                'duration' => 45,
                'description' => 'Analyse d\'un cas réel de leadership transformationnel.',
                'order' => 3,
            ],
            [
                'formation_id' => 1,
                'title' => 'Modèle de plan d\'action personnel',
                'type' => 'spreadsheet',
                'file_name' => 'plan-action.xlsx',
                'file_size' => '350 KB',
                'description' => 'Template pour créer votre plan de développement personnel.',
                'order' => 4,
            ],

            // Formation 2 : Entrepreneuriat
            [
                'formation_id' => 2,
                'title' => 'Guide de création d\'entreprise en RDC',
                'type' => 'pdf',
                'file_name' => 'guide-creation-entreprise.pdf',
                'file_size' => '3.1 MB',
                'description' => 'Toutes les étapes pour créer votre entreprise en RDC.',
                'order' => 1,
            ],
            [
                'formation_id' => 2,
                'title' => 'Template Business Plan',
                'type' => 'document',
                'file_name' => 'business-plan-template.docx',
                'file_size' => '800 KB',
                'description' => 'Modèle professionnel de business plan.',
                'order' => 2,
            ],
            [
                'formation_id' => 2,
                'title' => 'Tableau de bord financier',
                'type' => 'spreadsheet',
                'file_name' => 'tableau-financier.xlsx',
                'file_size' => '1.2 MB',
                'description' => 'Outil de suivi financier pour votre entreprise.',
                'order' => 3,
            ],

            // Formation 3 : Art Oratoire
            [
                'formation_id' => 3,
                'title' => 'Techniques de respiration et diction',
                'type' => 'audio',
                'file_name' => 'exercices-respiration.mp3',
                'file_size' => '15 min',
                'duration' => 15,
                'description' => 'Exercices audio pour améliorer votre voix.',
                'order' => 1,
            ],
            [
                'formation_id' => 3,
                'title' => 'Exemples de discours inspirants',
                'type' => 'video',
                'file_name' => 'discours-inspirants.mp4',
                'file_size' => '30 min',
                'duration' => 30,
                'description' => 'Compilation des meilleurs discours pour analyse.',
                'order' => 2,
            ],
            [
                'formation_id' => 3,
                'title' => 'Grille d\'évaluation de discours',
                'type' => 'document',
                'file_name' => 'grille-evaluation.pdf',
                'file_size' => '200 KB',
                'description' => 'Outil pour évaluer et améliorer vos discours.',
                'order' => 3,
            ],

            // Formation 4 : Marketing Digital
            [
                'formation_id' => 4,
                'title' => 'Guide des réseaux sociaux 2026',
                'type' => 'pdf',
                'file_name' => 'guide-reseaux-sociaux.pdf',
                'file_size' => '5.2 MB',
                'description' => 'Stratégies actualisées pour chaque réseau social.',
                'order' => 1,
            ],
            [
                'formation_id' => 4,
                'title' => 'Calendrier éditorial template',
                'type' => 'spreadsheet',
                'file_name' => 'calendrier-editorial.xlsx',
                'file_size' => '450 KB',
                'description' => 'Template pour planifier votre contenu.',
                'order' => 2,
            ],
            [
                'formation_id' => 4,
                'title' => 'Guide Facebook Ads',
                'type' => 'presentation',
                'file_name' => 'facebook-ads.pptx',
                'file_size' => '3.8 MB',
                'description' => 'Présentation complète sur la publicité Facebook.',
                'order' => 3,
            ],

            // Formation 5 : IA
            [
                'formation_id' => 5,
                'title' => 'Guide des outils IA 2026',
                'type' => 'pdf',
                'file_name' => 'guide-outils-ia.pdf',
                'file_size' => '4.5 MB',
                'description' => 'Catalogue des meilleurs outils IA par catégorie.',
                'order' => 1,
            ],
            [
                'formation_id' => 5,
                'title' => 'Prompts ChatGPT pour professionnels',
                'type' => 'document',
                'file_name' => 'prompts-chatgpt.docx',
                'file_size' => '300 KB',
                'description' => 'Collection de prompts optimisés par métier.',
                'order' => 2,
            ],

            // Formation 6 : Finance
            [
                'formation_id' => 6,
                'title' => 'Calculateur d\'épargne et d\'investissement',
                'type' => 'spreadsheet',
                'file_name' => 'calculateur-financier.xlsx',
                'file_size' => '600 KB',
                'description' => 'Outil interactif pour vos projections financières.',
                'order' => 1,
            ],
            [
                'formation_id' => 6,
                'title' => 'Guide de l\'investisseur débutant',
                'type' => 'pdf',
                'file_name' => 'guide-investisseur.pdf',
                'file_size' => '2.8 MB',
                'description' => 'Tout ce qu\'il faut savoir pour commencer à investir.',
                'order' => 2,
            ],
        ];

        foreach ($resources as $resource) {
            $resource['slug'] = Str::slug($resource['title'] . '-' . Str::random(5));
            $resource['user_id'] = 1; // Admin
            $resource['is_active'] = true;
            $resource['download_count'] = rand(10, 150);
            Resource::create($resource);
        }

        $this->command->info('✅ ' . count($resources) . ' ressources créées avec succès !');
    }
}
