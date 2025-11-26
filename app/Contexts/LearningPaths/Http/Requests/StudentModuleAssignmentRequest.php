<?php

namespace App\Contexts\LearningPaths\Http\Requests;

use Illuminate\Validation\Rule;

class StudentModuleAssignmentRequest extends StudentAssignmentRequest
{
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'module_id' => ['required', 'integer', Rule::exists('modules', 'id')],
            'path_id' => ['nullable', 'integer', Rule::exists('paths', 'id')],
        ]);
    }

    public function payload(): array
    {
        return array_merge(parent::payload(), [
            'module_id' => $this->input('module_id'),
            'path_id' => $this->input('path_id'),
        ]);
    }
}
