import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    FileText,
    RotateCw,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AnswerItem {
    name: string;
    label: string;
    step: number;
    is_sensitive: boolean;
    value: string;
    masked: string;
}

interface ReviewDoc {
    id: number;
    requirement_name: string;
    requirement_code: string;
    original_name: string;
    status: string;
    revision_note: string | null;
    preview_url: string;
}

interface ReviewRegistration {
    id: number;
    registration_number: string | null;
    status: string;
    verifier_name: string | null;
    interview_score: number | null;
    interview_notes: string | null;
    user: { name: string; email: string };
    wave: { name: string; academic_year: string } | null;
    track: { name: string; code: string } | null;
    major: { name: string; code: string } | null;
    answers: AnswerItem[];
    documents: ReviewDoc[];
}

const REVISION_PRESETS = [
    'Foto berkas buram / tidak terbaca jelas',
    'Dokumen terpotong sebagian',
    'Salah jenis dokumen yang diunggah',
    'Data pada berkas tidak sesuai biodata',
];

function isImageName(name: string): boolean {
    return /\.(jpe?g|png|gif|webp)$/i.test(name);
}

export default function PanitiaReview({
    registration,
}: {
    registration: ReviewRegistration;
}) {
    const [activeDocId, setActiveDocId] = useState<number | null>(
        registration.documents[0]?.id ?? null,
    );
    const [revealSensitive, setRevealSensitive] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [revisionNote, setRevisionNote] = useState('');
    const [score, setScore] = useState(
        registration.interview_score !== null
            ? String(registration.interview_score)
            : '',
    );
    const [notes, setNotes] = useState(registration.interview_notes ?? '');
    const [processing, setProcessing] = useState(false);

    const activeDoc =
        registration.documents.find((d) => d.id === activeDocId) ??
        registration.documents[0] ??
        null;

    const selectDoc = (doc: ReviewDoc) => {
        setActiveDocId(doc.id);
        setZoom(1);
        setRotation(0);
        setRevisionNote(doc.revision_note ?? '');
    };

    const submitDocReview = (status: 'valid' | 'revision_required') => {
        if (!activeDoc) {
            return;
        }
        setProcessing(true);
        router.patch(
            `/panitia/documents/${activeDoc.id}`,
            {
                status,
                revision_note:
                    status === 'revision_required'
                        ? revisionNote || REVISION_PRESETS[0]
                        : null,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const finalizeApplicant = (status: 'verified' | 'revision_required') => {
        setProcessing(true);
        router.patch(
            `/panitia/review/${registration.id}/finalize`,
            {
                status,
                interview_score: score !== '' ? Number(score) : null,
                interview_notes: notes,
            },
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <>
            <Head title={`Review Berkas — ${registration.user.name}`} />

            <div className="flex flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 sm:p-6 dark:bg-background">
                {/* Sticky Top Bar */}
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-border dark:bg-card">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" size="icon" asChild>
                            <Link href="/panitia/dashboard">
                                <ArrowLeft className="size-4" />
                            </Link>
                        </Button>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-lg font-bold text-slate-900 dark:text-foreground">
                                    {registration.user.name}
                                </h1>
                                <Badge variant="outline" className="font-mono">
                                    {registration.registration_number ?? '-'}
                                </Badge>
                                <Badge className="uppercase">
                                    {registration.status.replace('_', ' ')}
                                </Badge>
                            </div>
                            <p className="text-xs text-slate-500">
                                {registration.track?.name ?? '-'} ·{' '}
                                {registration.major?.name ?? '-'} ·{' '}
                                {registration.user.email}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={processing}
                            onClick={() =>
                                finalizeApplicant('revision_required')
                            }
                        >
                            <AlertTriangle className="mr-1.5 size-4 text-rose-600" />
                            Kembalikan Revisi
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                            disabled={processing}
                            onClick={() => finalizeApplicant('verified')}
                        >
                            <CheckCircle2 className="mr-1.5 size-4" />
                            Sahkan Verifikasi
                        </Button>
                    </div>
                </div>

                {/* Split-Screen Grid */}
                <div className="grid gap-5 lg:grid-cols-12">
                    {/* Left Panel: Biodata + Documents List + Score */}
                    <div className="space-y-5 lg:col-span-5">
                        {/* Biodata */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                            <div className="flex items-center justify-between">
                                <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                                    Biodata & Isian Formulir
                                </h2>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        setRevealSensitive((v) => !v)
                                    }
                                    className="h-7 text-xs"
                                >
                                    {revealSensitive ? (
                                        <>
                                            <EyeOff className="mr-1 size-3.5" />
                                            Sembunyikan NIK
                                        </>
                                    ) : (
                                        <>
                                            <Eye className="mr-1 size-3.5" />
                                            Tampilkan Data Sensitif
                                        </>
                                    )}
                                </Button>
                            </div>

                            <dl className="mt-4 space-y-2.5 text-sm">
                                {registration.answers.map((ans) => (
                                    <div
                                        key={ans.name}
                                        className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2 dark:border-border"
                                    >
                                        <dt className="text-xs text-slate-500">
                                            {ans.label}
                                        </dt>
                                        <dd className="text-right font-medium text-slate-900 dark:text-foreground">
                                            {(ans.is_sensitive &&
                                            !revealSensitive
                                                ? ans.masked
                                                : ans.value) || '-'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>

                        {/* Document List */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                                Berkas Unggahan ({registration.documents.length}
                                )
                            </h2>
                            <div className="mt-3 space-y-2">
                                {registration.documents.length > 0 ? (
                                    registration.documents.map((doc) => {
                                        const isSelected =
                                            activeDoc?.id === doc.id;
                                        return (
                                            <button
                                                key={doc.id}
                                                type="button"
                                                onClick={() => selectDoc(doc)}
                                                className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                                                    isSelected
                                                        ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-600/30 dark:bg-blue-500/15'
                                                        : 'border-slate-200/80 hover:bg-slate-50 dark:border-border dark:hover:bg-muted/40'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="truncate font-semibold text-slate-900 dark:text-foreground">
                                                        {doc.requirement_name}
                                                    </div>
                                                    <div className="truncate text-[11px] text-slate-500">
                                                        {doc.original_name}
                                                    </div>
                                                </div>
                                                <Badge
                                                    variant={
                                                        doc.status === 'valid'
                                                            ? 'default'
                                                            : doc.status ===
                                                                'revision_required'
                                                              ? 'destructive'
                                                              : 'secondary'
                                                    }
                                                    className={
                                                        doc.status === 'valid'
                                                            ? 'bg-emerald-600 text-white'
                                                            : ''
                                                    }
                                                >
                                                    {doc.status === 'valid'
                                                        ? 'Valid'
                                                        : doc.status ===
                                                            'revision_required'
                                                          ? 'Revisi'
                                                          : 'Pending'}
                                                </Badge>
                                            </button>
                                        );
                                    })
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        Belum ada berkas yang diunggah.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Interview Score & Notes */}
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                            <h2 className="text-sm font-bold text-slate-900 dark:text-foreground">
                                Nilai Tes / Wawancara
                            </h2>
                            <div className="mt-3 space-y-3">
                                <div className="space-y-1">
                                    <Label htmlFor="score" className="text-xs">
                                        Skor (0 – 100)
                                    </Label>
                                    <Input
                                        id="score"
                                        type="number"
                                        min={0}
                                        max={100}
                                        step="0.5"
                                        placeholder="Contoh: 88.5"
                                        value={score}
                                        onChange={(e) =>
                                            setScore(e.target.value)
                                        }
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label htmlFor="notes" className="text-xs">
                                        Catatan Pewawancara
                                    </Label>
                                    <textarea
                                        id="notes"
                                        rows={2}
                                        value={notes}
                                        onChange={(e) =>
                                            setNotes(e.target.value)
                                        }
                                        placeholder="Catatan hasil observasi/wawancara..."
                                        className="w-full rounded-lg border bg-background px-3 py-2 text-xs"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Panel: Split-Screen Document Viewer + 1-Click Actions */}
                    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-7 dark:border-border dark:bg-card">
                        {activeDoc ? (
                            <>
                                {/* Viewer Toolbar */}
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3">
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-900 dark:text-foreground">
                                            {activeDoc.requirement_name}
                                        </p>
                                        <p className="truncate text-xs text-slate-500">
                                            {activeDoc.original_name}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="size-8"
                                            onClick={() =>
                                                setZoom((z) =>
                                                    Math.max(
                                                        0.5,
                                                        Number(
                                                            (z - 0.25).toFixed(
                                                                2,
                                                            ),
                                                        ),
                                                    ),
                                                )
                                            }
                                        >
                                            <ZoomOut className="size-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="size-8"
                                            onClick={() =>
                                                setZoom((z) =>
                                                    Math.min(
                                                        2.5,
                                                        Number(
                                                            (z + 0.25).toFixed(
                                                                2,
                                                            ),
                                                        ),
                                                    ),
                                                )
                                            }
                                        >
                                            <ZoomIn className="size-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="size-8"
                                            onClick={() =>
                                                setRotation(
                                                    (r) => (r + 90) % 360,
                                                )
                                            }
                                        >
                                            <RotateCw className="size-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Preview Canvas */}
                                <div className="flex min-h-[380px] flex-1 items-center justify-center overflow-auto bg-slate-100/80 p-4 dark:bg-muted/30">
                                    {isImageName(activeDoc.original_name) ? (
                                        <img
                                            src={activeDoc.preview_url}
                                            alt={activeDoc.original_name}
                                            className="max-h-[55vh] rounded-lg object-contain shadow-sm transition-transform duration-200"
                                            style={{
                                                transform: `scale(${zoom}) rotate(${rotation}deg)`,
                                            }}
                                        />
                                    ) : (
                                        <iframe
                                            src={activeDoc.preview_url}
                                            title={activeDoc.original_name}
                                            className="h-[55vh] w-full rounded-lg border bg-white"
                                        />
                                    )}
                                </div>

                                {/* 1-Click Review Action Footer */}
                                <div className="space-y-3 border-t p-5">
                                    <div className="flex flex-wrap gap-1.5">
                                        {REVISION_PRESETS.map((preset) => (
                                            <button
                                                key={preset}
                                                type="button"
                                                onClick={() =>
                                                    setRevisionNote(preset)
                                                }
                                                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-border dark:bg-muted dark:text-muted-foreground"
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex flex-col gap-2 sm:flex-row">
                                        <Input
                                            placeholder="Catatan revisi (wajib jika meminta revisi)..."
                                            value={revisionNote}
                                            onChange={(e) =>
                                                setRevisionNote(e.target.value)
                                            }
                                            className="flex-1"
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            disabled={processing}
                                            onClick={() =>
                                                submitDocReview(
                                                    'revision_required',
                                                )
                                            }
                                        >
                                            Minta Revisi
                                        </Button>
                                        <Button
                                            type="button"
                                            className="bg-emerald-600 text-white hover:bg-emerald-700"
                                            disabled={processing}
                                            onClick={() =>
                                                submitDocReview('valid')
                                            }
                                        >
                                            <CheckCircle2 className="mr-1.5 size-4" />
                                            Valid
                                        </Button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 p-8 text-center text-slate-400">
                                <FileText className="size-10" />
                                <p className="text-sm font-medium text-slate-600">
                                    Belum ada berkas untuk ditampilkan
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

PanitiaReview.layout = {
    breadcrumbs: [
        { title: 'Antrean Verifikasi', href: '/panitia/dashboard' },
        { title: 'Split-Screen Reviewer', href: '/panitia/dashboard' },
    ],
};
