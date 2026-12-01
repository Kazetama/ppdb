<?php

namespace Database\Seeders;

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
        $this->call(RoleSeeder::class);

        $users = [
            [
                'name' => 'Super Admin',
                'email' => 'admin@ppdb.test',
                'role' => 'super-admin',
            ],
            [
                'name' => 'Panitia Verifikator',
                'email' => 'verifikator@ppdb.test',
                'role' => 'verifikator',
            ],
            [
                'name' => 'Pewawancara',
                'email' => 'pewawancara@ppdb.test',
                'role' => 'pewawancara',
            ],
            [
                'name' => 'Bendahara',
                'email' => 'bendahara@ppdb.test',
                'role' => 'bendahara',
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
    }
}
