<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PpdbFacility;
use App\Models\PpdbFeePlan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FacilityFeeController extends Controller
{
    public function indexFacilities(): Response
    {
        return Inertia::render('admin/facilities', [
            'facilities' => PpdbFacility::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
                ->map(fn (PpdbFacility $facility): array => [
                    'id' => $facility->id,
                    'category' => $facility->category,
                    'title' => $facility->title,
                    'caption' => $facility->caption,
                    'image_path' => $facility->image_path,
                    'image_url' => $facility->resolvedImageUrl(),
                    'is_active' => $facility->is_active,
                ]),
        ]);
    }

    public function indexFeePlans(): Response
    {
        return Inertia::render('admin/fee-plans', [
            'feePlans' => PpdbFeePlan::query()
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(),
        ]);
    }

    public function storeFacility(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category' => ['required', Rule::in(['Ruang Kelas', 'Laboratorium', 'Olahraga & Seni'])],
            'title' => ['required', 'string', 'max:150'],
            'caption' => ['required', 'string', 'max:500'],
            'image' => ['nullable', 'image', 'max:4096'],
            'image_url' => ['nullable', 'url', 'max:500', 'required_without:image'],
        ]);

        $imagePath = $validated['image_url'] ?? '';
        if ($request->hasFile('image')) {
            $imagePath = (string) $request->file('image')->store('ppdb-facilities', 'public');
        }

        PpdbFacility::query()->create([
            'category' => $validated['category'],
            'title' => $validated['title'],
            'caption' => $validated['caption'],
            'image_path' => $imagePath,
            'sort_order' => (int) PpdbFacility::query()->max('sort_order') + 1,
            'is_active' => true,
        ]);

        return back()->with('status', 'Fasilitas kampus berhasil ditambahkan.');
    }

    public function updateFacility(Request $request, PpdbFacility $facility): RedirectResponse
    {
        $validated = $request->validate([
            'category' => ['required', Rule::in(['Ruang Kelas', 'Laboratorium', 'Olahraga & Seni'])],
            'title' => ['required', 'string', 'max:150'],
            'caption' => ['required', 'string', 'max:500'],
            'image' => ['nullable', 'image', 'max:4096'],
            'image_url' => ['nullable', 'url', 'max:500'],
        ]);

        $imagePath = $facility->image_path;

        if ($request->hasFile('image')) {
            $this->deleteLocalImageIfExists($facility->image_path);
            $imagePath = (string) $request->file('image')->store('ppdb-facilities', 'public');
        } elseif (! empty($validated['image_url']) && $validated['image_url'] !== $facility->image_path) {
            $this->deleteLocalImageIfExists($facility->image_path);
            $imagePath = $validated['image_url'];
        }

        $facility->update([
            'category' => $validated['category'],
            'title' => $validated['title'],
            'caption' => $validated['caption'],
            'image_path' => $imagePath,
        ]);

        return back()->with('status', 'Fasilitas kampus berhasil diperbarui.');
    }

    public function destroyFacility(PpdbFacility $facility): RedirectResponse
    {
        $this->deleteLocalImageIfExists($facility->image_path);
        $facility->delete();

        return back()->with('status', 'Fasilitas kampus dihapus.');
    }

    public function storeFeePlan(Request $request): RedirectResponse
    {
        $validated = $this->validateFeePlan($request);

        PpdbFeePlan::query()->create([
            ...$validated,
            'sort_order' => (int) PpdbFeePlan::query()->max('sort_order') + 1,
            'is_active' => true,
        ]);

        return back()->with('status', 'Paket biaya & beasiswa berhasil ditambahkan.');
    }

    public function updateFeePlan(Request $request, PpdbFeePlan $feePlan): RedirectResponse
    {
        $validated = $this->validateFeePlan($request);

        $feePlan->update($validated);

        return back()->with('status', 'Rincian biaya & beasiswa berhasil diperbarui.');
    }

    public function destroyFeePlan(PpdbFeePlan $feePlan): RedirectResponse
    {
        $feePlan->delete();

        return back()->with('status', 'Paket biaya dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validateFeePlan(Request $request): array
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'badge' => ['required', 'string', 'max:120'],
            'subtitle' => ['nullable', 'string', 'max:500'],
            'monthly_fee' => ['required', 'string', 'max:100'],
            'registration_fee' => ['nullable', 'string', 'max:100'],
            'cta_label' => ['required', 'string', 'max:80'],
            'is_featured' => ['boolean'],
            'components' => ['required', 'array', 'min:1'],
            'components.*.label' => ['required', 'string', 'max:150'],
            'components.*.value' => ['required', 'string', 'max:150'],
        ]);

        $validated['registration_fee'] = ! empty($validated['registration_fee'])
            ? $validated['registration_fee']
            : 'Gratis (Rp 0)';
        $validated['is_featured'] = (bool) ($validated['is_featured'] ?? false);

        return $validated;
    }

    private function deleteLocalImageIfExists(string $path): void
    {
        if (! str_starts_with($path, 'http://') && ! str_starts_with($path, 'https://') && Storage::disk('public')->exists($path)) {
            Storage::disk('public')->delete($path);
        }
    }
}
