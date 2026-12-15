import { Head, router } from '@inertiajs/react';
import { Download, Megaphone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface RegistrationItem {
    id: number;
    registration_number: string | null;
    status: string;
    user: { name: string; email: string };
    track?: { name: string; code: string } | null;
    major?: { name: string; code: string } | null;
}

export default function AdminAnnouncements({
    registrations,
    isPublished,
}: {
    registrations: RegistrationItem[];
    isPublished: boolean;
}) {
    return (
        <>
            <Head title="Pengumuman & Export PPDB" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold">
                            Pengumuman & Export Data
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Publikasikan hasil seleksi kelulusan dan unduh rekap
                            data pendaftar dalam format CSV/Excel.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <a href="/admin/export/csv">
                                <Download className="mr-2 size-4" />
                                Export CSV / Excel
                            </a>
                        </Button>
                        <Button
                            type="button"
                            className={
                                isPublished
                                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                            }
                            onClick={() =>
                                router.post('/admin/announcements/publish')
                            }
                        >
                            <Megaphone className="mr-2 size-4" />
                            {isPublished
                                ? 'Sembunyikan Pengumuman'
                                : 'Publish Pengumuman Resmi'}
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-base">
                                    Daftar Peserta Seleksi (
                                    {registrations.length})
                                </CardTitle>
                                <CardDescription>
                                    Status publikasi saat ini:{' '}
                                    <strong>
                                        {isPublished
                                            ? 'DIPUBLIKASIKAN'
                                            : 'BELUM DIPUBLIKASIKAN'}
                                    </strong>
                                </CardDescription>
                            </div>
                            <Badge
                                className={
                                    isPublished
                                        ? 'bg-emerald-600 text-white'
                                        : ''
                                }
                                variant={isPublished ? 'default' : 'secondary'}
                            >
                                {isPublished ? 'LIVE' : 'DRAFT'}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {registrations.length > 0 ? (
                            registrations.map((reg) => (
                                <div
                                    key={reg.id}
                                    className="flex flex-col justify-between gap-3 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <div className="flex items-center gap-2 font-medium">
                                            {reg.user.name}
                                            <Badge variant="outline">
                                                {reg.registration_number ?? '-'}
                                            </Badge>
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {reg.track?.name ?? '-'} ·{' '}
                                            {reg.major?.name ?? '-'}
                                        </div>
                                    </div>

                                    <select
                                        value={reg.status}
                                        onChange={(e) =>
                                            router.patch(
                                                `/admin/announcements/${reg.id}/status`,
                                                { status: e.target.value },
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="rounded-md border bg-background px-2.5 py-1 text-xs"
                                    >
                                        <option value="submitted">
                                            Submitted
                                        </option>
                                        <option value="revision_required">
                                            Revision Required
                                        </option>
                                        <option value="verified">
                                            Verified
                                        </option>
                                        <option value="accepted">
                                            Accepted (Lulus)
                                        </option>
                                        <option value="rejected">
                                            Rejected (Tidak Lulus)
                                        </option>
                                    </select>
                                </div>
                            ))
                        ) : (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                Belum ada peserta yang mengirim pendaftaran.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

AdminAnnouncements.layout = {
    breadcrumbs: [
        { title: 'Overview PPDB', href: '/admin/dashboard' },
        { title: 'Pengumuman & Export', href: '/admin/announcements' },
    ],
};
