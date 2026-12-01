<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CmsSettingController extends Controller
{
    public function index(): Response
    {
        $settings = CmsSetting::query()->pluck('value', 'key');

        return Inertia::render('admin/cms', [
            'settings' => [
                'school_name' => $settings['school_name'] ?? '',
                'hero_title' => $settings['hero_title'] ?? '',
                'hero_subtitle' => $settings['hero_subtitle'] ?? '',
                'announcement_banner' => $settings['announcement_banner'] ?? '',
                'whatsapp_helpdesk' => $settings['whatsapp_helpdesk'] ?? '',
                'school_address' => $settings['school_address'] ?? '',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:150'],
            'hero_title' => ['required', 'string', 'max:200'],
            'hero_subtitle' => ['nullable', 'string', 'max:500'],
            'announcement_banner' => ['nullable', 'string', 'max:500'],
            'whatsapp_helpdesk' => ['nullable', 'string', 'max:30'],
            'school_address' => ['nullable', 'string', 'max:300'],
        ]);

        foreach ($validated as $key => $value) {
            CmsSetting::setValue($key, $value, 'portal');
        }

        return back()->with('status', 'Pengaturan CMS Web berhasil disimpan.');
    }
}
