<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function (Request $request) {
        return to_route($request->user()->dashboardRouteName());
    })->name('dashboard');
});

require __DIR__.'/roles/admin.php';
require __DIR__.'/roles/verifikator.php';
require __DIR__.'/roles/pewawancara.php';
require __DIR__.'/roles/bendahara.php';
require __DIR__.'/roles/pendaftar.php';
require __DIR__.'/settings.php';
