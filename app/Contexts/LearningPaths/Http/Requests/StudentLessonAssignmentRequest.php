<?php

namespace App\Contexts\LearningPaths\Http\Requests;

use Illuminate\Validation\Rule;

class StudentLessonAssignmentRequest extends StudentAssignmentRequest
{
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'lesson_id' => ['required', 'integer', Rule::exists('module_lessons', 'id')],
            'module_id' => ['nullable', 'integer', Rule::exists('modules', 'id')],
        ]);
    }

    public function payload(): array
    {
        return array_merge(parent::payload(), [
            'lesson_id' => $this->input('lesson_id'),
            'module_id' => $this->input('module_id'),
        ]);
    }
}
