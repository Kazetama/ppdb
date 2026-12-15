import { Head, Link } from '@inertiajs/react';
import {
    Award,
    Building2,
    CalendarClock,
    CheckCircle2,
    ChevronRight,
    Compass,
    FileCheck2,
    HeartHandshake,
    MapPin,
    Settings2,
    ShieldCheck,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface AdminStats {
    active_wave: string | null;
    active_wave_end_date?: string | null;
    total_registrations: number;
    today_registrations?: number;
    submitted_registrations: number;
    verified_registrations: number;
    draft_registrations: number;
    tracks: number;
    majors: number;
    documents: number;
    form_fields: number;
    sensitive_fields: number;
}

interface TrackStat {
    id: number;
    name: string;
    code: string;
    quota: number;
    count: number;
}

interface RecentReg {
    id: number;
    registration_number: string | null;
    status: string;
    created_at?: string;
    user: { name: string; email?: string };
    track?: { name?: string; code: string } | null;
    major?: { name?: string } | null;
}

const TRACK_PALETTE = [
    {
        bar: 'bg-amber-500',
        softBg: 'bg-amber-50 dark:bg-amber-500/10',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200/80 dark:border-amber-500/20',
        dot: 'bg-amber-500',
        icon: HeartHandshake,
    },
    {
        bar: 'bg-blue-600',
        softBg: 'bg-blue-50 dark:bg-blue-500/10',
        text: 'text-blue-700 dark:text-blue-300',
        border: 'border-blue-200/80 dark:border-blue-500/20',
        dot: 'bg-blue-600',
        icon: Award,
    },
    {
        bar: 'bg-violet-600',
        softBg: 'bg-violet-50 dark:bg-violet-500/10',
        text: 'text-violet-700 dark:text-violet-300',
        border: 'border-violet-200/80 dark:border-violet-500/20',
        dot: 'bg-violet-600',
        icon: Compass,
    },
    {
        bar: 'bg-emerald-600',
        softBg: 'bg-emerald-50 dark:bg-emerald-500/10',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200/80 dark:border-emerald-500/20',
        dot: 'bg-emerald-600',
        icon: MapPin,
    },
];

const AVATAR_TONES = [
    'bg-blue-100 text-blue-700 ring-blue-200/70 dark:bg-blue-500/20 dark:text-blue-300',
    'bg-emerald-100 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-500/20 dark:text-emerald-300',
    'bg-violet-100 text-violet-700 ring-violet-200/70 dark:bg-violet-500/20 dark:text-violet-300',
    'bg-amber-100 text-amber-700 ring-amber-200/70 dark:bg-amber-500/20 dark:text-amber-300',
];

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'PP';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatShortDate(value: string | null | undefined): string | null {
    if (!value) {
        return null;
    }
    const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }
    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
    });
}

function getStatusBadgeStyle(status: string): {
    label: string;
    classes: string;
    dot: string;
} {
    switch (status.toLowerCase()) {
        case 'submitted':
            return {
                label: 'Submitted',
                classes:
                    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
                dot: 'bg-emerald-500',
            };
        case 'verified':
            return {
                label: 'Terverifikasi',
                classes:
                    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300',
                dot: 'bg-blue-500',
            };
        case 'accepted':
            return {
                label: 'Diterima',
                classes:
                    'border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300',
                dot: 'bg-teal-500',
            };
        case 'revision_required':
            return {
                label: 'Revisi',
                classes:
                    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
                dot: 'bg-rose-500',
            };
        case 'rejected':
            return {
                label: 'Ditolak',
                classes:
                    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300',
                dot: 'bg-rose-500',
            };
        default:
            return {
                label: 'Draft',
                classes:
                    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300',
                dot: 'bg-amber-500',
            };
    }
}

