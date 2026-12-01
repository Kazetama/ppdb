import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    BellRing,
    Calculator,
    CalendarClock,
    CheckCircle2,
    ChevronDown,
    ClipboardCheck,
    FileCheck2,
    GraduationCap,
    HeartHandshake,
    Lock,
    MapPin,
    Megaphone,
    MessageCircle,
    Moon,
    QrCode,
    Search,
    ShieldCheck,
    Sparkles,
    Sun,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAppearance } from '@/hooks/use-appearance';
import { dashboard, login, register } from '@/routes';

interface CmsProps {
    school_name: string;
    hero_title: string;
    hero_subtitle: string;
    announcement_banner: string | null;
    whatsapp_helpdesk: string | null;
    school_address: string | null;
}

interface Wave {
    id: number;
    name: string;
    academic_year: string;
    start_date: string;
    end_date: string;
}

interface Track {
    id: number;
    name: string;
    code: string;
    quota: number;
    description: string | null;
}

interface Major {
    id: number;
    name: string;
    code: string;
    quota: number;
}

interface DocumentReq {
    id: number;
    ppdb_track_id: number | null;
    name: string;
    code: string;
    description: string | null;
    max_size_kb: number;
    allowed_mimes: string;
    is_required: boolean;
}

const pipelineStages = [
    {
        step: 1,
        label: 'Daftar Akun',
        progress: 20,
        badge: 'Langkah 1 dari 5',
        statusColor: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
        title: 'Onboarding Instan & Anti-Ribet',
        desc: 'Cukup buat akun sekali dalam 30 detik. Tidak perlu menghafal banyak formulir di awal.',
        waPreview:
            'Halo Siswa! Akun PPDB Anda aktif. Silakan lanjut lengkapi biodata di portal.',
    },
    {
        step: 2,
        label: 'Form Auto-Save',
        progress: 40,
        badge: 'Langkah 2 dari 5',
        statusColor: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
        title: 'Isi Biodata & Pilih Jalur',
        desc: 'Setiap isian otomatis tersimpan. Anda bisa berhenti kapan saja dan lanjut dari HP atau laptop.',
        waPreview:
            'Progres formulir Anda 40% tersimpan aman. NIK terenkripsi dengan standar AES-256.',
    },
    {
        step: 3,
        label: 'Smart Upload',
        progress: 65,
        badge: 'Langkah 3 dari 5',
        statusColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
        title: 'Kompresi Otomatis & Kartu QR',
        desc: 'Foto berkas 8 MB dari kamera HP langsung dikompres ringan dan Kartu Peserta QR langsung terbit.',
        waPreview:
            'Pendaftaran #PPDB-2026-0142 terkirim! Unduh Kartu Peserta QR Anda melalui tautan berikut.',
    },
    {
        step: 4,
        label: 'Verifikasi',
        progress: 85,
        badge: 'Langkah 4 dari 5',
        statusColor: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
        title: 'Cek Berkas & Revisi 1-Klik',
        desc: 'Panitia memeriksa berkas secara real-time. Jika ada foto buram, cukup ganti 1 file saja.',
        waPreview:
            'Selamat! Seluruh berkas pendaftaran Anda telah TERVERIFIKASI oleh panitia.',
    },
    {
        step: 5,
        label: 'Pengumuman',
        progress: 100,
        badge: 'Langkah 5 dari 5',
        statusColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
        title: 'Surat Lulus Digital Ber-QR',
        desc: 'Hasil seleksi diumumkan transparan lengkap dengan Surat Keterangan Lulus resmi ber-QR Code.',
        waPreview:
            'SELAMAT! Ananda dinyatakan DITERIMA. Cek Surat Kelulusan & jadwal daftar ulang.',
    },
];

