<?php

use App\Models\PpdbFacility;
use App\Models\PpdbFeePlan;
use App\Models\PpdbFormField;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use App\Models\User;
use App\Support\SensitiveData;
use Database\Seeders\RoleSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('non super-admin cannot access admin master, form builder, or cms', function () {
    $pendaftar = User::factory()->create();
    $pendaftar->assignRole('pendaftar');

    $this->actingAs($pendaftar)->get(route('admin.master.index'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('admin.form-builder.index'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('admin.facilities.index'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('admin.fee-plans.index'))->assertForbidden();
});

test('super-admin can manage waves, tracks, dynamic form fields, and cms settings', function () {
    $admin = User::factory()->create();
    $admin->assignRole('super-admin');

    $this->actingAs($admin)->post(route('admin.master.waves.store'), [
        'name' => 'Gelombang 1',
        'academic_year' => '2026/2027',
        'start_date' => '2026-05-01',
        'end_date' => '2026-05-31',
        'is_active' => true,
    ])->assertRedirect();

    expect(PpdbWave::query()->where('name', 'Gelombang 1')->exists())->toBeTrue();

    $this->actingAs($admin)->post(route('admin.master.tracks.store'), [
        'name' => 'Jalur Zonasi',
        'code' => 'ZONASI',
        'quota' => 120,
    ])->assertRedirect();

    expect(PpdbTrack::query()->where('code', 'ZONASI')->exists())->toBeTrue();

    $this->actingAs($admin)->post(route('admin.form-builder.store'), [
        'step' => 1,
        'section' => 'biodata',
        'label' => 'NIK / No. KTP',
        'name' => 'nik_ktp',
        'type' => 'text',
        'is_required' => true,
        'is_sensitive' => true,
    ])->assertRedirect();

    expect(PpdbFormField::query()->where('name', 'nik_ktp')->where('is_sensitive', true)->exists())->toBeTrue();
});

test('sensitive data helper encrypts, decrypts, masks, and creates deterministic blind index', function () {
    $nik = '3201012345678901';
    $encrypted = SensitiveData::encrypt($nik);

    expect($encrypted)->not->toBe($nik);
    expect(SensitiveData::decrypt($encrypted))->toBe($nik);
    expect(SensitiveData::mask($nik))->toBe('************8901');
    expect(SensitiveData::blindIndex($nik))->toBe(SensitiveData::blindIndex(' 3201012345678901 '));
});

test('super-admin can create a panitia user and update user roles', function () {
    $admin = User::factory()->create();
    $admin->assignRole('super-admin');

    $this->actingAs($admin)->post(route('admin.users.store'), [
        'name' => 'Panitia Baru',
        'email' => 'panitia.baru@ppdb.test',
        'password' => 'Password123!',
        'role' => 'panitia',
    ])->assertRedirect();

    $newUser = User::query()->where('email', 'panitia.baru@ppdb.test')->firstOrFail();
    expect($newUser->hasRole('panitia'))->toBeTrue();

    $this->actingAs($admin)->patch(route('admin.users.role', $newUser), [
        'role' => 'super-admin',
    ])->assertRedirect();

    expect($newUser->fresh()->hasRole('super-admin'))->toBeTrue();
});

test('super-admin can publish announcements and export csv', function () {
    $admin = User::factory()->create();
    $admin->assignRole('super-admin');

    $this->actingAs($admin)->get(route('admin.announcements.index'))->assertOk();
    $this->actingAs($admin)->post(route('admin.announcements.publish'))->assertRedirect();
    $this->actingAs($admin)->get(route('admin.export.csv'))
        ->assertOk()
        ->assertHeader('content-type', 'text/csv; charset=UTF-8');
});

test('super-admin can manage facilities and dynamic fee plans', function () {
    Storage::fake('public');

    $admin = User::factory()->create();
    $admin->assignRole('super-admin');

    // Create facility with uploaded photo (valid 1x1 PNG without requiring GD)
    $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
    $this->actingAs($admin)->post(route('admin.master.facilities.store'), [
        'category' => 'Laboratorium',
        'title' => 'Lab AI & Robotika',
        'caption' => 'Ruang praktik komputer modern.',
        'image' => UploadedFile::fake()->createWithContent('lab.png', $png),
    ])->assertRedirect();

    $facility = PpdbFacility::query()->where('title', 'Lab AI & Robotika')->firstOrFail();
    $this->get(route('facility.image', $facility))->assertOk();

    // Update facility
    $this->actingAs($admin)->post(route('admin.master.facilities.update', $facility), [
        'category' => 'Laboratorium',
        'title' => 'Lab AI Updated',
        'caption' => 'Deskripsi terbaru.',
    ])->assertRedirect();

    expect($facility->fresh()->title)->toBe('Lab AI Updated');

    // Create & update fee plan
    $this->actingAs($admin)->post(route('admin.master.fee-plans.store'), [
        'name' => 'Jalur Beasiswa Penuh',
        'badge' => 'Gratis 100%',
        'subtitle' => 'Bebas seluruh biaya pendidikan.',
        'monthly_fee' => 'Rp 0',
        'cta_label' => 'Daftar Beasiswa',
        'is_featured' => true,
        'components' => [
            ['label' => 'SPP Bulanan', 'value' => 'Rp 0 (Gratis)'],
            ['label' => 'DSP', 'value' => 'Bebas 100%'],
        ],
    ])->assertRedirect();

    $plan = PpdbFeePlan::query()->where('name', 'Jalur Beasiswa Penuh')->firstOrFail();
    expect($plan->components)->toHaveCount(2);

    $this->actingAs($admin)->put(route('admin.master.fee-plans.update', $plan), [
        'name' => 'Jalur Beasiswa Penuh',
        'badge' => 'Gratis 100%',
        'subtitle' => 'Updated subtitle',
        'monthly_fee' => 'Rp 0 / bulan',
        'cta_label' => 'Ajukan Sekarang',
        'is_featured' => true,
        'components' => [
            ['label' => 'SPP Bulanan', 'value' => 'Rp 0'],
        ],
    ])->assertRedirect();

    expect($plan->fresh()->monthly_fee)->toBe('Rp 0 / bulan');

    // Dedicated admin pages and landing page load cleanly
    $this->actingAs($admin)->get(route('admin.facilities.index'))->assertOk();
    $this->actingAs($admin)->get(route('admin.fee-plans.index'))->assertOk();
    $this->get(route('home'))->assertOk();
});
