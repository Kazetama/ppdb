import { Head, Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';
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
    user: { name: string; email: string };
    wave?: { name: string; academic_year: string } | null;
    track?: { name: string; code: string } | null;
    major?: { name: string; code: string } | null;
}

export default function PendaftarCard({
    registration,
}: {
    registration: RegistrationCard | null;
}) {
    return (
        <>
            <Head title="Kartu Peserta Digital" />
            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Kartu Peserta Digital
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Tunjukkan QR Code ini saat tes, wawancara, atau
                            daftar ulang.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.print()}
                    >
                        <Printer className="mr-2 size-4" />
                        Cetak Kartu
                    </Button>
                </div>

                {registration?.registration_number ? (
                    <Card className="border-2">
                        <CardHeader className="border-b bg-muted/30">
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>
                                        {registration.user.name}
                                    </CardTitle>
                                    <CardDescription>
                                        {registration.user.email}
                                    </CardDescription>
                                </div>
                                <Badge className="bg-emerald-600 text-white">
                                    {registration.registration_number}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="grid items-center gap-6 p-6 sm:grid-cols-2">
                            <div className="space-y-2 text-sm">
                                <div>
                                    <span className="text-muted-foreground">
                                        Gelombang:
                                    </span>{' '}
                                    <strong>
                                        {registration.wave?.name ?? '-'}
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
                                <div>
                                    <span className="text-muted-foreground">
                                        Status:
                                    </span>{' '}
                                    <Badge variant="outline">
                                        {registration.status.toUpperCase()}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex flex-col items-center justify-center rounded-xl border bg-white p-4 text-black">
                                <QRCodeSVG
                                    value={registration.registration_number}
                                    size={144}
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
                        <CardContent className="space-y-4 p-6 text-center">
                            <p className="text-sm text-muted-foreground">
                                Kartu Peserta QR akan terbit otomatis setelah
                                Anda mengirim formulir pendaftaran.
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
