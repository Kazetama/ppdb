<?php

use App\Http\Controllers\Panitia\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:panitia'])
    ->prefix('panitia')
    ->name('panitia.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });
