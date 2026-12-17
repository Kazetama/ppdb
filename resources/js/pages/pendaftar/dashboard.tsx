import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileCheck2,
    PartyPopper,
    QrCode,
    ShieldCheck,
    UserCheck,
    XCircle,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface Registration {
    id: number;
    registration_number: string | null;
    status: string;
    current_step: number;
    submitted_at?: string | null;
    verified_at?: string | null;
    verifier_name?: string | null;
    test_attended_at?: string | null;
    reregistered_at?: string | null;
    interview_notes?: string | null;
    wave?: { name: string; academic_year: string } | null;
    track?: { name: string; code: string } | null;
    major?: { name: string; code: string } | null;
    documents: Array<{
        id: number;
        status: string;
        revision_note?: string | null;
        requirement?: { name: string; code: string } | null;
    }>;
}

const timelineSteps = [
    { key: 'draft', label: 'Isi Formulir', desc: 'Biodata, jalur & berkas' },
    { key: 'submitted', label: 'Pemeriksaan', desc: 'Cek berkas oleh panitia' },
    { key: 'verified', label: 'Terverifikasi', desc: 'Siap tes & wawancara' },
    { key: 'accepted', label: 'Pengumuman', desc: 'Hasil akhir seleksi' },
];

function getStatusPill(status: string): {
    label: string;
    cls: string;
    dot: string;
} {
    switch (status) {
        case 'submitted':
            return {
                label: 'Menunggu Verifikasi',
                cls: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
                dot: 'bg-blue-500',
            };
        case 'revision_required':
            return {
                label: 'Perlu Revisi',
                cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
                dot: 'bg-rose-500',
            };
        case 'verified':
            return {
                label: 'Terverifikasi',
                cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
                dot: 'bg-emerald-500',
            };
        case 'accepted':
            return {
                label: 'Diterima (Lulus)',
                cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
                dot: 'bg-emerald-500',
            };
        case 'rejected':
            return {
                label: 'Belum Diterima',
                cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
                dot: 'bg-rose-500',
            };
        default:
            return {
                label: 'Draft',
                cls: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
                dot: 'bg-amber-500',
            };
    }
}

