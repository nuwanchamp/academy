<?php

use App\Contexts\LearningPaths\Models\Module;
use App\Contexts\UserManagement\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

it('requires authentication to view a lesson', function () {
    $module = Module::factory()->create();
    $lesson = $module->lessons()->create([
        'sequence_order' => 1,
        'title' => 'Lesson one',
    ]);

    $this->getJson("/api/v1/lessons/{$lesson->id}")
        ->assertUnauthorized();
});

it('shows lesson details with module context and assets', function () {
    $teacher = User::factory()->create();
    Sanctum::actingAs($teacher);

    $module = Module::factory()->create([
        'code' => 'MOD-LESSON-100',
        'estimated_duration' => '45 minutes',
    ]);

    $firstLesson = $module->lessons()->create([
        'sequence_order' => 1,
        'title' => 'Lesson intro',
    ]);

    $lesson = $module->lessons()->create([
        'sequence_order' => 2,
        'title' => 'Lesson deep dive',
        'summary' => 'Explore with real data.',
        'objectives' => ['Objective 1'],
        'outcomes' => ['Outcome 1'],
        'body' => '<p>Lesson body</p>',
        'instructions' => '<p>Lesson instructions</p>',
    ]);

    $lesson->materials()->create([
        'name' => 'Handout',
        'file_type' => 'pdf',
        'external_url' => 'https://example.com/handout.pdf',
    ]);

    $lesson->mediaUploads()->create([
        'file_name' => 'demo.pdf',
        'mime_type' => 'application/pdf',
        'file_size_bytes' => 2048,
        'storage_path' => 'uploads/demo.pdf',
    ]);

    $response = $this->getJson("/api/v1/lessons/{$lesson->id}");

    $response
        ->assertOk()
        ->assertJsonPath('data.id', $lesson->id)
        ->assertJsonPath('data.title', 'Lesson deep dive')
        ->assertJsonPath('data.module.id', $module->id)
        ->assertJsonPath('data.module.code', 'MOD-LESSON-100')
        ->assertJsonPath('data.module.lessons.0.id', $firstLesson->id)
        ->assertJsonPath('data.materials.0.name', 'Handout')
        ->assertJsonPath('data.media_uploads.0.file_name', 'demo.pdf');
});
