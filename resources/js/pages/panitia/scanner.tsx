import { Head, Link, router } from '@inertiajs/react';
import {
    Camera,
    CameraOff,
    CheckCircle2,
    ClipboardCheck,
    QrCode,
    Search,
    UserCheck,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ScannedParticipant {
    id: number;
    registration_number: string | null;
    status: string;
    test_attended_at: string | null;
    reregistered_at: string | null;
    interview_score: number | null;
    interview_notes: string | null;
    user: { name: string; email: string };
    wave: string | null;
    track: string;
    major: string;
}

interface RecentCheckIn {
    id: number;
    registration_number: string | null;
    name: string;
    track_code: string;
    status: string;
    test_attended_at: string | null;
    reregistered_at: string | null;
    interview_score: number | null;
}

export default function PanitiaScanner({
    searchedCode,
    participant,
    recentCheckIns,
}: {
    searchedCode: string;
    participant: ScannedParticipant | null;
    recentCheckIns: RecentCheckIn[];
}) {
    const [code, setCode] = useState(searchedCode);
    const [cameraActive, setCameraActive] = useState(false);
    const [cameraMessage, setCameraMessage] = useState<string | null>(null);
    const [score, setScore] = useState(
        participant?.interview_score !== null &&
            participant?.interview_score !== undefined
            ? String(participant.interview_score)
            : '',
    );
    const [notes, setNotes] = useState(participant?.interview_notes ?? '');
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const lookupCode = (value: string) => {
        const cleaned = value.trim().toUpperCase();
        if (!cleaned) {
            return;
        }
        router.get(
            '/panitia/scanner',
            { code: cleaned },
            { preserveState: true },
        );
    };

    const handleSearch = (e: FormEvent) => {
        e.preventDefault();
        lookupCode(code);
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    const startCamera = async () => {
        setCameraMessage(null);
        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraMessage(
                'Browser tidak mendukung akses kamera. Gunakan input manual / USB scanner di bawah.',
            );
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment' },
            });
            streamRef.current = stream;
            setCameraActive(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    void videoRef.current.play();
                }
            }, 100);
        } catch {
            setCameraMessage(
                'Izin kamera ditolak atau kamera tidak tersedia. Gunakan input manual di bawah.',
            );
        }
    };

    useEffect(() => {
        if (!cameraActive) {
            return;
        }

        const DetectorCtor = (
            window as unknown as {
                BarcodeDetector?: new (opts: { formats: string[] }) => {
                    detect: (
                        el: HTMLVideoElement,
                    ) => Promise<Array<{ rawValue?: string }>>;
                };
            }
        ).BarcodeDetector;

        if (!DetectorCtor) {
            setCameraMessage(
                'Kamera aktif, namun browser ini belum mendukung deteksi QR otomatis. Ketik kode QR di kolom pencarian.',
            );
            return;
        }

        const detector = new DetectorCtor({ formats: ['qr_code'] });
        const interval = window.setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) {
                return;
            }
            try {
                const results = await detector.detect(videoRef.current);
                const raw = results[0]?.rawValue;
                if (raw) {
                    stopCamera();
                    setCode(raw);
                    lookupCode(raw);
                }
            } catch {
                // ignore transient frame errors
            }
        }, 500);

        return () => window.clearInterval(interval);
    }, [cameraActive]);

    useEffect(() => {
        return () => stopCamera();
    }, []);

    const submitAction = (
        action: 'test_attendance' | 'reregistration' | 'interview_score',
    ) => {
        if (!participant) {
            return;
        }
        router.post(
            `/panitia/scanner/${participant.id}/check-in`,
            {
                action,
                interview_score:
                    action === 'interview_score' && score !== ''
                        ? Number(score)
                        : null,
                interview_notes: action === 'interview_score' ? notes : null,
            },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Smart QR Scanner Panitia" />

            <div className="flex flex-1 flex-col gap-5 bg-[#F8FAFC] p-4 sm:p-6 dark:bg-background">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
                            Smart QR Scanner & Absensi
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-muted-foreground">
                            Scan Kartu Peserta QR untuk mencatat kehadiran
                            tes/wawancara, nilai, atau daftar ulang.
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant={cameraActive ? 'destructive' : 'default'}
                        onClick={cameraActive ? stopCamera : startCamera}
                    >
                        {cameraActive ? (
                            <>
                                <CameraOff className="mr-2 size-4" />
                                Matikan Kamera
                            </>
                        ) : (
                            <>
                                <Camera className="mr-2 size-4" />
                                Aktifkan Kamera QR
                            </>
                        )}
                    </Button>
                </div>

                <div className="grid gap-5 lg:grid-cols-12">
                    {/* Left: Scanner + Scanned Participant Card */}
                    <div className="space-y-5 lg:col-span-7">
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-border dark:bg-card">
                            {cameraActive && (
                                <div className="mb-4 overflow-hidden rounded-xl border bg-black">
                                    <video
                                        ref={videoRef}
                                        className="max-h-72 w-full object-cover"
                                        muted
                                        playsInline
                                    />
                                </div>
                            )}
                            {cameraMessage && (
                                <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                                    {cameraMessage}
                                </p>
                            )}

                            <form
                                onSubmit={handleSearch}
                                className="flex gap-2"
                            >
                                <div className="relative flex-1">
                                    <QrCode className="absolute top-2.5 left-3 size-4 text-slate-400" />
                                    <Input
                                        value={code}
                                        onChange={(e) =>
                                            setCode(e.target.value)
                                        }
                                        placeholder="Scan QR atau ketik Nomor Pendaftaran (PPDB-2026-0001)"
                                        className="pl-9 font-mono"
                                        autoFocus
                                    />
                                </div>
                                <Button type="submit">
                                    <Search className="mr-1.5 size-4" />
                                    Cari
                                </Button>
                            </form>
                        </div>

                        {participant ? (
                            <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-border dark:bg-card">
                                <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-xl font-bold text-slate-900 dark:text-foreground">
                                                {participant.user.name}
                                            </h2>
                                            <Badge
                                                variant="outline"
                                                className="font-mono"
                                            >
                                                {
                                                    participant.registration_number
                                                }
                                            </Badge>
                                        </div>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {participant.track} ·{' '}
                                            {participant.major}
                                        </p>
                                    </div>
                                    <Badge className="uppercase">
                                        {participant.status.replace('_', ' ')}
                                    </Badge>
                                </div>

                                {/* 1-Click Check-in Buttons */}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Button
                                        type="button"
                                        className="h-11 bg-blue-600 text-white hover:bg-blue-700"
                                        onClick={() =>
                                            submitAction('test_attendance')
                                        }
                                    >
                                        <UserCheck className="mr-2 size-4" />
                                        {participant.test_attended_at
                                            ? 'Hadir Tes Tercatat ✓'
                                            : 'Catat Kehadiran Tes'}
                                    </Button>
                                    <Button
                                        type="button"
                                        className="h-11 bg-emerald-600 text-white hover:bg-emerald-700"
                                        onClick={() =>
                                            submitAction('reregistration')
                                        }
                                    >
                                        <ClipboardCheck className="mr-2 size-4" />
                                        {participant.reregistered_at
                                            ? 'Daftar Ulang Tercatat ✓'
                                            : 'Catat Daftar Ulang'}
                                    </Button>
                                </div>

                                {/* Quick Interview Score */}
                                <div className="space-y-3 rounded-xl border bg-slate-50/80 p-4 dark:bg-muted/30">
                                    <Label className="text-xs font-semibold uppercase">
                                        Input Cepat Nilai Wawancara
                                    </Label>
                                    <div className="grid gap-2 sm:grid-cols-3">
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            step="0.5"
                                            placeholder="Nilai (0-100)"
                                            value={score}
                                            onChange={(e) =>
                                                setScore(e.target.value)
                                            }
                                        />
                                        <Input
                                            placeholder="Catatan singkat..."
                                            value={notes}
                                            onChange={(e) =>
                                                setNotes(e.target.value)
                                            }
                                            className="sm:col-span-2"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <Link
                                            href={`/panitia/review/${participant.id}`}
                                            className="text-xs font-medium text-blue-600 hover:underline"
                                        >
                                            Buka Split-Screen Berkas →
                                        </Link>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                                submitAction('interview_score')
                                            }
                                        >
                                            Simpan Nilai
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ) : searchedCode ? (
                            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-6 text-center text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                                Peserta dengan nomor{' '}
                                <strong className="font-mono">
                                    {searchedCode}
                                </strong>{' '}
                                tidak ditemukan.
                            </div>
                        ) : null}
                    </div>

                    {/* Right: Recent Check-ins */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5 dark:border-border dark:bg-card">
                        <h2 className="text-base font-bold text-slate-900 dark:text-foreground">
                            Riwayat Check-In Terbaru
                        </h2>
                        <p className="text-xs text-slate-500">
                            Peserta terakhir yang hadir tes atau daftar ulang.
                        </p>

                        <div className="mt-4 divide-y divide-slate-100 dark:divide-border">
                            {recentCheckIns.length > 0 ? (
                                recentCheckIns.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between gap-2 py-3 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <div className="truncate font-semibold text-slate-900 dark:text-foreground">
                                                {item.name}
                                            </div>
                                            <div className="font-mono text-slate-500">
                                                {item.registration_number} ·{' '}
                                                {item.track_code}
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1.5">
                                            {item.test_attended_at && (
                                                <Badge
                                                    variant="secondary"
                                                    className="gap-1"
                                                >
                                                    <CheckCircle2 className="size-3 text-blue-600" />
                                                    Tes
                                                </Badge>
                                            )}
                                            {item.reregistered_at && (
                                                <Badge className="gap-1 bg-emerald-600 text-white">
                                                    <CheckCircle2 className="size-3" />
                                                    Daftar Ulang
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="py-8 text-center text-xs text-slate-400">
                                    Belum ada check-in tercatat.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PanitiaScanner.layout = {
    breadcrumbs: [
        { title: 'Antrean Verifikasi', href: '/panitia/dashboard' },
        { title: 'Smart QR Scanner', href: '/panitia/scanner' },
    ],
};
