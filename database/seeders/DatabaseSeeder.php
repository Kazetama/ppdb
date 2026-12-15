<?php

namespace Database\Seeders;

use App\Models\PpdbMajor;
use App\Models\PpdbRegistration;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            PpdbMasterSeeder::class,
        ]);

        $users = [
            [
                'name' => 'Super Admin',
                'email' => 'admin@ppdb.test',
                'role' => 'super-admin',
            ],
            [
                'name' => 'Panitia PPDB',
                'email' => 'panitia@ppdb.test',
                'role' => 'panitia',
            ],
            [
                'name' => 'Calon Siswa',
                'email' => 'pendaftar@ppdb.test',
                'role' => 'pendaftar',
            ],
        ];

        foreach ($users as $data) {
            $user = User::query()->firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );

            $user->syncRoles([$data['role']]);
        }

        $wave = PpdbWave::query()->where('is_active', true)->first();
        $tracks = PpdbTrack::query()->pluck('id', 'code');
        $majors = PpdbMajor::query()->pluck('id', 'code');

        $sampleApplicants = [
            ['name' => 'Alya Putri', 'email' => 'alya@ppdb.test', 'track' => 'ZONASI', 'major' => 'IPA', 'status' => 'submitted', 'reg' => 'PPDB-2026-0001'],
            ['name' => 'Budi Pratama', 'email' => 'budi@ppdb.test', 'track' => 'PRESTASI', 'major' => 'RPL', 'status' => 'verified', 'reg' => 'PPDB-2026-0002'],
            ['name' => 'Citra Lestari', 'email' => 'citra@ppdb.test', 'track' => 'AFIRMASI', 'major' => 'IPS', 'status' => 'submitted', 'reg' => 'PPDB-2026-0003'],
            ['name' => 'Dimas Saputra', 'email' => 'dimas@ppdb.test', 'track' => 'REGULER', 'major' => 'RPL', 'status' => 'draft', 'reg' => null],
        ];

        foreach ($sampleApplicants as $idx => $item) {
            $applicant = User::query()->firstOrCreate(
                ['email' => $item['email']],
                [
                    'name' => $item['name'],
                    'password' => 'password',
                    'email_verified_at' => now(),
                ],
            );
            $applicant->syncRoles(['pendaftar']);

            PpdbRegistration::query()->firstOrCreate(
                ['user_id' => $applicant->id],
                [
                    'ppdb_wave_id' => $wave?->id,
                    'ppdb_track_id' => $tracks[$item['track']] ?? null,
                    'ppdb_major_id' => $majors[$item['major']] ?? null,
                    'registration_number' => $item['reg'],
                    'status' => $item['status'],
                    'current_step' => $item['status'] === 'draft' ? 2 : 5,
                    'answers' => ['nama_lengkap' => $item['name']],
                    'submitted_at' => $item['reg'] ? now()->subHours($idx + 1) : null,
                ],
            );
        }
    }
}
