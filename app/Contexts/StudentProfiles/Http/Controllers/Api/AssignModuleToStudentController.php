<?php

namespace App\Contexts\StudentProfiles\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Requests\StudentModuleAssignmentRequest;
use App\Contexts\LearningPaths\Http\Resources\StudentModuleAssignmentResource;
use App\Contexts\LearningPaths\Models\StudentModuleAssignment;
use App\Contexts\StudentProfiles\Models\Student;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class AssignModuleToStudentController extends Controller
{
    public function __invoke(StudentModuleAssignmentRequest $request, Student $student): JsonResponse
    {
        $assignment = StudentModuleAssignment::updateOrCreate(
            [
                'student_id' => $student->id,
                'module_id' => $request->payload()['module_id'],
            ],
            $request->payload()
        );

        return (new StudentModuleAssignmentResource($assignment->load(['module', 'path'])))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
