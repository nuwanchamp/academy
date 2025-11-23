<?php

namespace App\Contexts\LearningPaths\Http\Controllers\Api;

use App\Contexts\LearningPaths\Http\Resources\ModuleLessonResource;
use App\Contexts\LearningPaths\Models\ModuleLesson;
use App\Http\Controllers\Controller;
use Symfony\Component\HttpFoundation\Response;

class ShowLessonController extends Controller
{
    public function __invoke(ModuleLesson $lesson): ModuleLessonResource
    {
        if (auth('sanctum')->user() === null) {
            abort(Response::HTTP_UNAUTHORIZED);
        }

        $lesson->load([
            'materials',
            'mediaUploads',
            'module.lessons',
        ]);

        return new ModuleLessonResource($lesson);
    }
}
