<?php

use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbRegistration;
use App\Models\PpdbRegistrationDocument;
use App\Models\PpdbTrack;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('non-panitia cannot access panitia review or qr scanner routes', function () {
    $pendaftar = User::factory()->create();
    $pendaftar->assignRole('pendaftar');

    $this->actingAs($pendaftar)->get(route('panitia.dashboard'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('panitia.scanner.index'))->assertForbidden();
});

test('panitia can review documents, request revision, finalize verification, and perform qr check-in', function () {
    Storage::fake('public');

    $panitia = User::factory()->create();
    $panitia->assignRole('panitia');

    $applicant = User::factory()->create();
    $applicant->assignRole('pendaftar');

    $track = PpdbTrack::query()->create([
        'name' => 'Jalur Prestasi',
        'code' => 'PRESTASI',
        'quota' => 50,
    ]);

    $docReq = PpdbDocumentRequirement::query()->create([
        'name' => 'Kartu Keluarga',
        'code' => 'KK',
        'max_size_kb' => 2048,
        'allowed_mimes' => 'pdf,jpg',
    ]);

    $registration = PpdbRegistration::query()->create([
        'user_id' => $applicant->id,
        'ppdb_track_id' => $track->id,
        'registration_number' => 'PPDB-2026-0099',
        'status' => 'submitted',
        'current_step' => 5,
        'answers' => ['nama_lengkap' => $applicant->name],
        'submitted_at' => now(),
    ]);

    Storage::disk('public')->put('ppdb-documents/test-kk.pdf', '%PDF-1.4 sample');

    $doc = PpdbRegistrationDocument::query()->create([
        'ppdb_registration_id' => $registration->id,
        'ppdb_document_requirement_id' => $docReq->id,
        'file_path' => 'ppdb-documents/test-kk.pdf',
        'original_name' => 'kk.pdf',
        'status' => 'pending',
    ]);

    // Panitia can view dashboard, split-screen reviewer, and preview document
    $this->actingAs($panitia)->get(route('panitia.dashboard'))->assertOk();
    $this->actingAs($panitia)->get(route('panitia.review.show', $registration))->assertOk();
    $this->actingAs($panitia)->get(route('panitia.documents.preview', $doc))->assertOk();

    // Request revision on document -> sets registration status to revision_required
    $this->actingAs($panitia)->patch(route('panitia.documents.review', $doc), [
        'status' => 'revision_required',
        'revision_note' => 'Foto buram',
    ])->assertRedirect();

    expect($doc->fresh()->status)->toBe('revision_required');
    expect($doc->fresh()->revision_note)->toBe('Foto buram');
    expect($registration->fresh()->status)->toBe('revision_required');

    // Mark document valid & finalize verification with score
    $this->actingAs($panitia)->patch(route('panitia.documents.review', $doc), [
        'status' => 'valid',
    ])->assertRedirect();

    $this->actingAs($panitia)->patch(route('panitia.review.finalize', $registration), [
        'status' => 'verified',
        'interview_score' => 91.5,
        'interview_notes' => 'Sangat baik',
    ])->assertRedirect();

    $registration->refresh();
    expect($registration->status)->toBe('verified');
    expect($registration->verified_by)->toBe($panitia->id);
    expect($registration->interview_score)->toBe(91.5);

    // QR Scanner lookup & check-in for test attendance and re-registration
    $this->actingAs($panitia)->get(route('panitia.scanner.index', ['code' => 'PPDB-2026-0099']))->assertOk();

    $this->actingAs($panitia)->post(route('panitia.scanner.check-in', $registration), [
        'action' => 'test_attendance',
    ])->assertRedirect();

    $this->actingAs($panitia)->post(route('panitia.scanner.check-in', $registration), [
        'action' => 'reregistration',
    ])->assertRedirect();

    $registration->refresh();
    expect($registration->test_attended_at)->not->toBeNull();
    expect($registration->reregistered_at)->not->toBeNull();
});