const defaultChecklist = [
    {
        id: 101,
        name: 'Kartu Keluarga (KK)',
        code: 'KK',
        allowed_mimes: 'pdf,jpg,png',
        max_size_kb: 2048,
        is_required: true,
    },
    {
        id: 102,
        name: 'Akta Kelahiran Calon Siswa',
        code: 'AKTA',
        allowed_mimes: 'pdf,jpg,png',
        max_size_kb: 2048,
        is_required: true,
    },
    {
        id: 103,
        name: 'Rapor Semester Terakhir / SKL',
        code: 'RAPOR',
        allowed_mimes: 'pdf',
        max_size_kb: 4096,
        is_required: true,
    },
    {
        id: 104,
        name: 'Pas Foto Terbaru Berwarna',
        code: 'FOTO',
        allowed_mimes: 'jpg,jpeg,png',
        max_size_kb: 1024,
        is_required: true,
    },
];

const faqs = [
    {
        q: 'Apakah data sensitif seperti NIK / No. KTP & NISN aman?',
        a: 'Sangat aman. Setiap field sensitif dienkripsi AES-256-CBC di database dan menggunakan blind index HMAC-SHA256 sehingga kebocoran teks biasa dapat dicegah.',
    },
    {
        q: 'Bagaimana cara mengecek jalur pendaftaran yang paling cocok?',
        a: 'Gunakan fitur Kalkulator Rekomendasi Jalur di halaman ini. Cukup masukkan perkiraan jarak rumah, rata-rata nilai rapor, serta status prestasi/afirmasi.',
    },
    {
        q: 'Jika salah upload 1 dokumen, apakah harus mengulang semua form?',
        a: 'Tidak perlu. Panitia akan mengirimkan catatan revisi spesifik dan Anda cukup mengunggah ulang 1 dokumen tersebut melalui tautan 1-klik.',
    },
    {
        q: 'Apakah portal PPDB bisa diakses lewat smartphone orang tua?',
        a: 'Ya, seluruh halaman didesain mobile-first dengan kompresi gambar otomatis di browser agar hemat kuota dan anti-error saat upload dari kamera HP.',
    },
];

function useCountdown(targetDate: string | null | undefined) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!targetDate) {
            return;
        }
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, [targetDate]);

    if (!targetDate) {
        return null;
    }

    const dateOnly = targetDate.slice(0, 10);
    const endMs = new Date(`${dateOnly}T23:59:59`).getTime();
    if (Number.isNaN(endMs)) {
        return null;
    }
    const diff = Math.max(0, endMs - now);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return { days, hours, minutes, seconds, expired: diff === 0 };
}

