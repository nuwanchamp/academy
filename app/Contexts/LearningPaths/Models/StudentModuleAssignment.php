<?php

namespace App\Contexts\LearningPaths\Models;

use App\Contexts\StudentProfiles\Models\Student;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentModuleAssignment extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'module_id',
        'path_id',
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

    public function path(): BelongsTo
    {
        return $this->belongsTo(Path::class);
    }
}
