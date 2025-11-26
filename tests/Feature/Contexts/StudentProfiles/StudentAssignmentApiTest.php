<?php

use App\Contexts\LearningPaths\Models\Module;
use App\Contexts\LearningPaths\Models\ModuleLesson;
use App\Contexts\LearningPaths\Models\Path;
use App\Contexts\StudentProfiles\Models\Student;
use App\Contexts\UserManagement\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->teacher = User::factory()->create();
    Sanctum::actingAs($this->teacher);
    $this->student = Student::factory()->create([
        'case_manager_id' => $this->teacher->id,
    ]);
});

it('creates or updates a path assignment for a student', function () {
    $path = Path::factory()->create();

    $response = $this->postJson("/api/v1/students/{$this->student->id}/path-assignments", [
        'path_id' => $path->id,
        'is_required' => false,
        'priority' => 1,
        'status' => 'assigned',
    ]);

    $response->assertCreated()
        ->assertJsonPath('data.path_id', $path->id)
        ->assertJsonPath('data.is_required', false)
        ->assertJsonPath('data.priority', 1);
});

it('creates module and lesson assignments for a student', function () {
    $module = Module::factory()->create();
    $lesson = ModuleLesson::factory()->create([
        'module_id' => $module->id,
        'sequence_order' => 1,
    ]);

    $moduleResponse = $this->postJson("/api/v1/students/{$this->student->id}/module-assignments", [
        'module_id' => $module->id,
        'path_id' => null,
        'is_required' => true,
        'priority' => 2,
        'status' => 'in-progress',
    ]);

    $lessonResponse = $this->postJson("/api/v1/students/{$this->student->id}/lesson-assignments", [
        'lesson_id' => $lesson->id,
        'module_id' => $module->id,
        'is_required' => false,
        'priority' => 3,
    ]);

    $moduleResponse->assertCreated()
        ->assertJsonPath('data.module_id', $module->id)
        ->assertJsonPath('data.status', 'in-progress')
        ->assertJsonPath('data.is_required', true);

    $lessonResponse->assertCreated()
        ->assertJsonPath('data.lesson_id', $lesson->id)
        ->assertJsonPath('data.is_required', false)
        ->assertJsonPath('data.priority', 3);
});

it('lists assignments for a student', function () {
    $path = Path::factory()->create();
    $module = Module::factory()->create();
    $lesson = ModuleLesson::factory()->create([
        'module_id' => $module->id,
        'sequence_order' => 1,
    ]);

    $this->postJson("/api/v1/students/{$this->student->id}/path-assignments", [
        'path_id' => $path->id,
    ]);

    $this->postJson("/api/v1/students/{$this->student->id}/module-assignments", [
        'module_id' => $module->id,
    ]);

    $this->postJson("/api/v1/students/{$this->student->id}/lesson-assignments", [
        'lesson_id' => $lesson->id,
        'module_id' => $module->id,
    ]);

    $paths = $this->getJson("/api/v1/students/{$this->student->id}/path-assignments");
    $modules = $this->getJson("/api/v1/students/{$this->student->id}/module-assignments");
    $lessons = $this->getJson("/api/v1/students/{$this->student->id}/lesson-assignments");

    $paths->assertOk()->assertJsonCount(1, 'data');
    $modules->assertOk()->assertJsonCount(1, 'data');
    $lessons->assertOk()->assertJsonCount(1, 'data');
});
