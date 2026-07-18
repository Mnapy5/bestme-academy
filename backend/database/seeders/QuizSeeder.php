<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Quiz;
use App\Models\QuizQuestion;
use App\Models\QuizOption;

class QuizSeeder extends Seeder
{
    public function run(): void
    {
        // Quiz 1 : Leadership
        $quiz1 = Quiz::create([
            'formation_id' => 1,
            'title' => 'Quiz Final - Leadership Transformationnel',
            'description' => 'Testez vos connaissances sur le leadership',
            'passing_score' => 70,
            'time_limit' => 30,
            'order' => 1,
            'is_active' => true,
        ]);

        $q1 = QuizQuestion::create(['quiz_id' => $quiz1->id, 'question' => 'Quelle est la caractéristique principale d\'un leader transformationnel ?', 'type' => 'multiple_choice', 'points' => 1, 'order' => 1]);
        QuizOption::insert([
            ['question_id' => $q1->id, 'option_text' => 'Contrôler chaque aspect du travail', 'is_correct' => false, 'order' => 1],
            ['question_id' => $q1->id, 'option_text' => 'Inspirer et motiver son équipe vers une vision commune', 'is_correct' => true, 'order' => 2],
            ['question_id' => $q1->id, 'option_text' => 'Déléguer toutes les responsabilités', 'is_correct' => false, 'order' => 3],
            ['question_id' => $q1->id, 'option_text' => 'Travailler seul pour montrer l\'exemple', 'is_correct' => false, 'order' => 4],
        ]);

        $q2 = QuizQuestion::create(['quiz_id' => $quiz1->id, 'question' => 'L\'intelligence émotionnelle est importante pour un leader car...', 'type' => 'multiple_choice', 'points' => 1, 'order' => 2]);
        QuizOption::insert([
            ['question_id' => $q2->id, 'option_text' => 'Elle permet d\'ignorer les émotions des autres', 'is_correct' => false, 'order' => 1],
            ['question_id' => $q2->id, 'option_text' => 'Elle aide à comprendre et gérer les émotions de l\'équipe', 'is_correct' => true, 'order' => 2],
            ['question_id' => $q2->id, 'option_text' => 'Elle n\'a pas d\'importance en leadership', 'is_correct' => false, 'order' => 3],
        ]);

        $q3 = QuizQuestion::create(['quiz_id' => $quiz1->id, 'question' => 'Un bon leader doit savoir déléguer.', 'type' => 'true_false', 'points' => 1, 'order' => 3]);
        QuizOption::insert([
            ['question_id' => $q3->id, 'option_text' => 'Vrai', 'is_correct' => true, 'order' => 1],
            ['question_id' => $q3->id, 'option_text' => 'Faux', 'is_correct' => false, 'order' => 2],
        ]);

        $q4 = QuizQuestion::create(['quiz_id' => $quiz1->id, 'question' => 'Qu\'est-ce que le feedback constructif ?', 'type' => 'short_answer', 'points' => 2, 'order' => 4]);

        $q5 = QuizQuestion::create(['quiz_id' => $quiz1->id, 'question' => 'Quelle est la différence entre un manager et un leader ?', 'type' => 'multiple_choice', 'points' => 2, 'order' => 5]);
        QuizOption::insert([
            ['question_id' => $q5->id, 'option_text' => 'Il n\'y a pas de différence', 'is_correct' => false, 'order' => 1],
            ['question_id' => $q5->id, 'option_text' => 'Le manager gère les processus, le leader inspire les personnes', 'is_correct' => true, 'order' => 2],
            ['question_id' => $q5->id, 'option_text' => 'Le leader a toujours un titre officiel', 'is_correct' => false, 'order' => 3],
        ]);

        echo "✅ Quiz créés avec succès !\n";
    }
}