export default function Welcome({
    cms,
    activeWave,
    tracks,
    majors,
    documents,
}: {
    cms: CmsProps;
    activeWave: Wave | null;
    tracks: Track[];
    majors: Major[];
    documents: DocumentReq[];
}) {
    const { auth } = usePage<{ auth: { user: unknown } }>().props;
    const { resolvedAppearance, updateAppearance } = useAppearance();

    // Interactive state
    const [activeStageIdx, setActiveStageIdx] = useState(0);
    const [discoveryTab, setDiscoveryTab] = useState<'simulator' | 'checklist'>(
        'simulator',
    );
    const [distanceKm, setDistanceKm] = useState<number>(1.8);
    const [reportScore, setReportScore] = useState<number>(88);
    const [hasAchievement, setHasAchievement] = useState<boolean>(false);
    const [hasAffirmation, setHasAffirmation] = useState<boolean>(false);
    const [checkedDocs, setCheckedDocs] = useState<number[]>([]);
    const [trackQuery, setTrackQuery] = useState('');
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [waName, setWaName] = useState('');
    const [waTopic, setWaTopic] = useState('Cara Pendaftaran & Syarat Berkas');

    const countdown = useCountdown(activeWave?.end_date);
    const currentStage = pipelineStages[activeStageIdx];

    const checklistItems = documents.length > 0 ? documents : defaultChecklist;
    const checklistProgress = Math.round(
        (checkedDocs.length / checklistItems.length) * 100,
    );

    const totalQuota = useMemo(
        () => tracks.reduce((sum, item) => sum + item.quota, 0),
        [tracks],
    );

    const filteredTracks = useMemo(() => {
        const q = trackQuery.trim().toLowerCase();
        if (!q) {
            return tracks;
        }
        return tracks.filter(
            (t) =>
                t.name.toLowerCase().includes(q) ||
                t.code.toLowerCase().includes(q) ||
                (t.description ?? '').toLowerCase().includes(q),
        );
    }, [tracks, trackQuery]);

    const recommendation = useMemo(() => {
        if (hasAffirmation) {
            return {
                title: 'Jalur Afirmasi / KIP',
                score: 96,
                reason: 'Anda memiliki kartu program bantuan pemerintah sehingga diprioritaskan pada kuota afirmasi.',
                badge: 'Prioritas Tinggi',
            };
        }
        if (hasAchievement || reportScore >= 90) {
            return {
                title: 'Jalur Prestasi Akademik / Non-Akademik',
                score: Math.min(
                    98,
                    Math.round(reportScore * 0.9 + (hasAchievement ? 10 : 0)),
                ),
                reason: 'Nilai rapor tinggi dan/atau kepemilikan piagam lomba memberi peluang sangat kuat di jalur prestasi.',
                badge: 'Rekomendasi Utama',
            };
        }
        if (distanceKm <= 3) {
            return {
                title: 'Jalur Zonasi / Domisili',
                score: Math.max(75, Math.round(98 - distanceKm * 6)),
                reason: `Jarak domisili ${distanceKm} km tergolong dekat dengan sekolah dan sangat kompetitif di jalur zonasi.`,
                badge: 'Peluang Besar',
            };
        }
        return {
            title: 'Jalur Reguler / Seleksi Umum',
            score: Math.max(68, Math.round(reportScore * 0.85)),
            reason: 'Jarak cukup jauh dari radius zonasi; jalur reguler atau tes seleksi menjadi opsi paling realistis.',
            badge: 'Alternatif Terbaik',
        };
    }, [distanceKm, reportScore, hasAchievement, hasAffirmation]);

    const toggleDocCheck = (id: number) => {
        setCheckedDocs((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id],
        );
    };

    const waHref = useMemo(() => {
        const phone = (cms.whatsapp_helpdesk ?? '').replace(/\D/g, '');
        if (!phone) {
            return null;
        }
        const message = encodeURIComponent(
            `Halo Panitia PPDB ${cms.school_name}, saya ${waName || 'Calon Pendaftar'} ingin bertanya mengenai: ${waTopic}.`,
        );
        return `https://wa.me/${phone}?text=${message}`;
    }, [cms.whatsapp_helpdesk, cms.school_name, waName, waTopic]);

    return (
        <>
            <Head title={`${cms.school_name} — Portal PPDB Interaktif`} />

            <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
                {/* Ambient non-monotonous backdrop */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(16,185,129,0.16),transparent),radial-gradient(ellipse_50%_50%_at_85%_15%,rgba(14,165,233,0.14),transparent)] dark:bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(16,185,129,0.22),transparent),radial-gradient(ellipse_50%_50%_at_85%_15%,rgba(56,189,248,0.16),transparent)]"
                />

                {/* Glassmorphic Sticky Header */}
                <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <Link
                            href="/"
                            className="flex items-center gap-3 font-semibold tracking-tight"
                        >
                            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                                <GraduationCap className="size-5" />
                            </div>
                            <div className="leading-tight">
                                <span className="block text-sm font-bold sm:text-base">
                                    {cms.school_name}
                                </span>
                                <span className="hidden text-[11px] font-normal text-muted-foreground sm:block">
                                    Portal Admisi Digital Terintegrasi
                                </span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
                            <a
                                href="#alur"
                                className="transition hover:text-foreground"
                            >
                                Alur & Tracking
                            </a>
                            <a
                                href="#eksplorasi"
                                className="transition hover:text-foreground"
                            >
                                Simulator Jalur
                            </a>
                            <a
                                href="#jalur"
                                className="transition hover:text-foreground"
                            >
                                Kuota & Jurusan
                            </a>
                            <a
                                href="#faq"
                                className="transition hover:text-foreground"
                            >
                                FAQ
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Ganti tema"
                                onClick={() =>
                                    updateAppearance(
                                        resolvedAppearance === 'dark'
                                            ? 'light'
                                            : 'dark',
                                    )
                                }
                            >
                                {resolvedAppearance === 'dark' ? (
                                    <Sun className="size-4" />
                                ) : (
                                    <Moon className="size-4" />
                                )}
                            </Button>

                            {auth?.user ? (
                                <Button
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    asChild
                                >
                                    <Link href={dashboard()}>
                                        Dashboard
                                        <ArrowRight className="ml-1.5 size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        size="sm"
                                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                                        asChild
                                    >
                                        <Link href={register()}>
                                            Daftar Sekarang
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto flex max-w-6xl flex-col gap-16 px-4 py-8 sm:px-6 sm:py-12">
                    {cms.announcement_banner && (
                        <Alert className="border-amber-500/40 bg-amber-500/10 text-foreground">
                            <Megaphone className="size-4 text-amber-600 dark:text-amber-400" />
                            <AlertTitle className="font-semibold">
                                Pengumuman Penting PPDB
                            </AlertTitle>
                            <AlertDescription>
                                {cms.announcement_banner}
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* HERO BENTO SECTION */}
                    <section
                        id="alur"
                        className="grid items-center gap-8 lg:grid-cols-12"
                    >
                        <div className="space-y-6 lg:col-span-6">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge className="gap-1.5 border-emerald-500/30 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300">
                                    <span className="relative flex size-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                                        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                                    </span>
                                    {activeWave
                                        ? `${activeWave.name} (${activeWave.academic_year})`
                                        : 'Pendaftaran Online Dibuka'}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className="gap-1 border-sky-500/30 text-sky-700 dark:text-sky-300"
                                >
                                    <ShieldCheck className="size-3.5" />
                                    Enkripsi AES-256
                                </Badge>
                            </div>

                            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.12]">
                                {cms.hero_title}
                            </h1>

                            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                {cms.hero_subtitle}
                            </p>

                            {/* Live Countdown Timer */}
                            {countdown && !countdown.expired && (
                                <div className="rounded-2xl border bg-card/80 p-4 shadow-sm backdrop-blur">
                                    <div className="mb-2 flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                        <CalendarClock className="size-3.5 text-emerald-600" />
                                        Batas Akhir {activeWave?.name}
                                    </div>
                                    <div className="grid grid-cols-4 gap-2 text-center">
                                        {[
                                            {
                                                label: 'Hari',
                                                val: countdown.days,
                                            },
                                            {
                                                label: 'Jam',
                                                val: countdown.hours,
                                            },
                                            {
                                                label: 'Menit',
                                                val: countdown.minutes,
                                            },
                                            {
                                                label: 'Detik',
                                                val: countdown.seconds,
                                            },
                                        ].map((unit) => (
                                            <div
                                                key={unit.label}
                                                className="rounded-xl bg-muted/60 py-2"
                                            >
                                                <div className="text-xl font-bold tabular-nums sm:text-2xl">
                                                    {String(unit.val).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    {unit.label}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap gap-3">
                                <Button
                                    size="lg"
                                    className="bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
                                    asChild
                                >
                                    <Link
                                        href={
                                            auth?.user
                                                ? dashboard()
                                                : register()
                                        }
                                    >
                                        {auth?.user
                                            ? 'Lanjutkan Pendaftaran'
                                            : 'Mulai Daftar Gratis'}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" asChild>
                                    <a href="#eksplorasi">
                                        <Calculator className="mr-2 size-4" />
                                        Simulasi Peluang Jalur
                                    </a>
                                </Button>
                            </div>

                            <div className="grid grid-cols-3 gap-3 pt-2">
                                <div className="rounded-xl border bg-card/60 p-3">
                                    <div className="text-lg font-bold sm:text-xl">
                                        {totalQuota || '100+'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Total Daya Tampung
                                    </div>
                                </div>
                                <div className="rounded-xl border bg-card/60 p-3">
                                    <div className="text-lg font-bold sm:text-xl">
                                        {tracks.length || 4} Jalur
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Seleksi Transparan
                                    </div>
                                </div>
                                <div className="rounded-xl border bg-card/60 p-3">
                                    <div className="text-lg font-bold sm:text-xl">
                                        1-Klik
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Revisi & Kartu QR
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Stage Preview Card */}
                        <div className="lg:col-span-6">
                            <Card className="overflow-hidden border-2 shadow-xl">
                                <CardHeader className="border-b bg-muted/40 pb-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Badge
                                                variant="secondary"
                                                className="mb-1.5"
                                            >
                                                Interactive Preview
                                            </Badge>
                                            <CardTitle className="text-lg">
                                                Simulasi Pengalaman Pendaftar
                                            </CardTitle>
                                            <CardDescription>
                                                Klik tiap tahapan di bawah untuk
                                                melihat bagaimana Smart PPDB
                                                bekerja.
                                            </CardDescription>
                                        </div>
                                        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <QrCode className="size-6" />
                                        </div>
                                    </div>

                                    {/* Interactive Stepper Pills */}
                                    <div className="mt-4 grid grid-cols-5 gap-1.5">
                                        {pipelineStages.map((stage, idx) => (
                                            <button
                                                key={stage.step}
                                                type="button"
                                                onClick={() =>
                                                    setActiveStageIdx(idx)
                                                }
                                                className={`rounded-lg px-2 py-2 text-center text-[11px] font-medium transition ${
                                                    activeStageIdx === idx
                                                        ? 'bg-emerald-600 text-white shadow-sm'
                                                        : 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
                                                }`}
                                            >
                                                <span className="block font-bold">
                                                    0{stage.step}
                                                </span>
                                                <span className="hidden truncate sm:block">
                                                    {stage.label}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-5 p-6">
                                    {/* Animated Progress Bar */}
                                    <div className="space-y-1.5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="font-medium text-muted-foreground">
                                                Progress Pendaftaran
                                            </span>
                                            <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                {currentStage.progress}%
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                                style={{
                                                    width: `${currentStage.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2 rounded-xl border bg-muted/25 p-4">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${currentStage.statusColor}`}
                                        >
                                            {currentStage.badge}
                                        </span>
                                        <h3 className="text-lg font-bold">
                                            {currentStage.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {currentStage.desc}
                                        </p>
                                    </div>

                                    {/* WhatsApp Notification Simulation */}
                                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                                        <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                            <BellRing className="size-3.5" />
                                            Simulasi Notifikasi WhatsApp
                                            Otomatis
                                        </div>
                                        <p className="text-xs leading-relaxed text-foreground/90">
                                            “{currentStage.waPreview}”
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </section>

                    {/* INTERACTIVE DISCOVERY HUB (SIMULATOR + CHECKLIST) */}
                    <section id="eksplorasi" className="space-y-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <Badge variant="outline" className="mb-2 gap-1">
                                    <Sparkles className="size-3.5 text-sky-500" />
                                    Interactive Discovery
                                </Badge>
                                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                    Cek Peluang & Kesiapan Anda
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Bandingkan jalur paling potensial atau cek
                                    kelengkapan berkas sebelum membuat akun.
                                </p>
                            </div>

                            <ToggleGroup
                                type="single"
                                value={discoveryTab}
                                onValueChange={(val) => {
                                    if (
                                        val === 'simulator' ||
                                        val === 'checklist'
                                    ) {
                                        setDiscoveryTab(val);
                                    }
                                }}
                                className="rounded-xl border bg-muted/50 p-1"
                            >
                                <ToggleGroupItem
                                    value="simulator"
                                    className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                                >
                                    <Calculator className="size-4" />
                                    Simulator Jalur
                                </ToggleGroupItem>
                                <ToggleGroupItem
                                    value="checklist"
                                    className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                                >
                                    <ClipboardCheck className="size-4" />
                                    Cek Berkas ({checklistProgress}%)
                                </ToggleGroupItem>
                            </ToggleGroup>
                        </div>

                        {discoveryTab === 'simulator' ? (
                            <Card className="border-sky-500/20">
                                <CardContent className="grid gap-8 p-6 md:grid-cols-12">
                                    <div className="space-y-5 md:col-span-7">
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <Label
                                                    htmlFor="distance-range"
                                                    className="flex items-center gap-1.5"
                                                >
                                                    <MapPin className="size-4 text-sky-500" />
                                                    Perkiraan Jarak Rumah ke
                                                    Sekolah
                                                </Label>
                                                <span className="font-bold tabular-nums">
                                                    {distanceKm} km
                                                </span>
                                            </div>
                                            <input
                                                id="distance-range"
                                                type="range"
                                                min={0.2}
                                                max={15}
                                                step={0.2}
                                                value={distanceKm}
                                                onChange={(e) =>
                                                    setDistanceKm(
                                                        Number(e.target.value),
                                                    )
                                                }
                                                className="h-2 w-full cursor-pointer accent-emerald-600"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <Label
                                                    htmlFor="score-range"
                                                    className="flex items-center gap-1.5"
                                                >
                                                    <Award className="size-4 text-amber-500" />
                                                    Rata-rata Nilai Rapor
                                                </Label>
                                                <span className="font-bold tabular-nums">
                                                    {reportScore} / 100
                                                </span>
                                            </div>
                                            <input
                                                id="score-range"
                                                type="range"
                                                min={60}
                                                max={100}
                                                step={1}
                                                value={reportScore}
                                                onChange={(e) =>
                                                    setReportScore(
                                                        Number(e.target.value),
                                                    )
                                                }
                                                className="h-2 w-full cursor-pointer accent-emerald-600"
                                            />
                                        </div>

                                        <div className="grid gap-3 pt-1 sm:grid-cols-2">
                                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition hover:bg-muted/40">
                                                <Checkbox
                                                    checked={hasAchievement}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setHasAchievement(
                                                            Boolean(checked),
                                                        )
                                                    }
                                                />
                                                <span className="text-sm font-medium">
                                                    Punya Sertifikat Prestasi
                                                </span>
                                            </label>

                                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition hover:bg-muted/40">
                                                <Checkbox
                                                    checked={hasAffirmation}
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setHasAffirmation(
                                                            Boolean(checked),
                                                        )
                                                    }
                                                />
                                                <span className="text-sm font-medium">
                                                    Pemegang KIP / PKH
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between rounded-2xl border bg-gradient-to-br from-emerald-500/10 via-sky-500/5 to-transparent p-6 md:col-span-5">
                                        <div className="space-y-3">
                                            <Badge className="bg-emerald-600 text-white">
                                                {recommendation.badge}
                                            </Badge>
                                            <h3 className="text-xl font-bold">
                                                {recommendation.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-muted-foreground">
                                                {recommendation.reason}
                                            </p>
                                        </div>

                                        <div className="mt-6 space-y-3">
                                            <div className="flex items-center justify-between text-xs font-medium">
                                                <span>
                                                    Indeks Kesesuaian Jalur
                                                </span>
                                                <span className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                                                    {recommendation.score}%
                                                </span>
                                            </div>
                                            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                                <div
                                                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                    style={{
                                                        width: `${recommendation.score}%`,
                                                    }}
                                                />
                                            </div>
                                            <Button
                                                className="mt-2 w-full"
                                                asChild
                                            >
                                                <Link
                                                    href={
                                                        auth?.user
                                                            ? dashboard()
                                                            : register()
                                                    }
                                                >
                                                    Daftar Lewat Jalur Ini
                                                    <ArrowRight className="ml-2 size-4" />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card>
                                <CardHeader>
                                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                        <div>
                                            <CardTitle>
                                                Checklist Persiapan Berkas
                                            </CardTitle>
                                            <CardDescription>
                                                Centang dokumen yang sudah Anda
                                                siapkan dalam bentuk foto atau
                                                PDF.
                                            </CardDescription>
                                        </div>
                                        <Badge
                                            variant="secondary"
                                            className="w-fit text-sm"
                                        >
                                            {checkedDocs.length} /{' '}
                                            {checklistItems.length} Siap (
                                            {checklistProgress}%)
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="grid gap-3 sm:grid-cols-2">
                                    {checklistItems.map((doc) => {
                                        const isDone = checkedDocs.includes(
                                            doc.id,
                                        );
                                        return (
                                            <label
                                                key={doc.id}
                                                className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${
                                                    isDone
                                                        ? 'border-emerald-500/50 bg-emerald-500/5'
                                                        : 'hover:bg-muted/40'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Checkbox
                                                        checked={isDone}
                                                        onCheckedChange={() =>
                                                            toggleDocCheck(
                                                                doc.id,
                                                            )
                                                        }
                                                    />
                                                    <div>
                                                        <div className="text-sm font-medium">
                                                            {doc.name}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {doc.allowed_mimes.toUpperCase()}{' '}
                                                            · Max{' '}
                                                            {doc.max_size_kb} KB
                                                        </div>
                                                    </div>
                                                </div>
                                                {isDone && (
                                                    <CheckCircle2 className="size-4 text-emerald-600" />
                                                )}
                                            </label>
                                        );
                                    })}
                                </CardContent>
                            </Card>
                        )}
                    </section>

                    {/* LIVE TRACKS & QUOTA EXPLORER */}
                    <section id="jalur" className="space-y-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                    Live Jalur & Daya Tampung
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Cari jalur atau jurusan yang sesuai dan
                                    lihat syarat berkasnya secara langsung.
                                </p>
                            </div>
                            <div className="relative w-full sm:w-72">
                                <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                <Input
                                    value={trackQuery}
                                    onChange={(e) =>
                                        setTrackQuery(e.target.value)
                                    }
                                    placeholder="Cari jalur (Zonasi, Prestasi...)"
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        {filteredTracks.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-3">
                                {filteredTracks.map((track) => {
                                    const trackDocs = documents.filter(
                                        (d) =>
                                            d.ppdb_track_id === null ||
                                            d.ppdb_track_id === track.id,
                                    );
                                    return (
                                        <Card
                                            key={track.id}
                                            className="flex flex-col justify-between transition hover:-translate-y-0.5 hover:shadow-md"
                                        >
                                            <CardHeader>
                                                <div className="flex items-center justify-between">
                                                    <Badge variant="secondary">
                                                        {track.code}
                                                    </Badge>
                                                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                                                        Kuota {track.quota}{' '}
                                                        Kursi
                                                    </span>
                                                </div>
                                                <CardTitle className="pt-2 text-lg">
                                                    {track.name}
                                                </CardTitle>
                                                <CardDescription>
                                                    {track.description ??
                                                        'Jalur seleksi resmi sesuai ketentuan sekolah.'}
                                                </CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-3">
                                                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                                    <div className="h-full w-3/4 rounded-full bg-emerald-500/80" />
                                                </div>
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="w-full"
                                                        >
                                                            <FileCheck2 className="mr-2 size-4" />
                                                            Lihat Syarat Berkas
                                                            ({trackDocs.length})
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent>
                                                        <DialogHeader>
                                                            <DialogTitle>
                                                                Syarat{' '}
                                                                {track.name}
                                                            </DialogTitle>
                                                            <DialogDescription>
                                                                Siapkan dokumen
                                                                berikut dalam
                                                                format
                                                                gambar/PDF.
                                                            </DialogDescription>
                                                        </DialogHeader>
                                                        <div className="space-y-2">
                                                            {(trackDocs.length >
                                                            0
                                                                ? trackDocs
                                                                : defaultChecklist
                                                            ).map((doc) => (
                                                                <div
                                                                    key={doc.id}
                                                                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                                                                >
                                                                    <span>
                                                                        {
                                                                            doc.name
                                                                        }
                                                                    </span>
                                                                    <Badge variant="outline">
                                                                        {doc.allowed_mimes.toUpperCase()}
                                                                    </Badge>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </DialogContent>
                                                </Dialog>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        ) : (
                            <Card>
                                <CardContent className="py-8 text-center text-sm text-muted-foreground">
                                    Belum ada jalur yang cocok dengan pencarian
                                    Anda.
                                </CardContent>
                            </Card>
                        )}

                        {majors.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Program Keahlian / Peminatan
                                    </CardTitle>
                                    <CardDescription>
                                        Pilihan jurusan tersedia pada penerimaan
                                        tahun ini.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                                    {majors.map((major) => (
                                        <div
                                            key={major.id}
                                            className="flex items-center justify-between rounded-xl border bg-muted/30 px-4 py-3 text-sm"
                                        >
                                            <div>
                                                <div className="font-semibold">
                                                    {major.name}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    Kode: {major.code}
                                                </div>
                                            </div>
                                            <Badge>{major.quota} Kursi</Badge>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </section>

                    {/* TRUST & SECURITY HIGHLIGHT */}
                    <section className="grid gap-4 rounded-2xl border bg-muted/30 p-6 md:grid-cols-3">
                        <div className="flex gap-3">
                            <Lock className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                            <div>
                                <h3 className="font-semibold">
                                    Enkripsi Data Sensitif
                                </h3>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    NIK, No. KTP, dan NISN dienkripsi AES-256 +
                                    blind index hash demi privasi siswa.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <HeartHandshake className="mt-0.5 size-5 shrink-0 text-sky-600" />
                            <div>
                                <h3 className="font-semibold">
                                    Ramah Orang Tua & Mobile
                                </h3>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Form ringkas bertahap dengan Auto-Save dan
                                    kompresi foto otomatis dari kamera HP.
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Users className="mt-0.5 size-5 shrink-0 text-violet-600" />
                            <div>
                                <h3 className="font-semibold">
                                    Transparan & Real-Time
                                </h3>
                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    Status berkas terpantau langsung di
                                    dashboard dan dikirim otomatis ke WhatsApp.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* FAQ SECTION */}
                    <section id="faq" className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">
                                Pertanyaan Umum (FAQ)
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                Jawaban cepat untuk pertanyaan yang paling
                                sering diajukan orang tua & calon siswa.
                            </p>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2">
                            {faqs.map((faq, idx) => (
                                <Collapsible
                                    key={faq.q}
                                    open={openFaq === idx}
                                    onOpenChange={() =>
                                        setOpenFaq(openFaq === idx ? null : idx)
                                    }
                                    className="rounded-xl border bg-card px-4"
                                >
                                    <CollapsibleTrigger className="flex w-full items-center justify-between py-4 text-left text-sm font-semibold">
                                        {faq.q}
                                        <ChevronDown
                                            className={`size-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                                        />
                                    </CollapsibleTrigger>
                                    <CollapsibleContent className="pb-4 text-sm leading-relaxed text-muted-foreground">
                                        {faq.a}
                                    </CollapsibleContent>
                                </Collapsible>
                            ))}
                        </div>
                    </section>
                </main>

                <Separator />
                <footer className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-6">
                    <div>
                        <p className="font-semibold text-foreground">
                            {cms.school_name}
                        </p>
                        {cms.school_address && (
                            <p className="text-xs">{cms.school_address}</p>
                        )}
                    </div>

                    {cms.whatsapp_helpdesk && (
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button
                                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                                    size="sm"
                                >
                                    <MessageCircle className="mr-2 size-4" />
                                    Tanya Panitia via WhatsApp
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        Helpdesk WhatsApp Panitia
                                    </DialogTitle>
                                    <DialogDescription>
                                        Isi nama dan topik pertanyaan agar pesan
                                        otomatis tersusun rapi.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="wa-name">
                                            Nama Calon Siswa / Orang Tua
                                        </Label>
                                        <Input
                                            id="wa-name"
                                            value={waName}
                                            onChange={(e) =>
                                                setWaName(e.target.value)
                                            }
                                            placeholder="Contoh: Budi Santoso"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="wa-topic">
                                            Topik Pertanyaan
                                        </Label>
                                        <Input
                                            id="wa-topic"
                                            value={waTopic}
                                            onChange={(e) =>
                                                setWaTopic(e.target.value)
                                            }
                                        />
                                    </div>
                                    {waHref && (
                                        <Button
                                            className="w-full bg-emerald-600 text-white hover:bg-emerald-700"
                                            asChild
                                        >
                                            <a
                                                href={waHref}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                <MessageCircle className="mr-2 size-4" />
                                                Buka Chat WhatsApp
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>
                    )}
                </footer>
            </div>
        </>
    );
}
