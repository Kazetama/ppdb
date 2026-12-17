import { Head, Link } from '@inertiajs/react';
import { Award, CheckCircle2, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface RegistrationCard {
    registration_number: string | null;
    status: string;
    verified_at?: string | null;
    test_attended_at?: string | null;
    reregistered_at?: string | null;
    user: { name: string; email: string };
    wave?: { name: string; academic_year: string } | null;
    track?: { name: string; code: string } | null;
    major?: { name: string; code: string } | null;
}

export default function PendaftarCard({
    registration,
    announcementPublished = false,
}: {
    registration: RegistrationCard | null;
    announcementPublished?: boolean;
}) {
    const isAcceptedOfficial =
        announcementPublished && registration?.status === 'accepted';

    return (
        <>
            <Head
                title={
                    isAcceptedOfficial
                        ? 'Surat Kelulusan & Kartu Peserta QR'
                        : 'Kartu Peserta Digital'
                }
            />
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                    <div>
                        <h1 className="text-2xl font-bold">
                            {isAcceptedOfficial
                                ? 'Surat Keterangan Lulus & Kartu QR'
                                : 'Kartu Peserta Digital'}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Tunjukkan QR Code ini kepada panitia saat tes,
                            wawancara, atau daftar ulang.
                        </p>
                    </div>
                    {registration?.registration_number && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.print()}
                        >
                            <Printer className="mr-2 size-4" />
                            Cetak / Simpan PDF
                        </Button>
                    )}
                </div>

                {registration?.registration_number ? (
                    <Card className="overflow-hidden border-2 shadow-sm print:shadow-none">
                        {isAcceptedOfficial && (
                            <div className="flex items-center justify-between bg-emerald-600 px-6 py-3 text-white">
                                <div className="flex items-center gap-2 text-sm font-bold">
                                    <Award className="size-4" />
                                    SURAT KETERANGAN LULUS SELEKSI PPDB
                                </div>
                                <span className="text-xs font-semibold">
                                    RESMI · TERVERIFIKASI QR
                                </span>
                            </div>
                        )}
                        <CardHeader className="border-b bg-slate-50/80 dark:bg-muted/30">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-xl">
                                        {registration.user.name}
                                    </CardTitle>
                                    <CardDescription>
                                        {registration.user.email}
                                    </CardDescription>
                                </div>
                                <Badge className="bg-blue-600 font-mono text-white">
                                    {registration.registration_number}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="grid items-center gap-6 p-6 sm:grid-cols-2">
                            <div className="space-y-2.5 text-sm">
                                <div>
                                    <span className="text-muted-foreground">
                                        Gelombang:
                                    </span>{' '}
                                    <strong>
                                        {registration.wave
                                            ? `${registration.wave.name} (${registration.wave.academic_year})`
                                            : '-'}
                                    </strong>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        Jalur:
                                    </span>{' '}
                                    <strong>
                                        {registration.track?.name ?? '-'}
                                    </strong>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">
                                        Jurusan:
                                    </span>{' '}
                                    <strong>
                                        {registration.major?.name ?? '-'}
                                    </strong>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-muted-foreground">
                                        Status:
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="uppercase"
                                    >
                                        {registration.status.replace('_', ' ')}
                                    </Badge>
                                </div>

                                <div className="flex flex-wrap gap-2 pt-2 text-xs">
                                    {registration.verified_at && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                                            <CheckCircle2 className="size-3" />
                                            Berkas Valid
                                        </span>
                                    )}
                                    {registration.test_attended_at && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
                                            <CheckCircle2 className="size-3" />
                                            Hadir Tes
                                        </span>
                                    )}
                                    {registration.reregistered_at && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 font-medium text-teal-700">
                                            <CheckCircle2 className="size-3" />
                                            Daftar Ulang Selesai
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col items-center justify-center rounded-2xl border bg-white p-5 text-black">
                                <QRCodeSVG
                                    value={registration.registration_number}
                                    size={156}
                                    level="M"
                                    includeMargin
                                />
                                <span className="mt-2 font-mono text-xs font-bold">
                                    {registration.registration_number}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardContent className="space-y-4 p-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                Kartu Peserta QR akan terbit otomatis setelah
                                Anda menyelesaikan dan mengirim formulir
                                pendaftaran.
                            </p>
                            <Button asChild>
                                <Link href="/pendaftar/wizard">
                                    Lengkapi Formulir Sekarang
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

PendaftarCard.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/pendaftar/dashboard' },
        { title: 'Kartu Peserta', href: '/pendaftar/card' },
    ],
};