export default function PendaftarDashboard({
    registration,
    activeWave,
    requiredDocsCount,
    announcementPublished = false,
}: {
    registration: Registration | null;
    activeWave: {
        name: string;
        academic_year: string;
        end_date: string;
    } | null;
    requiredDocsCount: number;
    announcementPublished?: boolean;
}) {
    const step = registration?.current_step ?? 1;
    const status = registration?.status ?? 'draft';
    const docs = registration?.documents ?? [];
    const docsCount = docs.length;
    const validDocsCount = docs.filter((d) => d.status === 'valid').length;
    const revisionDocs = docs.filter((d) => d.status === 'revision_required');
    const needsRevision =
        status === 'revision_required' || revisionDocs.length > 0;
    const showFinalResult =
        announcementPublished &&
        (status === 'accepted' || status === 'rejected');
    const pill = getStatusPill(status);

    const statusIndex = showFinalResult
        ? 3
        : status === 'verified'
          ? 2
          : status === 'submitted' || status === 'revision_required'
            ? 1
            : 0;

    const overallProgress =
        status === 'draft'
            ? Math.min(75, step * 15)
            : status === 'revision_required'
              ? 65
              : statusIndex >= 3
                ? 100
                : statusIndex === 2
                  ? 90
                  : 80;

    const revisionTargetUrl =
        revisionDocs.length > 0
            ? '/pendaftar/wizard?step=4'
            : '/pendaftar/wizard?step=1';

    return (
        <>
            <Head title="Dashboard Calon Siswa" />
            <div className="flex flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 sm:p-6 dark:bg-background">
                {/* Hero Status Banner */}
                <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs md:flex-row md:items-center dark:border-border dark:bg-card">
                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:border-border dark:bg-muted dark:text-foreground">
                                {activeWave
                                    ? `${activeWave.name} · ${activeWave.academic_year}`
                                    : 'Portal Calon Siswa'}
                            </span>
                            {registration?.registration_number && (
                                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                                    {registration.registration_number}
                                </span>
                            )}
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${pill.cls}`}
                            >
                                <span
                                    className={`size-1.5 rounded-full ${pill.dot}`}
                                />
                                {pill.label}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                            Dashboard Calon Siswa
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-muted-foreground">
                            Pantau kelengkapan formulir, status verifikasi
                            berkas, kehadiran tes QR, dan pengumuman hasil
                            seleksi di satu tempat.
                        </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                            className="bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                            asChild
                        >
                            <Link
                                href={
                                    needsRevision
                                        ? revisionTargetUrl
                                        : '/pendaftar/wizard'
                                }
                            >
                                {needsRevision
                                    ? 'Perbaiki Revisi Sekarang'
                                    : status === 'draft'
                                      ? 'Lanjutkan Formulir'
                                      : 'Lihat Formulir'}
                                <ArrowRight className="ml-2 size-4" />
                            </Link>
                        </Button>
                        {registration?.registration_number && (
                            <Button
                                variant="outline"
                                className="bg-white dark:bg-card"
                                asChild
                            >
                                <Link href="/pendaftar/card">
                                    <QrCode className="mr-2 size-4" />
                                    Kartu QR
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* 1-Click Revision Alert (Document-specific OR General Panitia Revision) */}
                {needsRevision && (
                    <Alert
                        variant="destructive"
                        className="rounded-2xl border-rose-200 bg-rose-50/90 dark:bg-rose-500/10"
                    >
                        <AlertTriangle className="size-4" />
                        <AlertTitle className="font-bold">
                            Pendaftaran Memerlukan Perbaikan (Revisi 1-Klik)
                        </AlertTitle>
                        <AlertDescription className="mt-2 space-y-3">
                            {revisionDocs.length > 0 && (
                                <ul className="list-disc space-y-1 pl-4 text-xs">
                                    {revisionDocs.map((doc) => (
                                        <li key={doc.id}>
                                            <strong>
                                                {doc.requirement?.name ??
                                                    'Dokumen'}
                                            </strong>
                                            :{' '}
                                            {doc.revision_note ??
                                                'Mohon unggah ulang berkas yang jelas terbaca.'}
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {registration?.interview_notes && (
                                <p className="rounded-lg bg-white/70 px-3 py-2 text-xs text-rose-800 dark:bg-background/50 dark:text-rose-200">
                                    <strong>Catatan Panitia:</strong>{' '}
                                    {registration.interview_notes}
                                </p>
                            )}
                            <div>
                                <Button size="sm" variant="destructive" asChild>
                                    <Link href={revisionTargetUrl}>
                                        {revisionDocs.length > 0
                                            ? 'Unggah Ulang Berkas (Langsung ke Step 4) →'
                                            : 'Perbaiki Data Formulir Sekarang →'}
                                    </Link>
                                </Button>
                            </div>
                        </AlertDescription>
                    </Alert>
                )}

                {/* Official Announcement Result (only when Admin published) */}
                {showFinalResult && status === 'accepted' && (
                    <Alert className="rounded-2xl border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100">
                        <PartyPopper className="size-4 text-emerald-600" />
                        <AlertTitle className="font-bold">
                            Selamat! Anda Dinyatakan DITERIMA
                        </AlertTitle>
                        <AlertDescription className="mt-2 flex flex-wrap items-center justify-between gap-3">
                            <span>
                                Surat Keterangan Lulus Digital & Kartu QR Anda
                                sudah tersedia untuk proses daftar ulang di
                                sekolah.
                            </span>
                            <Button
                                size="sm"
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                                asChild
                            >
                                <Link href="/pendaftar/card">
                                    Buka Surat Kelulusan & QR →
                                </Link>
                            </Button>
                        </AlertDescription>
                    </Alert>
                )}

                {showFinalResult && status === 'rejected' && (
                    <Alert variant="destructive" className="rounded-2xl">
                        <XCircle className="size-4" />
                        <AlertTitle className="font-bold">
                            Mohon Maaf, Anda Belum Diterima
                        </AlertTitle>
                        <AlertDescription>
                            Terima kasih telah mengikuti proses seleksi PPDB.
                            Hubungi panitia sekolah jika memerlukan informasi
                            lebih lanjut.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Unified Timeline Tracker */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-border dark:bg-card">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-foreground">
                                Timeline Status Pendaftaran
                            </h2>
                            <p className="text-xs text-slate-500">
                                {status === 'verified' && !announcementPublished
                                    ? 'Berkas Anda sudah terverifikasi. Menunggu pengumuman resmi dari sekolah.'
                                    : 'Progres otomatis sinkron dengan pemeriksaan panitia.'}
                            </p>
                        </div>
                        <span className="text-sm font-bold text-blue-600 tabular-nums">
                            {overallProgress}%
                        </span>
                    </div>

                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-muted">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-all duration-500"
                            style={{ width: `${overallProgress}%` }}
                        />
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {timelineSteps.map((item, idx) => {
                            const done = idx <= statusIndex;
                            const isRevisionHere = idx === 1 && needsRevision;
                            return (
                                <div
                                    key={item.key}
                                    className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                                        isRevisionHere
                                            ? 'border-rose-300 bg-rose-50/70 dark:border-rose-500/40 dark:bg-rose-500/10'
                                            : done
                                              ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                                              : 'border-slate-200/70 bg-slate-50/60 text-slate-500 dark:border-border dark:bg-muted/20'
                                    }`}
                                >
                                    {isRevisionHere ? (
                                        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-600" />
                                    ) : done ? (
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                    ) : (
                                        <Clock className="mt-0.5 size-4 shrink-0 text-slate-400" />
                                    )}
                                    <div>
                                        <div className="text-sm font-semibold text-slate-900 dark:text-foreground">
                                            {isRevisionHere
                                                ? 'Perlu Revisi'
                                                : item.label}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-muted-foreground">
                                            {isRevisionHere
                                                ? 'Segera perbaiki berkas'
                                                : item.desc}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 4 Status Cards (Synced with Panitia Actions) */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                            <ShieldCheck className="size-4 text-blue-600" />
                            1. Biodata & Jalur
                        </div>
                        <div className="mt-3 space-y-1 text-xs text-slate-500">
                            <p>Posisi langkah: Step {step} dari 5</p>
                            <p>
                                Jalur:{' '}
                                <strong className="text-slate-900 dark:text-foreground">
                                    {registration?.track?.name ??
                                        'Belum dipilih'}
                                </strong>
                            </p>
                            <p>
                                Jurusan:{' '}
                                <strong className="text-slate-900 dark:text-foreground">
                                    {registration?.major?.name ??
                                        'Belum dipilih'}
                                </strong>
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                            <FileCheck2 className="size-4 text-emerald-600" />
                            2. Status Berkas
                        </div>
                        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                            <p>
                                Terunggah:{' '}
                                <strong className="text-slate-900 dark:text-foreground">
                                    {docsCount} / {requiredDocsCount} wajib
                                </strong>
                            </p>
                            <p>
                                Dinyatakan Valid:{' '}
                                <strong className="text-emerald-600">
                                    {validDocsCount} berkas
                                </strong>
                            </p>
                            <Link
                                href="/pendaftar/wizard?step=4"
                                className="inline-block font-semibold text-blue-600 hover:underline"
                            >
                                {needsRevision
                                    ? 'Perbaiki berkas →'
                                    : 'Kelola berkas →'}
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                            <UserCheck className="size-4 text-indigo-600" />
                            3. Kehadiran & Daftar Ulang
                        </div>
                        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                            <p>
                                Tes / Wawancara:{' '}
                                <strong
                                    className={
                                        registration?.test_attended_at
                                            ? 'text-emerald-600'
                                            : 'text-slate-700 dark:text-muted-foreground'
                                    }
                                >
                                    {registration?.test_attended_at
                                        ? 'Sudah Hadir ✓'
                                        : 'Belum Tercatat'}
                                </strong>
                            </p>
                            <p>
                                Daftar Ulang:{' '}
                                <strong
                                    className={
                                        registration?.reregistered_at
                                            ? 'text-emerald-600'
                                            : 'text-slate-700 dark:text-muted-foreground'
                                    }
                                >
                                    {registration?.reregistered_at
                                        ? 'Selesai ✓'
                                        : 'Belum'}
                                </strong>
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-foreground">
                            <ClipboardCheck className="size-4 text-amber-500" />
                            4. Kartu Peserta QR
                        </div>
                        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                            <p>
                                {registration?.registration_number
                                    ? 'Kartu QR aktif & siap ditunjukkan ke panitia.'
                                    : 'Terbit otomatis setelah formulir dikirim.'}
                            </p>
                            {registration?.registration_number && (
                                <Link
                                    href="/pendaftar/card"
                                    className="inline-block font-semibold text-blue-600 hover:underline"
                                >
                                    Buka Kartu QR →
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PendaftarDashboard.layout = {
    breadcrumbs: [
        { title: 'Dashboard Pendaftar', href: '/pendaftar/dashboard' },
    ],
};
