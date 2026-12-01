<?php

use App\Http\Controllers\Verifikator\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:verifikator'])
    ->prefix('verifikator')
    ->name('verifikator.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });
