<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PpdbFormField;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FormFieldController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/form-builder', [
            'fields' => PpdbFormField::query()
                ->orderBy('step')
                ->orderBy('sort_order')
                ->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'step' => ['required', 'integer', 'min:1', 'max:5'],
            'section' => ['required', 'string', 'max:60'],
            'label' => ['required', 'string', 'max:120'],
            'name' => ['required', 'string', 'max:60', 'regex:/^[a-z0-9_]+$/', 'unique:ppdb_form_fields,name'],
            'type' => ['required', Rule::in(['text', 'number', 'date', 'select', 'textarea', 'file'])],
            'options' => ['nullable', 'array'],
            'exact_digits' => ['nullable', 'integer', 'min:1', 'max:50'],
            'min_digits' => ['nullable', 'integer', 'min:1', 'max:50'],
            'max_digits' => ['nullable', 'integer', 'min:1', 'max:50'],
            'placeholder' => ['nullable', 'string', 'max:150'],
            'is_required' => ['boolean'],
            'is_sensitive' => ['boolean'],
            'sort_order' => ['integer', 'min:0'],
        ]);

        $validation = [];
        if ($validated['type'] === 'number' || ! empty($validated['exact_digits']) || ! empty($validated['min_digits']) || ! empty($validated['max_digits'])) {
            $validation['numeric'] = true;
            if (! empty($validated['exact_digits'])) {
                $validation['exact_digits'] = (int) $validated['exact_digits'];
            }
            if (! empty($validated['min_digits'])) {
                $validation['min_digits'] = (int) $validated['min_digits'];
            }
            if (! empty($validated['max_digits'])) {
                $validation['max_digits'] = (int) $validated['max_digits'];
            }
        }

        unset($validated['exact_digits'], $validated['min_digits'], $validated['max_digits']);
        $validated['validation'] = $validation !== [] ? $validation : null;

        PpdbFormField::query()->create($validated);

        return back()->with('status', 'Field form dinamis berhasil ditambahkan.');
    }

    public function toggle(PpdbFormField $formField): RedirectResponse
    {
        $formField->update([
            'is_active' => ! $formField->is_active,
        ]);

        return back()->with('status', 'Status field diperbarui.');
    }

    public function destroy(PpdbFormField $formField): RedirectResponse
    {
        $formField->delete();

        return back()->with('status', 'Field form dihapus.');
    }
}
