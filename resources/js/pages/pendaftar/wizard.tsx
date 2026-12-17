import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    Eye,
    FileCheck2,
    FileText,
    GitBranch,
    Lock,
    QrCode,
    Send,
    Sparkles,
    Upload,
    User,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

interface FormField {
    id: number;
    step: number;
    label: string;
    name: string;
    type: string;
    validation?: {
        numeric?: boolean;
        exact_digits?: number;
        min_digits?: number;
        max_digits?: number;
    } | null;
    placeholder: string | null;
    is_required: boolean;
    is_sensitive: boolean;
}

interface DocReq {
    id: number;
    name: string;
    code: string;
    description: string | null;
    max_size_kb: number;
    allowed_mimes: string;
    is_required: boolean;
}

interface UploadedDoc {
    id: number;
    ppdb_document_requirement_id: number;
    original_name: string;
    status: string;
    revision_note: string | null;
    preview_url: string;
}

interface Registration {
    id: number;
    ppdb_track_id: number | null;
    ppdb_major_id: number | null;
    status: string;
    is_locked?: boolean;
    current_step: number;
    interview_notes?: string | null;
    answers: Record<string, string>;
    documents: UploadedDoc[];
}

const stepsMeta = [
    {
        num: 1,
        title: 'Biodata Siswa',
        subtitle: 'Identitas diri calon peserta didik',
        icon: User,
    },
    {
        num: 2,
        title: 'Orang Tua / Wali',
        subtitle: 'Kontak keluarga & alamat domisili',
        icon: Users,
    },
    {
        num: 3,
        title: 'Jalur & Jurusan',
        subtitle: 'Pilihan jalur seleksi & peminatan',
        icon: GitBranch,
    },
    {
        num: 4,
        title: 'Upload Berkas',
        subtitle: 'Unggah & pratinjau dokumen syarat',
        icon: FileCheck2,
    },
    {
        num: 5,
        title: 'Review & Kirim',
        subtitle: 'Periksa kembali sebelum dikirim',
        icon: Sparkles,
    },
];

async function compressImageIfNeeded(file: File): Promise<File> {
    if (!file.type.startsWith('image/') || file.size <= 400 * 1024) {
        return file;
    }

    const bitmap = await createImageBitmap(file);
    const maxWidth = 1400;
    const scale = Math.min(1, maxWidth / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
        return file;
    }
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.8),
    );
    if (!blob) {
        return file;
    }

    return new File([blob], file.name.replace(/\.\w+$/, '.jpg'), {
        type: 'image/jpeg',
    });
}

function isImageFileName(name: string): boolean {
    return /\.(jpe?g|png|gif|webp)$/i.test(name);
}

