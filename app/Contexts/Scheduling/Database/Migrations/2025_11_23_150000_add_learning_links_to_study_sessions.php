<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('study_sessions', function (Blueprint $table): void {
            $table->foreignId('path_id')->nullable()->after('teacher_id')->constrained('paths')->nullOnDelete();
            $table->foreignId('module_id')->nullable()->after('path_id')->constrained('modules')->nullOnDelete();
            $table->foreignId('lesson_id')->nullable()->after('module_id')->constrained('module_lessons')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('study_sessions', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('lesson_id');
            $table->dropConstrainedForeignId('module_id');
            $table->dropConstrainedForeignId('path_id');
        });
    }
};
