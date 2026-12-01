import { Head } from '@inertiajs/react';

export default function BendaharaDashboard() {
    return (
        <>
            <Head title="Dashboard Bendahara" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-2xl font-semibold">Dashboard Bendahara</h1>
                <p className="text-muted-foreground">
                    Verifikasi pembayaran biaya pendaftaran dan daftar ulang.
                </p>
            </div>
        </>
    );
}
