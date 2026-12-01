import { Head } from '@inertiajs/react';

export default function PendaftarDashboard() {
    return (
        <>
            <Head title="Dashboard Pendaftar" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-2xl font-semibold">
                    Dashboard Calon Siswa
                </h1>
                <p className="text-muted-foreground">
                    Checklist pendaftaran, upload berkas, kartu peserta QR, dan
                    pantau timeline seleksi.
                </p>
            </div>
        </>
    );
}