export default function AdminDashboard({
    stats,
    trackStats,
    recentRegistrations,
}: {
    stats: AdminStats;
    trackStats: TrackStat[];
    recentRegistrations: RecentReg[];
}) {
    const [selectedReg, setSelectedReg] = useState<RecentReg | null>(null);

    const totalQuota = trackStats.reduce((sum, t) => sum + t.quota, 0);
    const totalFilled = trackStats.reduce((sum, t) => sum + t.count, 0);
    const remainingSeats = Math.max(0, totalQuota - totalFilled);
    const overallFillPct =
        totalQuota > 0
            ? Math.min(100, Math.round((totalFilled / totalQuota) * 100))
            : 0;
    const verifiedPct =
        stats.total_registrations > 0
            ? Math.round(
                  (stats.verified_registrations / stats.total_registrations) *
                      100,
              )
            : 0;
    const waveEndFormatted = formatShortDate(stats.active_wave_end_date);
    const todayCount = stats.today_registrations ?? 0;

    return (
        <>
            <Head title="Overview PPDB" />

            <div className="flex flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 sm:p-6 dark:bg-background">
                {/* Header & Action Hierarchy */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                                Overview PPDB
                            </h1>
                            {stats.active_wave && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    <span className="relative flex size-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                                        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                                    </span>
                                    {stats.active_wave} Berlangsung
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-muted-foreground">
                            Pantau pendaftar real-time, distribusi kuota per
                            jalur, dan kesiapan sistem admisi.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-100/80 dark:border-border dark:bg-card dark:text-foreground"
                            asChild
                        >
                            <Link href="/admin/facilities">
                                <Building2 className="mr-1.5 size-4 text-slate-500" />
                                Fasilitas
                            </Link>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:bg-slate-100/80 dark:border-border dark:bg-card dark:text-foreground"
                            asChild
                        >
                            <Link href="/admin/fee-plans">
                                <Wallet className="mr-1.5 size-4 text-slate-500" />
                                Biaya & Beasiswa
                            </Link>
                        </Button>
                        <Button
                            size="sm"
                            className="bg-slate-900 text-white shadow-xs hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
                            asChild
                        >
                            <Link href="/admin/master">
                                <Settings2 className="mr-1.5 size-4" />
                                Pengaturan PPDB
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* 4 Elevated SaaS KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {/* KPI 1: Total Pendaftar */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/80 hover:shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-start justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-muted-foreground">
                                Total Pendaftar
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/20">
                                <Users className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-foreground">
                                {stats.total_registrations}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-muted-foreground">
                                siswa
                            </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-border">
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700 tabular-nums dark:bg-emerald-500/15 dark:text-emerald-300">
                                <TrendingUp className="size-3" />+{todayCount}{' '}
                                hari ini
                            </span>
                            <span className="text-slate-500 tabular-nums dark:text-muted-foreground">
                                {stats.submitted_registrations} dikirim ·{' '}
                                {stats.draft_registrations} draft
                            </span>
                        </div>
                    </div>

                    {/* KPI 2: Terverifikasi */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/80 hover:shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-start justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-muted-foreground">
                                Terverifikasi
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/20">
                                <CheckCircle2 className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-foreground">
                                {stats.verified_registrations}
                            </span>
                            <span className="text-xs font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                                ({verifiedPct}%)
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-border dark:text-muted-foreground">
                            <span>Target kuota sekolah</span>
                            <span className="font-semibold text-slate-700 tabular-nums dark:text-foreground">
                                {totalQuota} kursi
                            </span>
                        </div>
                    </div>

                    {/* KPI 3: Gelombang Aktif */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/80 hover:shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-start justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-muted-foreground">
                                Gelombang Aktif
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:ring-amber-500/20">
                                <CalendarClock className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 truncate text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                            {stats.active_wave ?? 'Belum Aktif'}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs dark:border-border">
                            <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-300">
                                <span className="size-1.5 rounded-full bg-amber-500" />
                                {waveEndFormatted
                                    ? `Aktif hingga ${waveEndFormatted}`
                                    : `${stats.tracks} Jalur`}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 tabular-nums dark:text-muted-foreground">
                                {stats.majors} Jurusan
                            </span>
                        </div>
                    </div>

                    {/* KPI 4: Form & Keamanan */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/80 hover:shadow-sm dark:border-border dark:bg-card">
                        <div className="flex items-start justify-between">
                            <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-muted-foreground">
                                Form & Keamanan
                            </span>
                            <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 dark:ring-indigo-500/20">
                                <ShieldCheck className="size-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-foreground">
                                {stats.form_fields}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-muted-foreground">
                                field aktif
                            </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-border">
                            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                Enkripsi AES-256 Aktif
                            </span>
                            <span className="text-slate-500 tabular-nums dark:text-muted-foreground">
                                {stats.sensitive_fields} sensitif
                            </span>
                        </div>
                    </div>
                </div>

                {/* Main 2-Column SaaS Analytics & Activity Grid */}
                <div className="grid flex-1 gap-5 lg:grid-cols-12">
                    {/* Left Column: Pendaftar vs Kuota per Jalur */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7 dark:border-border dark:bg-card">
                        <div>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-foreground">
                                        Pendaftar vs Kuota per Jalur
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-muted-foreground">
                                        Distribusi pengisian kursi real-time
                                        dibandingkan daya tampung tiap jalur.
                                    </p>
                                </div>
                                <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 tabular-nums dark:border-border dark:bg-muted dark:text-foreground">
                                    Sisa {remainingSeats} Kursi
                                </span>
                            </div>

                            {/* Visual Combined Stacked Quota Summary Bar */}
                            <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-border dark:bg-muted/40">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl font-bold text-slate-900 tabular-nums dark:text-foreground">
                                            {totalFilled}
                                        </span>
                                        <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-muted-foreground">
                                            / {totalQuota} total kuota terisi (
                                            {overallFillPct}%)
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-muted-foreground">
                                        {trackStats.map((track, idx) => {
                                            const tone =
                                                TRACK_PALETTE[
                                                    idx % TRACK_PALETTE.length
                                                ];
                                            return (
                                                <span
                                                    key={track.id}
                                                    className="inline-flex items-center gap-1.5"
                                                >
                                                    <span
                                                        className={`size-2 rounded-full ${tone.dot}`}
                                                    />
                                                    {track.code}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-muted">
                                    {trackStats.map((track, idx) => {
                                        const tone =
                                            TRACK_PALETTE[
                                                idx % TRACK_PALETTE.length
                                            ];
                                        const share =
                                            totalQuota > 0 && track.count > 0
                                                ? Math.max(
                                                      2,
                                                      (track.count /
                                                          totalQuota) *
                                                          100,
                                                  )
                                                : 0;
                                        if (share === 0) {
                                            return null;
                                        }
                                        return (
                                            <div
                                                key={track.id}
                                                className={`${tone.bar} h-full border-r border-white/60 transition-all duration-500 last:border-r-0`}
                                                style={{ width: `${share}%` }}
                                                title={`${track.name}: ${track.count} pendaftar`}
                                            />
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Individual Distinct-Color Track Progress Bars */}
                            <div className="mt-5 space-y-4">
                                {trackStats.map((track, idx) => {
                                    const tone =
                                        TRACK_PALETTE[
                                            idx % TRACK_PALETTE.length
                                        ];
                                    const Icon = tone.icon;
                                    const pct =
                                        track.quota > 0
                                            ? Math.min(
                                                  100,
                                                  Math.round(
                                                      (track.count /
                                                          track.quota) *
                                                          100,
                                                  ),
                                              )
                                            : 0;

                                    return (
                                        <div
                                            key={track.id}
                                            className="space-y-2"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-sm">
                                                <div className="flex min-w-0 items-center gap-2.5">
                                                    <span
                                                        className={`flex size-7 shrink-0 items-center justify-center rounded-lg border ${tone.softBg} ${tone.text} ${tone.border}`}
                                                    >
                                                        <Icon className="size-3.5" />
                                                    </span>
                                                    <span className="truncate font-semibold text-slate-800 dark:text-foreground">
                                                        {track.name}
                                                    </span>
                                                    <span
                                                        className={`hidden rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:inline-block ${tone.softBg} ${tone.text} ${tone.border}`}
                                                    >
                                                        {track.code}
                                                    </span>
                                                </div>
                                                <div className="shrink-0 text-right tabular-nums">
                                                    <span className="font-bold text-slate-900 dark:text-foreground">
                                                        {track.count}
                                                    </span>
                                                    <span className="text-xs text-slate-400">
                                                        {' '}
                                                        / {track.quota}
                                                    </span>
                                                    <span className="ml-2 inline-block w-10 text-right text-xs font-semibold text-slate-600 dark:text-muted-foreground">
                                                        {pct}%
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-muted">
                                                <div
                                                    className={`h-full rounded-full ${tone.bar} transition-all duration-500`}
                                                    style={{
                                                        width: `${Math.max(pct, track.count > 0 ? 3 : 0)}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-border dark:text-muted-foreground">
                            <span>
                                Data kuota sinkron dengan Master Jalur PPDB
                            </span>
                            <Link
                                href="/admin/master"
                                className="font-semibold text-slate-900 hover:underline dark:text-foreground"
                            >
                                Sesuaikan Kuota →
                            </Link>
                        </div>
                    </div>

                    {/* Right Column: Interactive Recent Applicants List */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5 dark:border-border dark:bg-card">
                        <div>
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-foreground">
                                        Pendaftar Terbaru
                                    </h2>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-muted-foreground">
                                        Aktivitas pendaftaran terakhir yang
                                        masuk ke sistem.
                                    </p>
                                </div>
                                <Link
                                    href="/admin/announcements"
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline dark:text-blue-400"
                                >
                                    Lihat semua
                                </Link>
                            </div>

                            {recentRegistrations.length > 0 ? (
                                <div className="mt-4 divide-y divide-slate-100 dark:divide-border">
                                    {recentRegistrations.map((reg, idx) => {
                                        const badge = getStatusBadgeStyle(
                                            reg.status,
                                        );
                                        const avatarTone =
                                            AVATAR_TONES[
                                                idx % AVATAR_TONES.length
                                            ];

                                        return (
                                            <button
                                                key={reg.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedReg(reg)
                                                }
                                                className="group -mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-muted/50"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <span
                                                        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${avatarTone}`}
                                                    >
                                                        {getInitials(
                                                            reg.user.name,
                                                        )}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-700 dark:text-foreground dark:group-hover:text-blue-400">
                                                            {reg.user.name}
                                                        </div>
                                                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-muted-foreground">
                                                            <span>
                                                                {reg.registration_number ??
                                                                    'BELUM-KIRIM'}
                                                            </span>
                                                            {reg.track
                                                                ?.code && (
                                                                <>
                                                                    <span className="text-slate-300">
                                                                        ·
                                                                    </span>
                                                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-muted dark:text-muted-foreground">
                                                                        {
                                                                            reg
                                                                                .track
                                                                                .code
                                                                        }
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                                                    >
                                                        <span
                                                            className={`size-1.5 rounded-full ${badge.dot}`}
                                                        />
                                                        {badge.label}
                                                    </span>
                                                    <ChevronRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-600 dark:text-muted-foreground" />
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-border">
                                    <Users className="size-8 text-slate-300" />
                                    <p className="mt-2 text-sm font-medium text-slate-600 dark:text-muted-foreground">
                                        Belum ada pendaftar masuk
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        Pendaftar baru akan muncul secara
                                        otomatis di sini.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Compact System Readiness Footer */}
                        <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/90 px-3.5 py-2.5 text-xs dark:border-border dark:bg-muted/40">
                            <div className="flex items-center gap-2 text-slate-600 dark:text-muted-foreground">
                                <FileCheck2 className="size-4 text-emerald-600" />
                                <span>
                                    <strong className="text-slate-900 dark:text-foreground">
                                        {stats.documents} dokumen
                                    </strong>{' '}
                                    syarat aktif
                                </span>
                            </div>
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                Sistem Optimal
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Applicant Detail Dialog */}
            <Dialog
                open={selectedReg !== null}
                onOpenChange={(open) => !open && setSelectedReg(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{selectedReg?.user.name}</DialogTitle>
                        <DialogDescription>
                            {selectedReg?.user.email ??
                                'Ringkasan status pendaftaran peserta.'}
                        </DialogDescription>
                    </DialogHeader>
                    {selectedReg && (
                        <div className="space-y-4 text-sm">
                            <div className="grid grid-cols-2 gap-3 rounded-xl border bg-slate-50 p-4 dark:bg-muted/40">
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        No. Pendaftaran
                                    </div>
                                    <div className="mt-0.5 font-mono font-semibold">
                                        {selectedReg.registration_number ??
                                            'Draft'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        Status
                                    </div>
                                    <div className="mt-0.5 font-semibold uppercase">
                                        {selectedReg.status}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        Jalur
                                    </div>
                                    <div className="mt-0.5 font-medium">
                                        {selectedReg.track?.name ??
                                            selectedReg.track?.code ??
                                            '-'}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">
                                        Jurusan
                                    </div>
                                    <div className="mt-0.5 font-medium">
                                        {selectedReg.major?.name ?? '-'}
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setSelectedReg(null)}
                                >
                                    Tutup
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href="/admin/announcements">
                                        Kelola Status di Seleksi
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Overview PPDB', href: '/admin/dashboard' }],
};
