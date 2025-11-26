<?php

namespace App\Contexts\LearningPaths\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class StudentModuleAssignmentResource extends JsonResource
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
            'path_id' => $this->path_id,
            'is_required' => (bool) $this->is_required,
            'priority' => $this->priority,
            'status' => $this->status,
            'module' => $this->whenLoaded('module', function () {
                return [
                    'id' => $this->module->id,
                    'code' => $this->module->code,
                    'title' => $this->module->title,
                ];
            }),
            'path' => $this->whenLoaded('path', function () {
                return [
                    'id' => $this->path->id,
                    'code' => $this->path->code,
                    'title' => $this->path->title,
                ];
            }),
        ];
    }
}
