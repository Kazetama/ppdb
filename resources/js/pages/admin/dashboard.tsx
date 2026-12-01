import { Head, Link } from '@inertiajs/react';

interface AdminStats {
    waves: number;
    active_wave: string | null;
    tracks: number;
    majors: number;
    documents: number;
    form_fields: number;
    sensitive_fields: number;
    cms_settings: number;
}

export default function AdminDashboard({ stats }: { stats: AdminStats }) {
    return (
        <>
            <Head title="Dashboard Super Admin" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-6">
                <div>
                    <h1 className="text-2xl font-semibold">
                        Command Center Super Admin
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Kelola Master PPDB, Form Pendaftaran Dinamis (Enkripsi
                        Data Sensitif), dan CMS Web Portal.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                    <div className="rounded-xl border p-4">
                        <div className="text-xs text-muted-foreground">
                            Gelombang Aktif
                        </div>
                        <div className="mt-1 text-lg font-semibold">
                            {stats.active_wave ?? 'Belum ada'}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {stats.waves} total gelombang
                        </div>
                    </div>
                    <div className="rounded-xl border p-4">
                        <div className="text-xs text-muted-foreground">
                            Jalur & Jurusan
                        </div>
                        <div className="mt-1 text-lg font-semibold">
                            {stats.tracks} Jalur · {stats.majors} Jurusan
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {stats.documents} syarat berkas
                        </div>
                    </div>
                    <div className="rounded-xl border p-4">
                        <div className="text-xs text-muted-foreground">
                            Form Dinamis
                        </div>
                        <div className="mt-1 text-lg font-semibold">
                            {stats.form_fields} Field Aktif
                        </div>
                        <div className="text-xs text-muted-foreground">
                            {stats.sensitive_fields} field terenkripsi
                            (NIK/KTP/NISN)
                        </div>
                    </div>
                    <div className="rounded-xl border p-4">
                        <div className="text-xs text-muted-foreground">
                            CMS Web Portal
                        </div>
                        <div className="mt-1 text-lg font-semibold">
                            {stats.cms_settings} Pengaturan
                        </div>
                        <div className="text-xs text-muted-foreground">
                            Konten halaman depan & helpdesk
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Link
                        href="/admin/master"
                        className="rounded-xl border p-5 transition hover:bg-muted/50"
                    >
                        <h2 className="font-semibold">Master Data PPDB</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Atur Gelombang, Jalur & Kuota, Jurusan, dan Syarat
                            Berkas.
                        </p>
                    </Link>
                    <Link
                        href="/admin/form-builder"
                        className="rounded-xl border p-5 transition hover:bg-muted/50"
                    >
                        <h2 className="font-semibold">
                            Form Pendaftaran Dinamis
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Tambah/ubah field pendaftaran per step & tandai data
                            sensitif untuk enkripsi ganda.
                        </p>
                    </Link>
                    <Link
                        href="/admin/cms"
                        className="rounded-xl border p-5 transition hover:bg-muted/50"
                    >
                        <h2 className="font-semibold">CMS Web Portal</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Kelola nama sekolah, hero banner, pengumuman, dan
                            kontak WhatsApp helpdesk.
                        </p>
                    </Link>
                </div>
            </div>
        </>
    );
}

AdminDashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard Super Admin', href: '/admin/dashboard' }],
};
