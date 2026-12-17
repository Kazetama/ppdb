<?php

namespace App\Http\Controllers\Panitia;

use App\Http\Controllers\Controller;
use App\Models\PpdbFormField;
use App\Models\PpdbRegistration;
use App\Models\PpdbRegistrationDocument;
use App\Support\SensitiveData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class VerificationController extends Controller
{
    public function show(PpdbRegistration $registration): Response
    {
        $registration->load([
            'user:id,name,email',
            'wave:id,name,academic_year',
            'track:id,name,code',
            'major:id,name,code',
            'verifier:id,name',
            'documents.requirement:id,name,code,allowed_mimes,max_size_kb',
        ]);

        $fields = PpdbFormField::query()
            ->where('is_active', true)
            ->orderBy('step')
            ->orderBy('sort_order')
            ->get();

        $rawAnswers = $registration->answers ?? [];
        $formattedAnswers = $fields->map(function (PpdbFormField $field) use ($rawAnswers): array {
            $stored = $rawAnswers[$field->name] ?? '';
            $value = (string) $stored;

            if ($field->is_sensitive && $value !== '') {
                $value = SensitiveData::decrypt($value) ?? '';
            }

            return [
                'name' => $field->name,
                'label' => $field->label,
                'step' => $field->step,
                'is_sensitive' => $field->is_sensitive,
                'value' => $value,
                'masked' => $field->is_sensitive ? SensitiveData::mask($value) : $value,
            ];
        })->values();

        return Inertia::render('panitia/review', [
            'registration' => [
                'id' => $registration->id,
                'registration_number' => $registration->registration_number,
                'status' => $registration->status,
                'submitted_at' => $registration->submitted_at?->toISOString(),
                'verified_at' => $registration->verified_at?->toISOString(),
                'verifier_name' => $registration->verifier?->name,
                'test_attended_at' => $registration->test_attended_at?->toISOString(),
                'reregistered_at' => $registration->reregistered_at?->toISOString(),
                'interview_score' => $registration->interview_score,
                'interview_notes' => $registration->interview_notes,
                'user' => [
                    'name' => $registration->user->name,
                    'email' => $registration->user->email,
                ],
                'wave' => $registration->wave ? [
                    'name' => $registration->wave->name,
                    'academic_year' => $registration->wave->academic_year,
                ] : null,
                'track' => $registration->track ? [
                    'name' => $registration->track->name,
                    'code' => $registration->track->code,
                ] : null,
                'major' => $registration->major ? [
                    'name' => $registration->major->name,
                    'code' => $registration->major->code,
                ] : null,
                'answers' => $formattedAnswers,
                'documents' => $registration->documents->map(fn (PpdbRegistrationDocument $doc): array => [
                    'id' => $doc->id,
                    'requirement_name' => $doc->requirement->name ?? 'Dokumen',
                    'requirement_code' => $doc->requirement->code ?? '-',
                    'original_name' => $doc->original_name,
                    'status' => $doc->status,
                    'revision_note' => $doc->revision_note,
                    'preview_url' => route('panitia.documents.preview', $doc->id),
                ])->values(),
            ],
        ]);
    }

    public function previewDocument(PpdbRegistrationDocument $document): StreamedResponse
    {
        abort_unless(Storage::disk('public')->exists($document->file_path), 404);

        return Storage::disk('public')->response($document->file_path, $document->original_name);
    }

    public function reviewDocument(Request $request, PpdbRegistrationDocument $document): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['valid', 'revision_required'])],
            'revision_note' => ['nullable', 'string', 'max:500', 'required_if:status,revision_required'],
        ]);

        $document->update([
            'status' => $validated['status'],
            'revision_note' => $validated['status'] === 'revision_required'
                ? ($validated['revision_note'] ?? 'Mohon unggah ulang berkas yang jelas terbaca.')
                : null,
        ]);

        if ($validated['status'] === 'revision_required') {
            $document->registration()->update([
                'status' => 'revision_required',
            ]);
        }

        return back()->with('status', $validated['status'] === 'valid'
            ? 'Berkas ditandai valid.'
            : 'Permintaan revisi berkas telah dicatat.');
    }

    public function finalize(Request $request, PpdbRegistration $registration): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['verified', 'revision_required'])],
            'interview_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'interview_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $payload = [
            'status' => $validated['status'],
            'interview_score' => $validated['interview_score'] ?? $registration->interview_score,
            'interview_notes' => $validated['interview_notes'] ?? $registration->interview_notes,
        ];

        if ($validated['status'] === 'verified') {
            $payload['verified_by'] = $request->user()->id;
            $payload['verified_at'] = now();
        }

        $registration->update($payload);

        return back()->with('status', $validated['status'] === 'verified'
            ? 'Pendaftar berhasil diverifikasi!'
            : 'Status pendaftar dikembalikan untuk revisi.');
    }
}
