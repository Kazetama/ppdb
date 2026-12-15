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
        Schema::create('ppdb_facilities', function (Blueprint $table) {
            $table->id();
            $table->string('category', 50)->index();
            $table->string('title', 150);
            $table->text('caption');
            $table->string('image_path');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('ppdb_fee_plans', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('badge', 120)->default('Jalur Pendaftaran');
            $table->text('subtitle')->nullable();
            $table->string('monthly_fee', 100);
            $table->string('registration_fee', 100)->default('Gratis (Rp 0)');
            $table->json('components');
            $table->string('cta_label', 80)->default('Daftar Sekarang');
            $table->boolean('is_featured')->default(false);
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ppdb_fee_plans');
        Schema::dropIfExists('ppdb_facilities');
    }
};
