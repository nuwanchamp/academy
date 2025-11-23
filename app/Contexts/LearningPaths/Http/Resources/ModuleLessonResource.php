<?php

namespace App\Contexts\LearningPaths\Http\Resources;

use App\Contexts\LearningPaths\Models\ModuleLesson;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ModuleLesson */
class ModuleLessonResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        return [
            'id' => $this->id,
            'module_id' => $this->module_id,
            'sequence_order' => $this->sequence_order,
            'title' => $this->title,
            'summary' => $this->summary,
            'objectives' => $this->objectives ?? [],
            'body' => $this->body,
            'instructions' => $this->instructions,
            'outcomes' => $this->outcomes ?? [],
            'updated_at' => $this->updated_at,
            'materials' => $this->whenLoaded('materials', function () {
                return $this->materials->map(function ($material) {
                    return [
                        'id' => $material->id,
                        'name' => $material->name,
                        'file_type' => $material->file_type,
                        'file_size_bytes' => $material->file_size_bytes,
                        'storage_path' => $material->storage_path,
                        'external_url' => $material->external_url,
                        'meta' => $material->meta ?? [],
                    ];
                });
            }),
            'media_uploads' => $this->whenLoaded('mediaUploads', function () {
                return $this->mediaUploads->map(function ($upload) {
                    return [
                        'id' => $upload->id,
                        'file_name' => $upload->file_name,
                        'storage_path' => $upload->storage_path,
                        'mime_type' => $upload->mime_type,
                        'file_size_bytes' => $upload->file_size_bytes,
                        'meta' => $upload->meta ?? [],
                    ];
                });
            }),
            'module' => $this->whenLoaded('module', function () {
                return [
                    'id' => $this->module->id,
                    'code' => $this->module->code,
                    'title' => $this->module->title,
                    'status' => $this->module->status,
                    'estimated_duration' => $this->module->estimated_duration,
                    'updated_at' => $this->module->updated_at,
                    'lessons' => $this->module->lessons
                        ? $this->module
                            ->lessons
                            ->sortBy('sequence_order')
                            ->values()
                            ->map(fn ($lesson) => [
                                'id' => $lesson->id,
                                'title' => $lesson->title,
                                'sequence_order' => $lesson->sequence_order,
                            ])
                        : [],
                ];
            }),
        ];
    }
}
