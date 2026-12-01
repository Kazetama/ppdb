<?php

use App\Http\Controllers\Admin\CmsSettingController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\FormFieldController;
use App\Http\Controllers\Admin\MasterPpdbController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'role:super-admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');

        Route::get('master', [MasterPpdbController::class, 'index'])->name('master.index');
        Route::post('master/waves', [MasterPpdbController::class, 'storeWave'])->name('master.waves.store');
        Route::delete('master/waves/{wave}', [MasterPpdbController::class, 'destroyWave'])->name('master.waves.destroy');
        Route::post('master/tracks', [MasterPpdbController::class, 'storeTrack'])->name('master.tracks.store');
        Route::delete('master/tracks/{track}', [MasterPpdbController::class, 'destroyTrack'])->name('master.tracks.destroy');
        Route::post('master/majors', [MasterPpdbController::class, 'storeMajor'])->name('master.majors.store');
        Route::delete('master/majors/{major}', [MasterPpdbController::class, 'destroyMajor'])->name('master.majors.destroy');
        Route::post('master/documents', [MasterPpdbController::class, 'storeDocument'])->name('master.documents.store');
        Route::delete('master/documents/{document}', [MasterPpdbController::class, 'destroyDocument'])->name('master.documents.destroy');

        Route::get('form-builder', [FormFieldController::class, 'index'])->name('form-builder.index');
        Route::post('form-builder', [FormFieldController::class, 'store'])->name('form-builder.store');
        Route::patch('form-builder/{formField}/toggle', [FormFieldController::class, 'toggle'])->name('form-builder.toggle');
        Route::delete('form-builder/{formField}', [FormFieldController::class, 'destroy'])->name('form-builder.destroy');

        Route::get('cms', [CmsSettingController::class, 'index'])->name('cms.index');
        Route::put('cms', [CmsSettingController::class, 'update'])->name('cms.update');
    });
