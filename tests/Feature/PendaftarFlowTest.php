<?php

use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFormField;
use App\Models\PpdbRegistration;
use App\Models\PpdbTrack;
use App\Models\User;
use App\Support\SensitiveData;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('non-pendaftar cannot access pendaftar wizard or card', function () {
    $admin = User::factory()->create();
    $admin->assignRole('super-admin');

    $this->actingAs($admin)->get(route('pendaftar.wizard.show'))->assertForbidden();
    $this->actingAs($admin)->get(route('pendaftar.card'))->assertForbidden();
});

test('pendaftar can auto-save sensitive fields encrypted, upload document, and submit registration', function () {
    Storage::fake('public');

    $pendaftar = User::factory()->create();
    $pendaftar->assignRole('pendaftar');

    $track = PpdbTrack::query()->create([
        'name' => 'Jalur Zonasi',
        'code' => 'ZONASI',
        'quota' => 50,
    ]);

    PpdbFormField::query()->create([
        'step' => 1,
        'section' => 'biodata',
        'label' => 'NIK',
        'name' => 'nik_ktp',
        'type' => 'number',
        'validation' => ['numeric' => true, 'exact_digits' => 16],
        'is_sensitive' => true,
        'is_active' => true,
    ]);

    $docReq = PpdbDocumentRequirement::query()->create([
        'name' => 'Kartu Keluarga',
        'code' => 'KK',
        'max_size_kb' => 2048,
        'allowed_mimes' => 'pdf,jpg',
    ]);

    $this->actingAs($pendaftar)->get(route('pendaftar.wizard.show'))->assertOk();

    // Cannot jump to step 2 if required step 1 field is empty
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => [],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Non-numeric value is rejected
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => 'abc123'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Wrong digit length (not 16 digits) is rejected
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '12345'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Rejects non-numeric input for numeric field
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '320101234567890A'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Rejects wrong digit length (must be exact 16 digits)
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '3201012345'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Reject non-numeric input
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '320101ABC5678901'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    // Reject wrong digit count (15 digits or 17 digits instead of 16)
    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '320101234567890'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'answers' => ['nik_ktp' => '32010123456789012'],
    ])->assertSessionHasErrors('answers.nik_ktp');

    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.save'), [
        'current_step' => 2,
        'ppdb_track_id' => $track->id,
        'answers' => [
            'nik_ktp' => '3201012345678901',
        ],
    ])->assertRedirect();

    $registration = PpdbRegistration::query()->where('user_id', $pendaftar->id)->firstOrFail();
    expect($registration->answers['nik_ktp'])->not->toBe('3201012345678901');
    expect(SensitiveData::decrypt($registration->answers['nik_ktp']))->toBe('3201012345678901');
    expect($registration->sensitive_hashes['nik_ktp'])->toBe(SensitiveData::blindIndex('3201012345678901'));

    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.upload'), [
        'ppdb_document_requirement_id' => $docReq->id,
        'file' => UploadedFile::fake()->create('kk.pdf', 200, 'application/pdf'),
    ])->assertRedirect();

    expect($registration->documents()->count())->toBe(1);

    $document = $registration->documents()->firstOrFail();
    $this->actingAs($pendaftar)
        ->get(route('pendaftar.wizard.document', $document))
        ->assertOk();

    $otherUser = User::factory()->create();
    $otherUser->assignRole('pendaftar');
    $this->actingAs($otherUser)
        ->get(route('pendaftar.wizard.document', $document))
        ->assertForbidden();

    $this->actingAs($pendaftar)->post(route('pendaftar.wizard.submit'))
        ->assertRedirect(route('pendaftar.card'));

    $registration->refresh();
    expect($registration->status)->toBe('submitted');
    expect($registration->registration_number)->toStartWith('PPDB-');
});
