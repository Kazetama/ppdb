<?php

use App\Models\CmsSetting;
use App\Models\PpdbFormField;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use App\Models\User;
use App\Support\SensitiveData;
use Database\Seeders\RoleSeeder;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

test('non super-admin cannot access admin master, form builder, or cms', function () {
    $pendaftar = User::factory()->create();
    $pendaftar->assignRole('pendaftar');

    $this->actingAs($pendaftar)->get(route('admin.master.index'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('admin.form-builder.index'))->assertForbidden();
    $this->actingAs($pendaftar)->get(route('admin.cms.index'))->assertForbidden();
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

    $this->actingAs($admin)->put(route('admin.cms.update'), [
        'school_name' => 'SMA Negeri 1 Nusantara',
        'hero_title' => 'PPDB 2026 Dibuka',
        'hero_subtitle' => 'Daftar mudah dari rumah',
        'announcement_banner' => 'Gelombang 1 dibuka',
        'whatsapp_helpdesk' => '6281234567890',
        'school_address' => 'Jl. Pendidikan No. 1',
    ])->assertRedirect();

    expect(CmsSetting::query()->where('key', 'school_name')->value('value'))->toBe('SMA Negeri 1 Nusantara');
});

test('sensitive data helper encrypts, decrypts, masks, and creates deterministic blind index', function () {
    $nik = '3201012345678901';
    $encrypted = SensitiveData::encrypt($nik);

    expect($encrypted)->not->toBe($nik);
    expect(SensitiveData::decrypt($encrypted))->toBe($nik);
    expect(SensitiveData::mask($nik))->toBe('************8901');
    expect(SensitiveData::blindIndex($nik))->toBe(SensitiveData::blindIndex(' 3201012345678901 '));
});
