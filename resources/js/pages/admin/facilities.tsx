import { Head } from '@inertiajs/react';
import type { AdminFacility } from '@/components/admin/facilities-manager';
import { FacilitiesManager } from '@/components/admin/facilities-manager';

export default function AdminFacilities({
    facilities,
}: {
    facilities: AdminFacility[];
}) {
    return (
        <>
            <Head title="Fasilitas Kampus" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Fasilitas & Galeri Kampus
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola foto dan deskripsi fasilitas sekolah yang
                        ditampilkan di halaman depan PPDB.
                    </p>
                </div>

                <FacilitiesManager facilities={facilities} />
            </div>
        </>
    );
}

AdminFacilities.layout = {
    breadcrumbs: [
        { title: 'Overview PPDB', href: '/admin/dashboard' },
        { title: 'Konten Web', href: '/admin/facilities' },
        { title: 'Fasilitas Kampus', href: '/admin/facilities' },
    ],
};
