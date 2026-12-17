<?php

use App\Http\Controllers\Panitia\DashboardController;
use App\Http\Controllers\Panitia\QrScannerController;
use App\Http\Controllers\Panitia\VerificationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:panitia'])
    ->prefix('panitia')
    ->name('panitia.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::get('review/{registration}', [VerificationController::class, 'show'])->name('review.show');
        Route::get('documents/{document}', [VerificationController::class, 'previewDocument'])->name('documents.preview');
        Route::patch('documents/{document}', [VerificationController::class, 'reviewDocument'])->name('documents.review');
        Route::patch('review/{registration}/finalize', [VerificationController::class, 'finalize'])->name('review.finalize');

        Route::get('scanner', [QrScannerController::class, 'index'])->name('scanner.index');
        Route::post('scanner/{registration}/check-in', [QrScannerController::class, 'checkIn'])->name('scanner.check-in');
    });
