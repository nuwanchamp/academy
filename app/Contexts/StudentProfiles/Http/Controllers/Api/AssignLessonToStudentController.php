<?php

namespace App\Contexts\StudentProfiles\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Requests\StudentLessonAssignmentRequest;
use App\Contexts\LearningPaths\Http\Resources\StudentLessonAssignmentResource;
use App\Contexts\LearningPaths\Models\StudentLessonAssignment;
use App\Contexts\StudentProfiles\Models\Student;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class AssignLessonToStudentController extends Controller
{
    public function __invoke(StudentLessonAssignmentRequest $request, Student $student): JsonResponse
    {
        $assignment = StudentLessonAssignment::updateOrCreate(
            [
                'student_id' => $student->id,
                'lesson_id' => $request->payload()['lesson_id'],
            ],
            $request->payload()
        );

        return (new StudentLessonAssignmentResource($assignment->load(['lesson', 'module'])))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
