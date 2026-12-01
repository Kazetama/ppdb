<?php

use App\Http\Controllers\Bendahara\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:bendahara'])
    ->prefix('bendahara')
    ->name('bendahara.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });
