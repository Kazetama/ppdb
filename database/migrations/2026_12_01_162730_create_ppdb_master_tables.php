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
        Schema::create('ppdb_waves', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('academic_year', 20);
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_active')->default(false);
            $table->timestamps();
        });

        Schema::create('ppdb_tracks', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 30)->unique();
            $table->unsignedInteger('quota')->default(0);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('ppdb_majors', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 30)->unique();
            $table->unsignedInteger('quota')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('ppdb_document_requirements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ppdb_track_id')->nullable()->constrained('ppdb_tracks')->nullOnDelete();
            $table->string('name');
            $table->string('code', 50)->unique();
            $table->text('description')->nullable();
            $table->boolean('is_required')->default(true);
            $table->unsignedInteger('max_size_kb')->default(2048);
            $table->string('allowed_mimes')->default('pdf,jpg,jpeg,png');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('ppdb_form_fields', function (Blueprint $table) {
            $table->id();
            $table->unsignedTinyInteger('step')->default(1);
            $table->string('section', 60)->default('biodata');
            $table->string('label');
            $table->string('name', 60)->unique();
            $table->string('type', 30)->default('text');
            $table->json('options')->nullable();
            $table->string('placeholder')->nullable();
            $table->boolean('is_required')->default(true);
            $table->boolean('is_sensitive')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('cms_settings', function (Blueprint $table) {
            $table->id();
            $table->string('group', 40)->default('general')->index();
            $table->string('key', 80)->unique();
            $table->longText('value')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cms_settings');
        Schema::dropIfExists('ppdb_form_fields');
        Schema::dropIfExists('ppdb_document_requirements');
        Schema::dropIfExists('ppdb_majors');
        Schema::dropIfExists('ppdb_tracks');
        Schema::dropIfExists('ppdb_waves');
    }
};
