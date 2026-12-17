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
        Schema::table('ppdb_registrations', function (Blueprint $table) {
            $table->foreignId('verified_by')->nullable()->after('submitted_at')->constrained('users')->nullOnDelete();
            $table->timestamp('verified_at')->nullable()->after('verified_by');
            $table->timestamp('test_attended_at')->nullable()->after('verified_at');
            $table->decimal('interview_score', 5, 2)->nullable()->after('test_attended_at');
            $table->text('interview_notes')->nullable()->after('interview_score');
            $table->timestamp('reregistered_at')->nullable()->after('interview_notes');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ppdb_registrations', function (Blueprint $table) {
            $table->dropConstrainedForeignId('verified_by');
            $table->dropColumn([
                'verified_at',
                'test_attended_at',
                'interview_score',
                'interview_notes',
                'reregistered_at',
            ]);
        });
    }
};
