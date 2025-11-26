<?php

namespace App\Contexts\LearningPaths\Models;

use App\Contexts\StudentProfiles\Models\Student;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentLessonAssignment extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'module_id',
        'lesson_id',
        'is_required',
        'priority',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'is_required' => 'boolean',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function module(): BelongsTo
    {
        return $this->belongsTo(Module::class);
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(ModuleLesson::class, 'lesson_id');
    }
}
