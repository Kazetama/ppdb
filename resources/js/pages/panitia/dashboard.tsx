import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileCheck2,
    QrCode,
    Search,
    UserCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

interface PanitiaStats {
    pending: number;
    revision: number;
    verified: number;
    attended: number;
}

interface QueueItem {
    id: number;
    registration_number: string | null;
    status: string;
    submitted_at: string | null;
    test_attended_at: string | null;
    reregistered_at: string | null;
    interview_score: number | null;
    user: { name: string; email: string };
    track: { name: string; code: string } | null;
    major: { name: string; code: string } | null;
    docs_total: number;
    docs_valid: number;
    docs_revision: number;
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'CS';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function statusPill(status: string): {
    label: string;
    cls: string;
    dot: string;
} {
    switch (status) {
        case 'submitted':
            return {
                label: 'Perlu Dicek',
                cls: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
                dot: 'bg-amber-500',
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
                label: 'Diterima',
                cls: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
                dot: 'bg-blue-500',
            };
        default:
            return {
                label: status,
                cls: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-border dark:bg-muted',
                dot: 'bg-slate-400',
            };
    }
}

export default function PanitiaDashboard({
    stats,
    registrations,
}: {
    stats: PanitiaStats;
    registrations: QueueItem[];
}) {
    const [filter, setFilter] = useState<
        'all' | 'submitted' | 'revision_required' | 'verified'
    >('all');
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return registrations.filter((item) => {
            if (filter === 'verified') {
                if (item.status !== 'verified' && item.status !== 'accepted') {
                    return false;
                }
            } else if (filter !== 'all' && item.status !== filter) {
                return false;
            }

            if (!q) {
                return true;
            }

            return (
                item.user.name.toLowerCase().includes(q) ||
                item.user.email.toLowerCase().includes(q) ||
                (item.registration_number ?? '').toLowerCase().includes(q) ||
                (item.track?.code ?? '').toLowerCase().includes(q)
            );
        });
    }, [registrations, filter, search]);

    return (
        <>
            <Head title="Dashboard Panitia PPDB" />

            <div className="flex flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 sm:p-6 dark:bg-background">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                            Command Center Panitia
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-muted-foreground">
                            Periksa berkas pendaftar dengan split-screen
                            reviewer, catat kehadiran QR, dan input nilai.
                        </p>
                    </div>
                    <Button
                        className="bg-slate-900 text-white shadow-xs hover:bg-slate-800 dark:bg-white dark:text-slate-900"
                        asChild
                    >
                        <Link href="/panitia/scanner">
                            <QrCode className="mr-2 size-4" />
                            Buka Smart QR Scanner
                        </Link>
                    </Button>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Antrean Menunggu
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400">
                                <Clock className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold text-slate-900 tabular-nums dark:text-foreground">
                            {stats.pending}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Siap diperiksa verifikator
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Menunggu Revisi
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-400">
                                <AlertTriangle className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold text-slate-900 tabular-nums dark:text-foreground">
                            {stats.revision}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Menunggu perbaikan dari siswa
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Terverifikasi
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400">
                                <CheckCircle2 className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold text-slate-900 tabular-nums dark:text-foreground">
                            {stats.verified}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Berkas valid & siap seleksi
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Hadir Tes (QR)
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-400">
                                <UserCheck className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold text-slate-900 tabular-nums dark:text-foreground">
                            {stats.attended}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Tercatat lewat QR check-in
                        </p>
                    </div>
                </div>

                {/* Applicant Verification Queue */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-border dark:bg-card">
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                        <div>
                            <h2 className="text-base font-bold text-slate-900 dark:text-foreground">
                                Antrean Verifikasi Pendaftar ({filtered.length})
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-muted-foreground">
                                Klik peserta untuk membuka Split-Screen Document
                                Reviewer.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <ToggleGroup
                                type="single"
                                value={filter}
                                onValueChange={(v) => {
                                    if (
                                        v === 'all' ||
                                        v === 'submitted' ||
                                        v === 'revision_required' ||
                                        v === 'verified'
                                    ) {
                                        setFilter(v);
                                    }
                                }}
                                className="rounded-xl border bg-slate-50 p-1 dark:bg-muted/40"
                            >
                                <ToggleGroupItem
                                    value="all"
                                    className="rounded-lg px-2.5 text-xs"
                                >
                                    Semua
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="submitted"
                                    className="rounded-lg px-2.5 text-xs"
                                >
                                    Perlu Dicek
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="revision_required"
                                    className="rounded-lg px-2.5 text-xs"
                                >
                                    Revisi
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="verified"
                                    className="rounded-lg px-2.5 text-xs"
                                >
                                    Valid
                                </ToggleGroupItem>
                            </ToggleGroup>

                            <div className="relative w-full sm:w-64">
                                <Search className="absolute top-2.5 left-3 size-4 text-slate-400" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama / No. PPDB..."
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </div>

                    {filtered.length > 0 ? (
                        <div className="mt-5 divide-y divide-slate-100 dark:divide-border">
                            {filtered.map((item) => {
                                const pill = statusPill(item.status);
                                return (
                                    <Link
                                        key={item.id}
                                        href={`/panitia/review/${item.id}`}
                                        className="group -mx-2 flex flex-col justify-between gap-3 rounded-xl px-3 py-3.5 transition hover:bg-slate-50 sm:flex-row sm:items-center dark:hover:bg-muted/50"
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                                                {getInitials(item.user.name)}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700 dark:text-foreground dark:group-hover:text-blue-400">
                                                    {item.user.name}
                                                </div>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-slate-500">
                                                    <span>
                                                        {item.registration_number ??
                                                            '-'}
                                                    </span>
                                                    {item.track && (
                                                        <>
                                                            <span className="text-slate-300">
                                                                ·
                                                            </span>
                                                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-muted dark:text-muted-foreground">
                                                                {
                                                                    item.track
                                                                        .code
                                                                }
                                                            </span>
                                                        </>
                                                    )}
                                                    {item.major && (
                                                        <>
                                                            <span className="text-slate-300">
                                                                ·
                                                            </span>
                                                            <span>
                                                                {
                                                                    item.major
                                                                        .code
                                                                }
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 tabular-nums dark:border-border dark:bg-muted dark:text-muted-foreground">
                                                <FileCheck2 className="size-3.5 text-emerald-600" />
                                                {item.docs_valid}/
                                                {item.docs_total} Valid
                                            </span>

                                            {item.interview_score !== null && (
                                                <span className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 tabular-nums dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
                                                    Nilai:{' '}
                                                    {item.interview_score}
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

                                            <ChevronRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600" />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-6 rounded-xl border border-dashed py-12 text-center text-sm text-slate-500">
                            Tidak ada pendaftar pada filter ini.
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

PanitiaDashboard.layout = {
    breadcrumbs: [{ title: 'Antrean Verifikasi', href: '/panitia/dashboard' }],
};
