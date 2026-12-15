import { Head } from '@inertiajs/react';
import type { AdminFeePlan } from '@/components/admin/fee-plans-manager';
import { FeePlansManager } from '@/components/admin/fee-plans-manager';

export default function AdminFeePlans({
    feePlans,
}: {
    feePlans: AdminFeePlan[];
}) {
    return (
        <>
            <Head title="Transparansi Biaya & Beasiswa" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Transparansi Biaya & Beasiswa
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola paket jalur biaya, nominal SPP, potongan
                        beasiswa, dan rincian komponen biaya.
                    </p>
                </div>

                <FeePlansManager feePlans={feePlans} />
            </div>
        </>
    );
}

AdminFeePlans.layout = {
    breadcrumbs: [
        { title: 'Overview PPDB', href: '/admin/dashboard' },
        { title: 'Konten Web', href: '/admin/fee-plans' },
        { title: 'Biaya & Beasiswa', href: '/admin/fee-plans' },
    ],
};
