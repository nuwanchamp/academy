<?php

namespace App\Contexts\StudentProfiles\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Requests\StudentPathAssignmentRequest;
use App\Contexts\LearningPaths\Http\Resources\StudentPathAssignmentResource;
use App\Contexts\LearningPaths\Models\StudentPathAssignment;
use App\Contexts\StudentProfiles\Models\Student;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

class AssignPathToStudentController extends Controller
{
    public function __invoke(StudentPathAssignmentRequest $request, Student $student): JsonResponse
    {
        $assignment = StudentPathAssignment::updateOrCreate(
            [
                'student_id' => $student->id,
                'path_id' => $request->payload()['path_id'],
            ],
            $request->payload()
        );

        return (new StudentPathAssignmentResource($assignment->load('path')))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }
}
