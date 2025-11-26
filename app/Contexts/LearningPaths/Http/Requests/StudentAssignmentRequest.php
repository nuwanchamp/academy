<?php

namespace App\Contexts\LearningPaths\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StudentAssignmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'is_required' => ['sometimes', 'boolean'],
            'priority' => ['nullable', 'integer', 'min:1'],
            'status' => ['sometimes', 'string', 'in:assigned,in-progress,completed'],
        ];
    }

    public function payload(): array
    {
        return [
            'is_required' => $this->boolean('is_required', true),
            'priority' => $this->input('priority'),
            'status' => $this->input('status', 'assigned'),
        ];
    }
}
