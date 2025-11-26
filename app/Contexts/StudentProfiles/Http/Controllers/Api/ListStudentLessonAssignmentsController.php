<?php

namespace App\Contexts\StudentProfiles\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Resources\StudentLessonAssignmentResource;
use App\Contexts\StudentProfiles\Models\Student;
use App\Http\Controllers\Controller;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ListStudentLessonAssignmentsController extends Controller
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

        $assignments = $student->lessonAssignments()->with(['lesson', 'module'])->orderBy('priority')->get();

        return StudentLessonAssignmentResource::collection($assignments);
    }
}
