import { Head } from '@inertiajs/react';

export default function VerifikatorDashboard() {
    return (
        <>
            <Head title="Dashboard Panitia Verifikator" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-2xl font-semibold">
                    Dashboard Panitia Verifikator
                </h1>
                <p className="text-muted-foreground">
                    Antrean verifikasi berkas pendaftar, split-screen reviewer,
                    dan permintaan revisi.
                </p>
            </div>
        </>
    );
}
