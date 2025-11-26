<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_path_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('path_id')->constrained('paths')->cascadeOnDelete();
            $table->boolean('is_required')->default(true);
            $table->unsignedInteger('priority')->nullable();
            $table->string('status')->default('assigned');
            $table->timestamps();

            $table->unique(['student_id', 'path_id'], 'student_path_unique');
        });

        Schema::create('student_module_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('module_id')->constrained('modules')->cascadeOnDelete();
            $table->foreignId('path_id')->nullable()->constrained('paths')->cascadeOnDelete();
            $table->boolean('is_required')->default(true);
            $table->unsignedInteger('priority')->nullable();
            $table->string('status')->default('assigned');
            $table->timestamps();

            $table->unique(['student_id', 'module_id'], 'student_module_unique');
        });

        Schema::create('student_lesson_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('module_id')->nullable()->constrained('modules')->cascadeOnDelete();
            $table->foreignId('lesson_id')->constrained('module_lessons')->cascadeOnDelete();
            $table->boolean('is_required')->default(true);
            $table->unsignedInteger('priority')->nullable();
            $table->string('status')->default('assigned');
            $table->timestamps();

            $table->unique(['student_id', 'lesson_id'], 'student_lesson_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_lesson_assignments');
        Schema::dropIfExists('student_module_assignments');
        Schema::dropIfExists('student_path_assignments');
    }
};