export default function PendaftarWizard({
    registration,
    tracks,
    majors,
    fields,
    documentRequirements,
}: {
    registration: Registration;
    tracks: Array<{
        id: number;
        name: string;
        code: string;
        quota: number;
        description?: string | null;
    }>;
    majors: Array<{ id: number; name: string; code: string; quota: number }>;
    fields: FormField[];
    documentRequirements: DocReq[];
}) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;
    const isLocked = Boolean(registration.is_locked);
    const revisionDocs = registration.documents.filter(
        (d) => d.status === 'revision_required',
    );
    const [step, setStep] = useState<number>(() => {
        if (typeof window !== 'undefined') {
            const param = Number(
                new URLSearchParams(window.location.search).get('step'),
            );
            if (param >= 1 && param <= 5) {
                return param;
            }
        }
        if (
            registration.status === 'revision_required' &&
            revisionDocs.length > 0
        ) {
            return 4;
        }
        return registration.current_step || 1;
    });
    const [direction, setDirection] = useState<'next' | 'prev'>('next');
    const [answers, setAnswers] = useState<Record<string, string>>(
        registration.answers ?? {},
    );
    const [trackId, setTrackId] = useState<number | null>(
        registration.ppdb_track_id,
    );
    const [majorId, setMajorId] = useState<number | null>(
        registration.ppdb_major_id,
    );
    const [saving, setSaving] = useState(false);
    const [uploadingId, setUploadingId] = useState<number | null>(null);
    const [stepError, setStepError] = useState<string | null>(null);
    const [previewDoc, setPreviewDoc] = useState<{
        title: string;
        doc: UploadedDoc;
    } | null>(null);

    const stepFields = fields.filter((f) => f.step === step);
    const selectedTrack = tracks.find((t) => t.id === trackId);
    const selectedMajor = majors.find((m) => m.id === majorId);
    const currentMeta = stepsMeta[step - 1];
    const progressPct = Math.round((step / stepsMeta.length) * 100);

    const validateStep = (targetStep: number): string | null => {
        if (targetStep === 1 || targetStep === 2) {
            const stepFieldList = fields.filter((f) => f.step === targetStep);
            const missing = stepFieldList
                .filter((f) => f.is_required)
                .filter((f) => !(answers[f.name] ?? '').trim());

            if (missing.length > 0) {
                return `Harap lengkapi kolom wajib pada Step ${targetStep}: ${missing.map((m) => m.label).join(', ')}.`;
            }

            for (const f of stepFieldList) {
                const val = (answers[f.name] ?? '').trim();
                if (!val) {
                    continue;
                }
                const isNumeric =
                    f.type === 'number' || Boolean(f.validation?.numeric);
                if (isNumeric && !/^\d+$/.test(val)) {
                    return `${f.label} wajib berupa angka saja.`;
                }
                if (
                    f.validation?.exact_digits &&
                    val.length !== f.validation.exact_digits
                ) {
                    return `${f.label} tidak sesuai: harus tepat ${f.validation.exact_digits} digit.`;
                }
                if (
                    f.validation?.min_digits &&
                    val.length < f.validation.min_digits
                ) {
                    return `${f.label} tidak sesuai: minimal ${f.validation.min_digits} digit.`;
                }
                if (
                    f.validation?.max_digits &&
                    val.length > f.validation.max_digits
                ) {
                    return `${f.label} tidak sesuai: maksimal ${f.validation.max_digits} digit.`;
                }
            }
        }

        if (targetStep === 3) {
            if (!trackId) {
                return 'Silakan pilih jalur pendaftaran terlebih dahulu.';
            }
            if (majors.length > 0 && !majorId) {
                return 'Silakan pilih jurusan / peminatan terlebih dahulu.';
            }
        }

        if (targetStep === 4) {
            const uploadedIds = new Set(
                registration.documents.map(
                    (d) => d.ppdb_document_requirement_id,
                ),
            );
            const missingDocs = documentRequirements.filter(
                (d) => d.is_required && !uploadedIds.has(d.id),
            );
            if (missingDocs.length > 0) {
                return `Harap unggah berkas wajib terlebih dahulu: ${missingDocs.map((d) => d.name).join(', ')}.`;
            }
        }

        return null;
    };

    const maxUnlockedStep = useMemo(() => {
        for (let s = 1; s <= 4; s++) {
            if (validateStep(s) !== null) {
                return s;
            }
        }
        return 5;
    }, [
        answers,
        trackId,
        majorId,
        registration.documents,
        fields,
        majors.length,
        documentRequirements,
    ]);

    const goToStep = (target: number) => {
        if (target > maxUnlockedStep) {
            const err = validateStep(maxUnlockedStep);
            setStepError(
                err ?? 'Harap lengkapi langkah sebelumnya terlebih dahulu.',
            );
            return;
        }
        setStepError(null);
        setDirection(target >= step ? 'next' : 'prev');
        setStep(target);
    };

    const saveProgress = (nextStep: number) => {
        if (isLocked) {
            goToStep(nextStep);
            return;
        }

        if (nextStep > step) {
            const err = validateStep(step);
            if (err) {
                setStepError(err);
                return;
            }
        }

        setStepError(null);
        setSaving(true);
        setDirection(nextStep >= step ? 'next' : 'prev');
        router.post(
            '/pendaftar/wizard/save',
            {
                current_step: nextStep,
                ppdb_track_id: trackId,
                ppdb_major_id: majorId,
                answers,
            },
            {
                preserveScroll: true,
                onSuccess: () => setStep(nextStep),
                onFinish: () => setSaving(false),
            },
        );
    };

    const handleFileUpload = async (
        requirementId: number,
        file: File | undefined,
    ) => {
        if (!file) {
            return;
        }
        setUploadingId(requirementId);
        const compressed = await compressImageIfNeeded(file);
        router.post(
            '/pendaftar/wizard/upload',
            {
                ppdb_document_requirement_id: requirementId,
                file: compressed,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => setUploadingId(null),
            },
        );
    };

    return (
        <>
            <Head title="Formulir Pendaftaran PPDB" />
            <div className="flex w-full flex-1 flex-col gap-6 p-6 lg:p-8">
                {/* Top Header + Progress */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-gradient-to-r from-emerald-500/10 via-card to-sky-500/10 p-6 shadow-xs sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Badge className="bg-emerald-600 text-white">
                                Langkah {step} dari 5
                            </Badge>
                            <Badge variant="outline" className="uppercase">
                                {registration.status.replace('_', ' ')}
                            </Badge>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Formulir Pendaftaran PPDB
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Lengkapi formulir secara bertahap. Setiap perubahan
                            Anda tersimpan otomatis.
                        </p>
                    </div>

                    <div className="w-full space-y-1.5 sm:w-64">
                        <div className="flex items-center justify-between text-xs font-medium">
                            <span className="text-muted-foreground">
                                Kelengkapan Langkah
                            </span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                {progressPct}%
                            </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                style={{ width: `${progressPct}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Full-Width 5-Step Stepper */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {stepsMeta.map((item) => {
                        const Icon = item.icon;
                        const isActive = step === item.num;
                        const isDone = step > item.num;
                        const isLocked = item.num > maxUnlockedStep;
                        return (
                            <button
                                key={item.num}
                                type="button"
                                disabled={isLocked}
                                onClick={() => goToStep(item.num)}
                                className={`group flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                                    isActive
                                        ? 'border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                                        : isDone
                                          ? 'border-emerald-500/40 bg-emerald-500/10 text-foreground hover:bg-emerald-500/15'
                                          : isLocked
                                            ? 'cursor-not-allowed bg-muted/30 opacity-60'
                                            : 'bg-card hover:border-foreground/20 hover:bg-muted/40'
                                }`}
                            >
                                <div
                                    className={`flex size-9 shrink-0 items-center justify-center rounded-xl transition ${
                                        isActive
                                            ? 'bg-white/20 text-white'
                                            : isDone
                                              ? 'bg-emerald-600 text-white'
                                              : 'bg-muted text-muted-foreground group-hover:text-foreground'
                                    }`}
                                >
                                    {isDone ? (
                                        <Check className="size-4" />
                                    ) : isLocked ? (
                                        <Lock className="size-4" />
                                    ) : (
                                        <Icon className="size-4" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div
                                        className={`text-[11px] font-medium ${
                                            isActive
                                                ? 'text-emerald-100'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Step {item.num}
                                    </div>
                                    <div className="truncate text-sm font-semibold">
                                        {item.title}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Main Full-Width Card with Smooth Slide Transition */}
                <Card className="overflow-hidden border shadow-md">
                    <CardHeader className="border-b bg-muted/25 px-6 py-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl">
                                    {currentMeta.title}
                                </CardTitle>
                                <CardDescription className="mt-0.5">
                                    {currentMeta.subtitle}
                                </CardDescription>
                            </div>
                            <Badge
                                variant="secondary"
                                className="hidden sm:inline-flex"
                            >
                                Auto-Save Aktif
                            </Badge>
                        </div>
                    </CardHeader>

                    <CardContent className="p-6 lg:p-8">
                        {isLocked && (
                            <Alert className="mb-6 border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-100">
                                <Lock className="size-4 text-blue-600" />
                                <AlertTitle className="font-semibold">
                                    Formulir Terkunci (Mode Baca Saja)
                                </AlertTitle>
                                <AlertDescription>
                                    Pendaftaran Anda sudah diverifikasi oleh
                                    panitia sehingga data tidak dapat diubah
                                    lagi.
                                </AlertDescription>
                            </Alert>
                        )}

                        {!isLocked &&
                            (registration.status === 'revision_required' ||
                                revisionDocs.length > 0) && (
                                <Alert variant="destructive" className="mb-6">
                                    <AlertCircle className="size-4" />
                                    <AlertTitle className="font-semibold">
                                        Perlu Revisi dari Panitia
                                    </AlertTitle>
                                    <AlertDescription className="mt-1 space-y-1 text-xs">
                                        {revisionDocs.map((doc) => (
                                            <p key={doc.id}>
                                                •{' '}
                                                <strong>
                                                    {doc.original_name}
                                                </strong>
                                                :{' '}
                                                {doc.revision_note ??
                                                    'Mohon unggah ulang berkas yang jelas.'}
                                            </p>
                                        ))}
                                        {registration.interview_notes && (
                                            <p>
                                                <strong>
                                                    Catatan Panitia:
                                                </strong>{' '}
                                                {registration.interview_notes}
                                            </p>
                                        )}
                                    </AlertDescription>
                                </Alert>
                            )}

                        {(stepError ||
                            errors?.status ||
                            errors?.file ||
                            errors?.documents ||
                            errors?.ppdb_track_id ||
                            errors?.ppdb_major_id) && (
                            <Alert variant="destructive" className="mb-6">
                                <AlertCircle className="size-4" />
                                <AlertDescription>
                                    {stepError ??
                                        errors?.status ??
                                        errors?.file ??
                                        errors?.documents ??
                                        errors?.ppdb_track_id ??
                                        errors?.ppdb_major_id}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div
                            key={step}
                            className={`animate-in duration-300 fade-in ${
                                direction === 'next'
                                    ? 'slide-in-from-right-6'
                                    : 'slide-in-from-left-6'
                            }`}
                        >
                            {(step === 1 || step === 2) && (
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {stepFields.length > 0 ? (
                                        stepFields.map((field) => {
                                            const fieldError =
                                                errors?.[
                                                    `answers.${field.name}`
                                                ];
                                            const isTextarea =
                                                field.type === 'textarea';
                                            const isNumeric =
                                                field.type === 'number' ||
                                                Boolean(
                                                    field.validation?.numeric,
                                                );
                                            const maxDigits =
                                                field.validation
                                                    ?.exact_digits ??
                                                field.validation?.max_digits;
                                            const currentVal =
                                                answers[field.name] ?? '';
                                            return (
                                                <div
                                                    key={field.id}
                                                    className={`space-y-2 ${isTextarea ? 'sm:col-span-2 lg:col-span-3' : ''}`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <Label
                                                            htmlFor={field.name}
                                                            className="text-sm font-medium"
                                                        >
                                                            {field.label}
                                                            {field.is_required && (
                                                                <span className="ml-1 text-destructive">
                                                                    *
                                                                </span>
                                                            )}
                                                        </Label>
                                                        {field.validation
                                                            ?.exact_digits && (
                                                            <span
                                                                className={`text-[11px] tabular-nums ${
                                                                    currentVal.length ===
                                                                    field
                                                                        .validation
                                                                        .exact_digits
                                                                        ? 'font-medium text-emerald-600'
                                                                        : 'text-muted-foreground'
                                                                }`}
                                                            >
                                                                {
                                                                    currentVal.length
                                                                }
                                                                /
                                                                {
                                                                    field
                                                                        .validation
                                                                        .exact_digits
                                                                }{' '}
                                                                digit
                                                            </span>
                                                        )}
                                                    </div>
                                                    {isTextarea ? (
                                                        <textarea
                                                            id={field.name}
                                                            rows={3}
                                                            disabled={isLocked}
                                                            placeholder={
                                                                field.placeholder ??
                                                                ''
                                                            }
                                                            value={currentVal}
                                                            onChange={(e) =>
                                                                setAnswers({
                                                                    ...answers,
                                                                    [field.name]:
                                                                        e.target
                                                                            .value,
                                                                })
                                                            }
                                                            className="w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm shadow-xs ring-offset-background transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                                        />
                                                    ) : (
                                                        <Input
                                                            id={field.name}
                                                            disabled={isLocked}
                                                            type={
                                                                field.type ===
                                                                'date'
                                                                    ? 'date'
                                                                    : 'text'
                                                            }
                                                            inputMode={
                                                                isNumeric
                                                                    ? 'numeric'
                                                                    : undefined
                                                            }
                                                            maxLength={
                                                                maxDigits
                                                            }
                                                            placeholder={
                                                                field.placeholder ??
                                                                ''
                                                            }
                                                            value={currentVal}
                                                            onChange={(e) => {
                                                                let nextVal =
                                                                    e.target
                                                                        .value;
                                                                if (isNumeric) {
                                                                    nextVal =
                                                                        nextVal.replace(
                                                                            /\D/g,
                                                                            '',
                                                                        );
                                                                    if (
                                                                        maxDigits
                                                                    ) {
                                                                        nextVal =
                                                                            nextVal.slice(
                                                                                0,
                                                                                maxDigits,
                                                                            );
                                                                    }
                                                                }
                                                                setAnswers({
                                                                    ...answers,
                                                                    [field.name]:
                                                                        nextVal,
                                                                });
                                                            }}
                                                            className="h-10 rounded-lg px-3.5 shadow-xs"
                                                        />
                                                    )}
                                                    {fieldError && (
                                                        <p className="text-xs text-destructive">
                                                            {fieldError}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
                                            Belum ada field untuk langkah ini.
                                            Anda dapat langsung melanjutkan ke
                                            langkah berikutnya.
                                        </p>
                                    )}
                                </div>
                            )}

                            {step === 3 && (
                                <div className="grid gap-8 lg:grid-cols-12">
                                    <div className="space-y-3 lg:col-span-7">
                                        <Label className="text-base font-semibold">
                                            1. Pilih Jalur Pendaftaran
                                        </Label>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {tracks.map((t) => {
                                                const selected =
                                                    trackId === t.id;
                                                return (
                                                    <button
                                                        key={t.id}
                                                        type="button"
                                                        disabled={isLocked}
                                                        onClick={() =>
                                                            setTrackId(t.id)
                                                        }
                                                        className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                                                            selected
                                                                ? 'border-emerald-600 bg-emerald-500/10 ring-2 ring-emerald-600/30'
                                                                : 'bg-card hover:border-foreground/20 hover:bg-muted/30'
                                                        }`}
                                                    >
                                                        <div>
                                                            <div className="flex items-center justify-between">
                                                                <Badge
                                                                    variant={
                                                                        selected
                                                                            ? 'default'
                                                                            : 'secondary'
                                                                    }
                                                                >
                                                                    {t.code}
                                                                </Badge>
                                                                <span className="text-xs font-medium text-muted-foreground">
                                                                    Kuota{' '}
                                                                    {t.quota}
                                                                </span>
                                                            </div>
                                                            <div className="mt-2.5 font-semibold">
                                                                {t.name}
                                                            </div>
                                                            {t.description && (
                                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                                    {
                                                                        t.description
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="space-y-3 lg:col-span-5">
                                        <Label className="text-base font-semibold">
                                            2. Pilih Jurusan / Peminatan
                                        </Label>
                                        <div className="grid gap-3">
                                            {majors.map((m) => {
                                                const selected =
                                                    majorId === m.id;
                                                return (
                                                    <button
                                                        key={m.id}
                                                        type="button"
                                                        disabled={isLocked}
                                                        onClick={() =>
                                                            setMajorId(m.id)
                                                        }
                                                        className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                                                            selected
                                                                ? 'border-emerald-600 bg-emerald-500/10 ring-2 ring-emerald-600/30'
                                                                : 'bg-card hover:border-foreground/20 hover:bg-muted/30'
                                                        }`}
                                                    >
                                                        <div>
                                                            <div className="font-semibold">
                                                                {m.name}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground">
                                                                Kode: {m.code}
                                                            </div>
                                                        </div>
                                                        <Badge
                                                            variant={
                                                                selected
                                                                    ? 'default'
                                                                    : 'outline'
                                                            }
                                                        >
                                                            {m.quota} kursi
                                                        </Badge>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {documentRequirements.map((req) => {
                                        const uploaded =
                                            registration.documents.find(
                                                (d) =>
                                                    d.ppdb_document_requirement_id ===
                                                    req.id,
                                            );
                                        const isUploading =
                                            uploadingId === req.id;

                                        return (
                                            <div
                                                key={req.id}
                                                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 transition ${
                                                    uploaded?.status ===
                                                    'revision_required'
                                                        ? 'border-rose-400 bg-rose-50/70 dark:bg-rose-500/10'
                                                        : uploaded
                                                          ? 'border-emerald-500/40 bg-emerald-500/5'
                                                          : 'bg-card hover:border-foreground/20'
                                                }`}
                                            >
                                                <div className="space-y-1.5">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="flex items-center gap-2 font-semibold">
                                                            <FileText className="size-4 shrink-0 text-primary" />
                                                            <span>
                                                                {req.name}
                                                            </span>
                                                        </div>
                                                        {uploaded?.status ===
                                                        'revision_required' ? (
                                                            <Badge variant="destructive">
                                                                Perlu Revisi
                                                            </Badge>
                                                        ) : uploaded ? (
                                                            <Badge className="gap-1 bg-emerald-600 text-white">
                                                                <CheckCircle2 className="size-3" />
                                                                {uploaded.status ===
                                                                'valid'
                                                                    ? 'Valid'
                                                                    : 'Terunggah'}
                                                            </Badge>
                                                        ) : (
                                                            <Badge variant="outline">
                                                                Wajib
                                                            </Badge>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-muted-foreground">
                                                        {req.description ??
                                                            `Format ${req.allowed_mimes.toUpperCase()} · Maksimal ${req.max_size_kb} KB`}
                                                    </p>

                                                    {uploaded && (
                                                        <div className="mt-2 rounded-lg border bg-background/80 px-3 py-2 text-xs">
                                                            <div className="truncate font-medium">
                                                                File:{' '}
                                                                {
                                                                    uploaded.original_name
                                                                }
                                                            </div>
                                                            <div className="mt-0.5 text-[11px] text-muted-foreground">
                                                                Status
                                                                verifikasi:{' '}
                                                                <span className="font-semibold uppercase">
                                                                    {
                                                                        uploaded.status
                                                                    }
                                                                </span>
                                                            </div>
                                                            {uploaded.revision_note && (
                                                                <p className="mt-1 text-destructive">
                                                                    Catatan
                                                                    revisi:{' '}
                                                                    {
                                                                        uploaded.revision_note
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2">
                                                    {uploaded && (
                                                        <Button
                                                            type="button"
                                                            variant="secondary"
                                                            size="sm"
                                                            onClick={() =>
                                                                setPreviewDoc({
                                                                    title: req.name,
                                                                    doc: uploaded,
                                                                })
                                                            }
                                                        >
                                                            <Eye className="mr-1.5 size-3.5" />
                                                            Lihat Berkas
                                                        </Button>
                                                    )}

                                                    {!isLocked && (
                                                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-medium shadow-xs transition hover:bg-muted">
                                                            <Upload className="size-3.5" />
                                                            {isUploading
                                                                ? 'Mengunggah...'
                                                                : uploaded
                                                                  ? 'Ganti File'
                                                                  : 'Pilih & Upload File'}
                                                            <input
                                                                type="file"
                                                                className="hidden"
                                                                disabled={
                                                                    isUploading
                                                                }
                                                                onChange={(e) =>
                                                                    handleFileUpload(
                                                                        req.id,
                                                                        e.target
                                                                            .files?.[0],
                                                                    )
                                                                }
                                                            />
                                                        </label>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {step === 5 && (
                                <div className="grid gap-6 lg:grid-cols-12">
                                    <div className="space-y-4 lg:col-span-8">
                                        <div className="grid gap-4 rounded-2xl border bg-muted/25 p-5 text-sm sm:grid-cols-2">
                                            <div>
                                                <span className="text-xs text-muted-foreground">
                                                    Jalur Dipilih
                                                </span>
                                                <div className="mt-0.5 font-semibold">
                                                    {selectedTrack?.name ??
                                                        'Belum dipilih'}
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground">
                                                    Jurusan Dipilih
                                                </span>
                                                <div className="mt-0.5 font-semibold">
                                                    {selectedMajor?.name ??
                                                        'Belum dipilih'}
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground">
                                                    Kelengkapan Berkas
                                                </span>
                                                <div className="mt-0.5 font-semibold">
                                                    {
                                                        registration.documents
                                                            .length
                                                    }{' '}
                                                    /{' '}
                                                    {
                                                        documentRequirements.length
                                                    }{' '}
                                                    dokumen terunggah
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-xs text-muted-foreground">
                                                    Status Pendaftaran
                                                </span>
                                                <div className="mt-1">
                                                    <Badge>
                                                        {registration.status.toUpperCase()}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>

                                        {registration.documents.length > 0 && (
                                            <div className="space-y-2 rounded-2xl border p-4">
                                                <div className="text-xs font-semibold text-muted-foreground uppercase">
                                                    Berkas Siap Dikirim
                                                </div>
                                                <div className="flex flex-wrap gap-2">
                                                    {registration.documents.map(
                                                        (doc) => (
                                                            <Button
                                                                key={doc.id}
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setPreviewDoc(
                                                                        {
                                                                            title: doc.original_name,
                                                                            doc,
                                                                        },
                                                                    )
                                                                }
                                                            >
                                                                <Eye className="mr-1.5 size-3.5" />
                                                                {
                                                                    doc.original_name
                                                                }
                                                            </Button>
                                                        ),
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 lg:col-span-4">
                                        <div className="space-y-2">
                                            <h3 className="font-semibold">
                                                {isLocked
                                                    ? 'Pendaftaran Terverifikasi'
                                                    : 'Konfirmasi Pengiriman'}
                                            </h3>
                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                {isLocked
                                                    ? 'Data Anda telah diverifikasi oleh panitia. Tunjukkan Kartu Peserta QR saat tes atau daftar ulang.'
                                                    : 'Pastikan seluruh biodata dan berkas unggahan sudah sesuai. Setelah dikirim, Kartu Peserta QR akan langsung diterbitkan.'}
                                            </p>
                                        </div>
                                        {isLocked ? (
                                            <Button
                                                size="lg"
                                                className="mt-4 w-full bg-blue-600 text-white hover:bg-blue-700"
                                                asChild
                                            >
                                                <Link href="/pendaftar/card">
                                                    <QrCode className="mr-2 size-4" />
                                                    Buka Kartu Peserta QR
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button
                                                type="button"
                                                size="lg"
                                                className="mt-4 w-full bg-emerald-600 text-white hover:bg-emerald-700"
                                                onClick={() =>
                                                    router.post(
                                                        '/pendaftar/wizard/submit',
                                                    )
                                                }
                                            >
                                                <Send className="mr-2 size-4" />
                                                Kirim Pendaftaran
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Separator className="my-6" />

                        <div className="flex items-center justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={step <= 1 || saving}
                                onClick={() =>
                                    saveProgress(Math.max(1, step - 1))
                                }
                            >
                                <ArrowLeft className="mr-2 size-4" />
                                Sebelumnya
                            </Button>

                            {step < 5 ? (
                                <Button
                                    type="button"
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    disabled={saving}
                                    onClick={() => saveProgress(step + 1)}
                                >
                                    {saving
                                        ? 'Menyimpan...'
                                        : 'Simpan & Lanjut'}
                                    <ArrowRight className="ml-2 size-4" />
                                </Button>
                            ) : (
                                <span className="text-xs text-muted-foreground">
                                    Klik tombol Kirim Pendaftaran di kanan untuk
                                    menyelesaikan.
                                </span>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Inline Document Preview Dialog (tanpa pindah halaman) */}
                <Dialog
                    open={previewDoc !== null}
                    onOpenChange={(open) => !open && setPreviewDoc(null)}
                >
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>{previewDoc?.title}</DialogTitle>
                            <DialogDescription>
                                {previewDoc?.doc.original_name}
                            </DialogDescription>
                        </DialogHeader>
                        {previewDoc && (
                            <div className="overflow-hidden rounded-xl border bg-muted/30">
                                {isImageFileName(
                                    previewDoc.doc.original_name,
                                ) ? (
                                    <img
                                        src={previewDoc.doc.preview_url}
                                        alt={previewDoc.doc.original_name}
                                        className="max-h-[70vh] w-full object-contain"
                                    />
                                ) : (
                                    <iframe
                                        src={previewDoc.doc.preview_url}
                                        title={previewDoc.doc.original_name}
                                        className="h-[70vh] w-full"
                                    />
                                )}
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

PendaftarWizard.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/pendaftar/dashboard' },
        { title: 'Formulir PPDB', href: '/pendaftar/wizard' },
    ],
};
