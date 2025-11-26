<?php

use App\Contexts\StudentProfiles\Http\Controllers\Api\CreateStudentController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\AssignLessonToStudentController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\AssignModuleToStudentController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\AssignPathToStudentController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\ListStudentLessonAssignmentsController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\ListStudentModuleAssignmentsController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\ListStudentPathAssignmentsController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\ListStudentsController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\ShowStudentController;
use App\Contexts\StudentProfiles\Http\Controllers\Api\UpdateStudentController;
use Illuminate\Support\Facades\Route;

Route::middleware(['api', 'auth:sanctum'])
    ->prefix('api/v1')
    ->group(function (): void {
        Route::get('students', ListStudentsController::class)
            ->name('students.index');

        Route::get('students/{student}', ShowStudentController::class)
            ->name('students.show');

        Route::patch('students/{student}', UpdateStudentController::class)
            ->name('students.update');

        Route::post('students', CreateStudentController::class)
            ->name('students.store');

        Route::post('students/{student}/path-assignments', AssignPathToStudentController::class)
            ->name('students.paths.assign');
        Route::get('students/{student}/path-assignments', ListStudentPathAssignmentsController::class)
            ->name('students.paths.index');

        Route::post('students/{student}/module-assignments', AssignModuleToStudentController::class)
            ->name('students.modules.assign');
        Route::get('students/{student}/module-assignments', ListStudentModuleAssignmentsController::class)
            ->name('students.modules.index');

        Route::post('students/{student}/lesson-assignments', AssignLessonToStudentController::class)
            ->name('students.lessons.assign');
        Route::get('students/{student}/lesson-assignments', ListStudentLessonAssignmentsController::class)
            ->name('students.lessons.index');
    });
