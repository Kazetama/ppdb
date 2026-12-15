import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    FileCheck2,
    PartyPopper,
    QrCode,
    ShieldCheck,
} from 'lucide-react';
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

interface Registration {
    id: number;
    registration_number: string | null;
    status: string;
    current_step: number;
    track?: { name: string; code: string } | null;
    major?: { name: string; code: string } | null;
    documents: Array<{ id: number; status: string }>;
}

const timelineSteps = [
    { key: 'draft', label: 'Isi Formulir', desc: 'Lengkapi biodata & jalur' },
    { key: 'submitted', label: 'Dikirim', desc: 'Menunggu cek panitia' },
    {
        key: 'verified',
        label: 'Terverifikasi',
        desc: 'Berkas dinyatakan valid',
    },
    { key: 'accepted', label: 'Pengumuman', desc: 'Hasil akhir seleksi' },
];

export default function PendaftarDashboard({
    registration,
    activeWave,
    requiredDocsCount,
}: {
    registration: Registration | null;
    activeWave: {
        name: string;
        academic_year: string;
        end_date: string;
    } | null;
    requiredDocsCount: number;
}) {
    const step = registration?.current_step ?? 1;
    const status = registration?.status ?? 'draft';
    const docsCount = registration?.documents?.length ?? 0;

    const statusIndex =
        status === 'accepted' || status === 'rejected'
            ? 3
            : status === 'verified'
              ? 2
              : status === 'submitted' || status === 'revision_required'
                ? 1
                : 0;

    const overallProgress =
        status === 'draft'
            ? Math.min(80, step * 18)
            : statusIndex >= 2
              ? 100
              : 85;

    return (
        <>
            <Head title="Dashboard Calon Siswa" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                {/* Hero Status Card */}
                <Card className="border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-sky-500/5 to-transparent">
                    <CardContent className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="secondary">
                                    {activeWave
                                        ? `${activeWave.name} · ${activeWave.academic_year}`
                                        : 'Portal Pendaftar'}
                                </Badge>
                                {registration?.registration_number && (
                                    <Badge className="bg-emerald-600 text-white">
                                        {registration.registration_number}
                                    </Badge>
                                )}
                                <Badge variant="outline" className="uppercase">
                                    {status.replace('_', ' ')}
                                </Badge>
                            </div>
                            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                                Dashboard Calon Siswa
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Ikuti langkah pendaftaran di bawah ini. Progres
                                tersimpan otomatis dan data sensitif terenkripsi
                                AES-256.
                            </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                            <Button
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                                asChild
                            >
                                <Link href="/pendaftar/wizard">
                                    {status === 'draft'
                                        ? 'Lanjutkan Formulir'
                                        : 'Buka Formulir'}
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            {registration?.registration_number && (
                                <Button variant="outline" asChild>
                                    <Link href="/pendaftar/card">
                                        <QrCode className="mr-2 size-4" />
                                        Kartu QR
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {status === 'accepted' && (
                    <Alert className="border-emerald-500 bg-emerald-500/10">
                        <PartyPopper className="size-4 text-emerald-600" />
                        <AlertTitle className="font-bold">
                            Selamat! Anda Dinyatakan DITERIMA
                        </AlertTitle>
                        <AlertDescription>
                            Silakan unduh/cetak Kartu Peserta QR Anda untuk
                            proses daftar ulang di sekolah.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Timeline Tracker */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Timeline Status Pendaftaran
                                </CardTitle>
                                <CardDescription>
                                    Progres terkini berkas Anda di sistem PPDB.
                                </CardDescription>
                            </div>
                            <span className="text-sm font-bold text-emerald-600">
                                {overallProgress}%
                            </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                style={{ width: `${overallProgress}%` }}
                            />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {timelineSteps.map((item, idx) => {
                                const done = idx <= statusIndex;
                                return (
                                    <div
                                        key={item.key}
                                        className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                                            done
                                                ? 'border-emerald-500/40 bg-emerald-500/10'
                                                : 'bg-muted/20 text-muted-foreground'
                                        }`}
                                    >
                                        {done ? (
                                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                                        ) : (
                                            <Clock className="mt-0.5 size-4 shrink-0" />
                                        )}
                                        <div>
                                            <div className="text-sm font-semibold">
                                                {item.label}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {item.desc}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Guided Checklist */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="transition hover:shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <ShieldCheck className="size-4 text-emerald-600" />
                                1. Biodata & Pilihan Jalur
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-1 text-sm text-muted-foreground">
                            <p>Posisi langkah: Step {step} dari 5</p>
                            <p>
                                Jalur:{' '}
                                <strong className="text-foreground">
                                    {registration?.track?.name ??
                                        'Belum dipilih'}
                                </strong>
                            </p>
                            <p>
                                Jurusan:{' '}
                                <strong className="text-foreground">
                                    {registration?.major?.name ??
                                        'Belum dipilih'}
                                </strong>
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="transition hover:shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <FileCheck2 className="size-4 text-sky-600" />
                                2. Kelengkapan Berkas
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-muted-foreground">
                            <p>
                                <strong className="text-foreground">
                                    {docsCount}
                                </strong>{' '}
                                dari{' '}
                                <strong className="text-foreground">
                                    {requiredDocsCount}
                                </strong>{' '}
                                berkas wajib terunggah
                            </p>
                            <Link
                                href="/pendaftar/wizard"
                                className="inline-block text-xs font-medium text-primary underline"
                            >
                                Kelola berkas →
                            </Link>
                        </CardContent>
                    </Card>

                    <Card className="transition hover:shadow-sm">
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-base">
                                <ClipboardCheck className="size-4 text-amber-500" />
                                3. Kartu Peserta Digital
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-muted-foreground">
                            <p>
                                {registration?.registration_number
                                    ? 'Kartu QR sudah terbit dan siap dicetak.'
                                    : 'Terbit otomatis setelah formulir dikirim.'}
                            </p>
                            {registration?.registration_number && (
                                <Link
                                    href="/pendaftar/card"
                                    className="inline-block text-xs font-medium text-primary underline"
                                >
                                    Buka Kartu QR →
                                </Link>
                            )}
                        </CardContent>
                    </Card>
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
