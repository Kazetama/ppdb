import { Head } from '@inertiajs/react';

export default function PewawancaraDashboard() {
    return (
        <>
            <Head title="Dashboard Pewawancara" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-2xl font-semibold">
                    Dashboard Pewawancara
                </h1>
                <p className="text-muted-foreground">
                    Input nilai tes/wawancara dan scan QR kehadiran peserta.
                </p>
            </div>
        </>
    );
}
