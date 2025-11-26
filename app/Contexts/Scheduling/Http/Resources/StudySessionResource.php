<?php

namespace App\Contexts\Scheduling\Http\Resources;

use App\Contexts\Scheduling\Enums\EnrollmentStatus;
use App\Contexts\Scheduling\Enums\StudySessionStatus;
use App\Contexts\Scheduling\Models\StudySession;
use App\Contexts\Scheduling\Http\Resources\StudySessionOccurrenceResource;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin StudySession */
class StudySessionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray($request): array
    {
        $enrolledCount = $this->enrolled_count
            ?? $this->enrollments?->where('status', EnrollmentStatus::ENROLLED)->count()
            ?? 0;

        $waitlistCount = $this->waitlist_count
            ?? $this->enrollments?->where('status', EnrollmentStatus::WAITLISTED)->count()
            ?? 0;

        return [
            'id' => $this->id,
            'teacher_id' => $this->teacher_id,
            'path_id' => $this->path_id,
            'module_id' => $this->module_id,
            'lesson_id' => $this->lesson_id,
            'title' => $this->title,
            'description' => $this->description,
            'starts_at' => $this->starts_at?->toDateTimeString(),
            'ends_at' => $this->ends_at?->toDateTimeString(),
            'location' => $this->location,
            'meeting_url' => $this->meeting_url,
            'capacity' => $this->capacity,
            'timezone' => $this->timezone,
            'status' => $this->status instanceof StudySessionStatus ? $this->status->value : $this->status,
            'enrolled_count' => $enrolledCount,
            'waitlist_count' => $waitlistCount,
            'enrollments' => $this->whenLoaded('enrollments', function () {
                return $this->enrollments->map(function ($enrollment) {
                    return [
                        'id' => $enrollment->id,
                        'student_id' => $enrollment->student_id,
                        'status' => $enrollment->status,
                        'waitlist_position' => $enrollment->waitlist_position,
                        'student' => $enrollment->student ? [
                            'id' => $enrollment->student->id,
                            'first_name' => $enrollment->student->first_name,
                            'last_name' => $enrollment->student->last_name,
                            'preferred_name' => $enrollment->student->preferred_name,
                        ] : null,
                    ];
                });
            }),
            'path' => $this->whenLoaded('path', function () {
                return [
                    'id' => $this->path->id,
                    'code' => $this->path->code,
                    'title' => $this->path->title,
                ];
            }),
            'module' => $this->whenLoaded('module', function () {
                return [
                    'id' => $this->module->id,
                    'code' => $this->module->code,
                    'title' => $this->module->title,
                ];
            }),
            'lesson' => $this->whenLoaded('lesson', function () {
                return [
                    'id' => $this->lesson->id,
                    'title' => $this->lesson->title,
                    'sequence_order' => $this->lesson->sequence_order,
                ];
            }),
            'occurrences' => $this->whenLoaded('occurrences', fn () => StudySessionOccurrenceResource::collection($this->occurrences)),
        ];
    }
}
