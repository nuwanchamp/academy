<?php

namespace App\Contexts\LearningPaths\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class StudentLessonAssignmentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'student_id' => $this->student_id,
            'module_id' => $this->module_id,
            'lesson_id' => $this->lesson_id,
            'is_required' => (bool) $this->is_required,
            'priority' => $this->priority,
            'status' => $this->status,
            'lesson' => $this->whenLoaded('lesson', function () {
                return [
                    'id' => $this->lesson->id,
                    'title' => $this->lesson->title,
                    'sequence_order' => $this->lesson->sequence_order,
                ];
            }),
            'module' => $this->whenLoaded('module', function () {
                return [
                    'id' => $this->module->id,
                    'code' => $this->module->code,
                    'title' => $this->module->title,
                ];
            }),
        ];
    }
}
