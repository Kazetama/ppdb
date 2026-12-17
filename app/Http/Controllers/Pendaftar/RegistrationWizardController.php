<?php

namespace App\Http\Controllers\Pendaftar;

use App\Http\Controllers\Controller;
use App\Models\CmsSetting;
use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFormField;
use App\Models\PpdbMajor;
use App\Models\PpdbRegistration;
use App\Models\PpdbRegistrationDocument;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use App\Support\SensitiveData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RegistrationWizardController extends Controller
{
    public function show(Request $request): Response
    {
        $activeWave = PpdbWave::query()->where('is_active', true)->first();

        $registration = PpdbRegistration::query()->firstOrCreate(
            ['user_id' => $request->user()->id],
            [
                'ppdb_wave_id' => $activeWave?->id,
                'status' => 'draft',
                'current_step' => 1,
                'answers' => [],
                'sensitive_hashes' => [],
            ],
        );

        $registration->load(['documents']);

        $fields = PpdbFormField::query()
            ->where('is_active', true)
            ->orderBy('step')
            ->orderBy('sort_order')
            ->get();

        // Decrypt sensitive answers only for the owning applicant
        $decryptedAnswers = $registration->answers ?? [];
        foreach ($fields as $field) {
            if ($field->is_sensitive && ! empty($decryptedAnswers[$field->name])) {
                $decryptedAnswers[$field->name] = SensitiveData::decrypt((string) $decryptedAnswers[$field->name]);
            }
        }

        $announcementPublished = CmsSetting::query()
            ->where('key', 'announcement_published')
            ->value('value') === '1';

        $effectiveStatus = $registration->status;
        if (! $announcementPublished && in_array($effectiveStatus, ['accepted', 'rejected'], true)) {
            $effectiveStatus = 'verified';
        }

        return Inertia::render('pendaftar/wizard', [
            'registration' => [
                'id' => $registration->id,
                'ppdb_track_id' => $registration->ppdb_track_id,
                'ppdb_major_id' => $registration->ppdb_major_id,
                'registration_number' => $registration->registration_number,
                'status' => $effectiveStatus,
                'is_locked' => $this->isLocked($registration),
                'current_step' => $registration->current_step,
                'interview_notes' => $registration->interview_notes,
                'answers' => $decryptedAnswers,
                'documents' => $registration->documents->map(fn (PpdbRegistrationDocument $doc) => [
                    'id' => $doc->id,
                    'ppdb_document_requirement_id' => $doc->ppdb_document_requirement_id,
                    'original_name' => $doc->original_name,
                    'status' => $doc->status,
                    'revision_note' => $doc->revision_note,
                    'preview_url' => route('pendaftar.wizard.document', $doc->id),
                ]),
            ],
            'activeWave' => $activeWave,
            'tracks' => PpdbTrack::query()->where('is_active', true)->orderBy('name')->get(),
            'majors' => PpdbMajor::query()->where('is_active', true)->orderBy('name')->get(),
            'fields' => $fields,
            'documentRequirements' => PpdbDocumentRequirement::query()->where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function saveStep(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_step' => ['required', 'integer', 'min:1', 'max:5'],
            'ppdb_track_id' => ['nullable', 'exists:ppdb_tracks,id'],
            'ppdb_major_id' => ['nullable', 'exists:ppdb_majors,id'],
            'answers' => ['nullable', 'array'],
        ]);

        $registration = PpdbRegistration::query()
            ->with('documents')
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($this->isLocked($registration)) {
            return back()->withErrors([
                'status' => 'Formulir sudah terkunci karena pendaftaran telah diverifikasi.',
            ]);
        }

        $activeFields = PpdbFormField::query()->where('is_active', true)->get();
        $sensitiveFields = $activeFields->where('is_sensitive', true)->pluck('label', 'name');

        $incomingAnswers = $validated['answers'] ?? [];
        $storedAnswers = $registration->answers ?? [];
        $storedHashes = $registration->sensitive_hashes ?? [];

        // Validate format & digit rules for any incoming fields (e.g. number / exact_digits)
        $formatErrors = [];
        foreach ($activeFields as $field) {
            if (! array_key_exists($field->name, $incomingAnswers)) {
                continue;
            }
            $rawValue = trim((string) ($incomingAnswers[$field->name] ?? ''));
            if ($rawValue === '') {
                continue;
            }
            $error = $this->validateFieldValue($field, $rawValue);
            if ($error !== null) {
                $formatErrors["answers.{$field->name}"] = $error;
            }
        }

        if ($formatErrors !== []) {
            return back()->withErrors($formatErrors);
        }

        foreach ($incomingAnswers as $key => $value) {
            if ($value === null || trim((string) $value) === '') {
                $storedAnswers[$key] = '';
                unset($storedHashes[$key]);

                continue;
            }

            if ($sensitiveFields->has($key)) {
                $stringValue = (string) $value;
                $hash = SensitiveData::blindIndex($stringValue);

                $duplicateExists = PpdbRegistration::query()
                    ->where('id', '!=', $registration->id)
                    ->where("sensitive_hashes->{$key}", $hash)
                    ->exists();

                if ($duplicateExists) {
                    return back()->withErrors([
                        "answers.{$key}" => "{$sensitiveFields->get($key)} sudah terdaftar pada akun lain.",
                    ]);
                }

                $storedAnswers[$key] = SensitiveData::encrypt($stringValue);
                $storedHashes[$key] = $hash;
            } else {
                $storedAnswers[$key] = $value;
            }
        }

        $nextTrackId = $validated['ppdb_track_id'] ?? $registration->ppdb_track_id;
        $nextMajorId = $validated['ppdb_major_id'] ?? $registration->ppdb_major_id;
        $targetStep = (int) $validated['current_step'];

        $stepErrors = $this->validateCompletedStepsUpTo(
            $targetStep - 1,
            $activeFields,
            $storedAnswers,
            $nextTrackId,
            $nextMajorId,
            $registration,
        );

        if ($stepErrors !== []) {
            return back()->withErrors($stepErrors);
        }

        $registration->update([
            'current_step' => $targetStep,
            'ppdb_track_id' => $nextTrackId,
            'ppdb_major_id' => $nextMajorId,
            'answers' => $storedAnswers,
            'sensitive_hashes' => $storedHashes,
        ]);

        return back()->with('status', 'Progres formulir tersimpan otomatis.');
    }

    public function uploadDocument(Request $request): RedirectResponse
    {
        $request->validate([
            'ppdb_document_requirement_id' => ['required', 'exists:ppdb_document_requirements,id'],
        ]);

        $requirement = PpdbDocumentRequirement::query()->findOrFail(
            (int) $request->input('ppdb_document_requirement_id'),
        );

        $mimes = collect(explode(',', $requirement->allowed_mimes))
            ->map(fn (string $ext): string => strtolower(trim($ext)))
            ->filter()
            ->implode(',');

        $fileRules = ['required', 'file', 'max:'.$requirement->max_size_kb];
        if ($mimes !== '') {
            $fileRules[] = 'mimes:'.$mimes;
        }

        $validated = $request->validate([
            'ppdb_document_requirement_id' => ['required', 'exists:ppdb_document_requirements,id'],
            'file' => $fileRules,
        ]);

        $registration = PpdbRegistration::query()
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($this->isLocked($registration)) {
            return back()->withErrors([
                'documents' => 'Berkas tidak dapat diubah karena pendaftaran sudah diverifikasi.',
            ]);
        }

        $existing = $registration->documents()
            ->where('ppdb_document_requirement_id', $validated['ppdb_document_requirement_id'])
            ->first();

        if ($existing && Storage::disk('public')->exists($existing->file_path)) {
            Storage::disk('public')->delete($existing->file_path);
        }

        $file = $request->file('file');
        $path = $file->store("ppdb-documents/{$registration->id}", 'public');

        $registration->documents()->updateOrCreate(
            ['ppdb_document_requirement_id' => $validated['ppdb_document_requirement_id']],
            [
                'file_path' => $path,
                'original_name' => $file->getClientOriginalName(),
                'status' => 'pending',
                'revision_note' => null,
            ],
        );

        if ($registration->status === 'revision_required') {
            $hasRemainingRevisions = $registration->documents()
                ->where('status', 'revision_required')
                ->exists();

            if (! $hasRemainingRevisions) {
                $registration->update(['status' => 'submitted']);
            }
        }

        return back()->with('status', 'Berkas berhasil diunggah.');
    }

    public function previewDocument(Request $request, PpdbRegistrationDocument $document): StreamedResponse
    {
        abort_unless($document->registration->user_id === $request->user()->id, 403);

        abort_unless(Storage::disk('public')->exists($document->file_path), 404);

        return Storage::disk('public')->response($document->file_path, $document->original_name);
    }

    public function submit(Request $request): RedirectResponse
    {
        $registration = PpdbRegistration::query()
            ->with('documents')
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        if ($this->isLocked($registration)) {
            return to_route('pendaftar.card');
        }

        $activeFields = PpdbFormField::query()->where('is_active', true)->get();
        $stepErrors = $this->validateCompletedStepsUpTo(
            4,
            $activeFields,
            $registration->answers ?? [],
            $registration->ppdb_track_id,
            $registration->ppdb_major_id,
            $registration,
        );

        if ($stepErrors !== []) {
            return back()->withErrors($stepErrors);
        }

        if (! $registration->registration_number) {
            $sequence = str_pad((string) $registration->id, 4, '0', STR_PAD_LEFT);
            $registration->registration_number = 'PPDB-'.now()->format('Y').'-'.$sequence;
        }

        $registration->status = 'submitted';
        $registration->current_step = 5;
        $registration->submitted_at = now();
        $registration->save();

        return to_route('pendaftar.card')->with('status', 'Pendaftaran berhasil dikirim!');
    }

    /**
     * Validate all required fields/selections/documents up to the given step.
     *
     * @param  Collection<int, PpdbFormField>  $activeFields
     * @param  array<string, mixed>  $answers
     * @return array<string, string>
     */
    private function validateCompletedStepsUpTo(
        int $maxStep,
        $activeFields,
        array $answers,
        ?int $trackId,
        ?int $majorId,
        PpdbRegistration $registration,
    ): array {
        $errors = [];

        if ($maxStep < 1) {
            return $errors;
        }

        foreach ([1, 2] as $stepNumber) {
            if ($maxStep < $stepNumber) {
                continue;
            }

            foreach ($activeFields->where('step', $stepNumber) as $field) {
                $rawVal = $answers[$field->name] ?? '';
                if ($field->is_sensitive && trim((string) $rawVal) !== '') {
                    $rawVal = SensitiveData::decrypt((string) $rawVal) ?? '';
                }
                $trimmed = trim((string) $rawVal);

                if ($field->is_required && $trimmed === '') {
                    $errors["answers.{$field->name}"] = "{$field->label} wajib diisi.";

                    continue;
                }

                if ($trimmed !== '') {
                    $formatError = $this->validateFieldValue($field, $trimmed);
                    if ($formatError !== null) {
                        $errors["answers.{$field->name}"] = $formatError;
                    }
                }
            }
        }

        if ($maxStep >= 3) {
            if (! $trackId) {
                $errors['ppdb_track_id'] = 'Silakan pilih jalur pendaftaran terlebih dahulu.';
            }
            if (! $majorId && PpdbMajor::query()->where('is_active', true)->exists()) {
                $errors['ppdb_major_id'] = 'Silakan pilih jurusan / peminatan terlebih dahulu.';
            }
        }

        if ($maxStep >= 4) {
            $requiredDocIds = PpdbDocumentRequirement::query()
                ->where('is_active', true)
                ->where('is_required', true)
                ->pluck('name', 'id');

            $uploadedIds = $registration->documents->pluck('ppdb_document_requirement_id');

            foreach ($requiredDocIds as $docId => $docName) {
                if (! $uploadedIds->contains($docId)) {
                    $errors['documents'] = "Berkas wajib ({$docName}) harus diunggah sebelum melanjutkan.";
                    break;
                }
            }
        }

        return $errors;
    }

    /**
     * Validate numeric and digit-length constraints for a dynamic form field.
     */
    private function validateFieldValue(PpdbFormField $field, string $value): ?string
    {
        $rules = $field->validation ?? [];
        $isNumeric = $field->type === 'number' || ! empty($rules['numeric']);

        if ($isNumeric && ! preg_match('/^\d+$/', $value)) {
            return "{$field->label} wajib berupa angka saja (tidak boleh huruf atau simbol).";
        }

        $length = mb_strlen($value);

        if (! empty($rules['exact_digits'])) {
            $exact = (int) $rules['exact_digits'];
            if ($length !== $exact) {
                return "{$field->label} tidak sesuai: harus tepat {$exact} digit (saat ini {$length} digit).";
            }
        }

        if (! empty($rules['min_digits']) && $length < (int) $rules['min_digits']) {
            return "{$field->label} tidak sesuai: minimal {$rules['min_digits']} digit.";
        }

        if (! empty($rules['max_digits']) && $length > (int) $rules['max_digits']) {
            return "{$field->label} tidak sesuai: maksimal {$rules['max_digits']} digit.";
        }

        return null;
    }

    private function isLocked(PpdbRegistration $registration): bool
    {
        return in_array($registration->status, ['verified', 'accepted', 'rejected'], true);
    }
}
