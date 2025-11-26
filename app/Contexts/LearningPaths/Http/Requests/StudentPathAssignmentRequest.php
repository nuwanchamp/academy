<?php

namespace App\Contexts\LearningPaths\Http\Requests;

use Illuminate\Validation\Rule;

class StudentPathAssignmentRequest extends StudentAssignmentRequest
{
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'path_id' => ['required', 'integer', Rule::exists('paths', 'id')],
        ]);
    }

    public function payload(): array
    {
        return array_merge(parent::payload(), [
            'path_id' => $this->input('path_id'),
        ]);
    }
}
