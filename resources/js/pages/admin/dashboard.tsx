import { Head } from '@inertiajs/react';

export default function AdminDashboard() {
    return (
        <>
            <Head title="Dashboard Super Admin" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <h1 className="text-2xl font-semibold">
                    Dashboard Super Admin
                </h1>
                <p className="text-muted-foreground">
                    Command Center PPDB — Pengaturan gelombang, jalur, kuota,
                    dan manajemen sistem.
                </p>
            </div>
        </>
    );
}
