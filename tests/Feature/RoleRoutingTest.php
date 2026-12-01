<?php

use App\Models\User;
use Database\Seeders\RoleSeeder;

beforeEach(function () {
    $this->seed(RoleSeeder::class);
});

dataset('roles_and_dashboards', [
    'super-admin' => ['super-admin', 'admin.dashboard'],
    'verifikator' => ['verifikator', 'verifikator.dashboard'],
    'pewawancara' => ['pewawancara', 'pewawancara.dashboard'],
    'bendahara' => ['bendahara', 'bendahara.dashboard'],
    'pendaftar' => ['pendaftar', 'pendaftar.dashboard'],
]);

test('single login redirects each role to its own dashboard', function (string $role, string $routeName) {
    $user = User::factory()->create();
    $user->assignRole($role);

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('dashboard', absolute: false));

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route($routeName, absolute: false));
})->with('roles_and_dashboards');

test('each role can access its own dashboard', function (string $role, string $routeName) {
    $user = User::factory()->create();
    $user->assignRole($role);

    $this->actingAs($user)
        ->get(route($routeName))
        ->assertOk();
})->with('roles_and_dashboards');

test('users cannot access dashboards belonging to other roles', function (string $role, string $ownRoute) {
    $user = User::factory()->create();
    $user->assignRole($role);

    $allRoutes = [
        'admin.dashboard',
        'verifikator.dashboard',
        'pewawancara.dashboard',
        'bendahara.dashboard',
        'pendaftar.dashboard',
    ];

    foreach ($allRoutes as $targetRoute) {
        if ($targetRoute === $ownRoute) {
            continue;
        }

        $this->actingAs($user)
            ->get(route($targetRoute))
            ->assertForbidden();
    }
})->with('roles_and_dashboards');

test('newly registered user is assigned pendaftar role and redirected to pendaftar dashboard', function () {
    $response = $this->post('/register', [
        'name' => 'Siswa Baru',
        'email' => 'siswabaru@example.com',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
    ]);

    $response->assertRedirect(route('dashboard', absolute: false));

    $user = User::query()->where('email', 'siswabaru@example.com')->firstOrFail();
    expect($user->hasRole('pendaftar'))->toBeTrue();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('pendaftar.dashboard', absolute: false));
});
