<?php

use App\Contexts\LearningPaths\Models\Module;
use App\Contexts\LearningPaths\Models\ModuleLesson;
use App\Contexts\LearningPaths\Models\Path;
use App\Contexts\LearningPaths\Models\StudentLessonAssignment;
use App\Contexts\LearningPaths\Models\StudentModuleAssignment;
use App\Contexts\LearningPaths\Models\StudentPathAssignment;
use App\Contexts\StudentProfiles\Models\Student;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('links assignments to students and learning items with required flags', function () {
    $student = Student::factory()->create();
    $path = Path::factory()->create();
    $module = Module::factory()->create();
    $lesson = ModuleLesson::factory()->create([
        'module_id' => $module->id,
        'sequence_order' => 1,
    ]);

    $pathAssignment = StudentPathAssignment::create([
        'student_id' => $student->id,
        'path_id' => $path->id,
        'is_required' => false,
        'priority' => 1,
        'status' => 'assigned',
    ]);

    $moduleAssignment = StudentModuleAssignment::create([
        'student_id' => $student->id,
        'module_id' => $module->id,
        'path_id' => $path->id,
        'is_required' => true,
        'priority' => 2,
        'status' => 'in-progress',
    ]);

    $lessonAssignment = StudentLessonAssignment::create([
        'student_id' => $student->id,
        'module_id' => $module->id,
        'lesson_id' => $lesson->id,
        'is_required' => false,
        'priority' => 3,
        'status' => 'in-progress',
    ]);

    expect($pathAssignment->student->id)->toBe($student->id);
    expect($pathAssignment->path->id)->toBe($path->id);
    expect($moduleAssignment->path?->id)->toBe($path->id);
    expect($moduleAssignment->module->id)->toBe($module->id);
    expect($lessonAssignment->lesson->id)->toBe($lesson->id);
    expect($lessonAssignment->module?->id)->toBe($module->id);
    expect($lessonAssignment->is_required)->toBeFalse();
});

it('defaults assignments to required when not specified', function () {
    $student = Student::factory()->create();
    $module = Module::factory()->create();
    $lesson = ModuleLesson::factory()->create([
        'module_id' => $module->id,
        'sequence_order' => 1,
    ]);

    $moduleAssignment = StudentModuleAssignment::create([
        'student_id' => $student->id,
        'module_id' => $module->id,
    ]);

    $lessonAssignment = StudentLessonAssignment::create([
        'student_id' => $student->id,
        'lesson_id' => $lesson->id,
    ]);

    $moduleAssignment->refresh();
    $lessonAssignment->refresh();

    expect($moduleAssignment->is_required)->toBeTrue();
    expect($lessonAssignment->is_required)->toBeTrue();
});
