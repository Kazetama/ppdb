<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('ppdb_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('ppdb_wave_id')->nullable()->constrained('ppdb_waves')->nullOnDelete();
            $table->foreignId('ppdb_track_id')->nullable()->constrained('ppdb_tracks')->nullOnDelete();
            $table->foreignId('ppdb_major_id')->nullable()->constrained('ppdb_majors')->nullOnDelete();
            $table->string('registration_number', 40)->nullable()->unique();
            $table->string('status', 30)->default('draft')->index();
            $table->unsignedTinyInteger('current_step')->default(1);
            $table->json('answers')->nullable();
            $table->json('sensitive_hashes')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
        });

        Schema::create('ppdb_registration_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ppdb_registration_id')->constrained('ppdb_registrations')->cascadeOnDelete();
            $table->foreignId('ppdb_document_requirement_id')->constrained('ppdb_document_requirements')->cascadeOnDelete();
            $table->string('file_path');
            $table->string('original_name');
            $table->string('status', 30)->default('pending');
            $table->text('revision_note')->nullable();
            $table->timestamps();

            $table->unique(['ppdb_registration_id', 'ppdb_document_requirement_id'], 'ppdb_reg_doc_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ppdb_registration_documents');
        Schema::dropIfExists('ppdb_registrations');
    }
};
