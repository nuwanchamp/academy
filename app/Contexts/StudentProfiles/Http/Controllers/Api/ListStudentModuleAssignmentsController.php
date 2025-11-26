<?php

namespace App\Contexts\StudentProfiles\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Resources\StudentModuleAssignmentResource;
use App\Contexts\StudentProfiles\Models\Student;
use App\Http\Controllers\Controller;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ListStudentModuleAssignmentsController extends Controller
{
    public function __invoke(Request $request, Student $student): AnonymousResourceCollection
    {
        $user = $request->user();

        if ($user === null) {
            abort(Response::HTTP_UNAUTHORIZED);
        }

        $teacherId = $user->getKey();
        $isAuthorized = $student->case_manager_id === $teacherId || $student->teacher_id === $teacherId;

        if (!$isAuthorized) {
            abort(Response::HTTP_FORBIDDEN);
        }

        $assignments = $student->moduleAssignments()->with(['module', 'path'])->orderBy('priority')->get();

        return StudentModuleAssignmentResource::collection($assignments);
    }
}
