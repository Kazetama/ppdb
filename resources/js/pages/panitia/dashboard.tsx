import { Head } from '@inertiajs/react';

export default function PanitiaDashboard() {
    return (
        <>
            <Head title="Dashboard Panitia PPDB" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-6">
                <h1 className="text-2xl font-bold">Dashboard Panitia PPDB</h1>
                <p className="text-sm text-muted-foreground">
                    Pusat operasional panitia: verifikasi berkas pendaftar, scan
                    QR kehadiran, wawancara, dan daftar ulang.
                </p>
            </div>
        </>
    );
}

PanitiaDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard Panitia', href: '/panitia/dashboard' }],
};
