import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface Wave {
    id: number;
    name: string;
    academic_year: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
}

interface Track {
    id: number;
    name: string;
    code: string;
    quota: number;
    is_active: boolean;
}

interface Major {
    id: number;
    name: string;
    code: string;
    quota: number;
}

interface DocumentReq {
    id: number;
    name: string;
    code: string;
    max_size_kb: number;
    allowed_mimes: string;
    track?: { id: number; name: string } | null;
}

export default function AdminMaster({
    waves,
    tracks,
    majors,
    documents,
}: {
    waves: Wave[];
    tracks: Track[];
    majors: Major[];
    documents: DocumentReq[];
}) {
    const waveForm = useForm({
        name: '',
        academic_year: '2026/2027',
        start_date: '',
        end_date: '',
        is_active: true,
    });

    const trackForm = useForm({
        name: '',
        code: '',
        quota: 0,
        description: '',
    });

    const majorForm = useForm({
        name: '',
        code: '',
        quota: 0,
    });

    const docForm = useForm({
        ppdb_track_id: '',
        name: '',
        code: '',
        max_size_kb: 2048,
        allowed_mimes: 'pdf,jpg,jpeg,png',
    });

    const submitWave = (e: FormEvent) => {
        e.preventDefault();
        waveForm.post('/admin/master/waves', {
            onSuccess: () => waveForm.reset('name', 'start_date', 'end_date'),
        });
    };

    const submitTrack = (e: FormEvent) => {
        e.preventDefault();
        trackForm.post('/admin/master/tracks', {
            onSuccess: () => trackForm.reset(),
        });
    };

    const submitMajor = (e: FormEvent) => {
        e.preventDefault();
        majorForm.post('/admin/master/majors', {
            onSuccess: () => majorForm.reset(),
        });
    };

    const submitDoc = (e: FormEvent) => {
        e.preventDefault();
        docForm.post('/admin/master/documents', {
            onSuccess: () => docForm.reset('name', 'code'),
        });
    };

    return (
        <>
            <Head title="Master Data PPDB" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Master Data PPDB
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola gelombang, jalur, kuota, jurusan, dan syarat
                            berkas.
                        </p>
                    </div>
                    <Link
                        href="/admin/dashboard"
                        className="rounded-lg border px-3 py-1.5 text-sm"
                    >
                        Kembali
                    </Link>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    <section className="rounded-xl border p-4">
                        <h2 className="font-semibold">Gelombang Pendaftaran</h2>
                        <form onSubmit={submitWave} className="mt-3 grid gap-2">
                            <input
                                type="text"
                                placeholder="Nama Gelombang (misal: Gelombang 1)"
                                value={waveForm.data.name}
                                onChange={(e) =>
                                    waveForm.setData('name', e.target.value)
                                }
                                className="rounded-md border px-3 py-1.5 text-sm"
                                required
                            />
                            <div className="grid grid-cols-3 gap-2">
                                <input
                                    type="text"
                                    placeholder="Tahun Ajaran"
                                    value={waveForm.data.academic_year}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'academic_year',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="date"
                                    value={waveForm.data.start_date}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'start_date',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="date"
                                    value={waveForm.data.end_date}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'end_date',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={waveForm.processing}
                                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                            >
                                Tambah Gelombang
                            </button>
                        </form>
                        <ul className="mt-4 space-y-2 text-sm">
                            {waves.map((wave) => (
                                <li
                                    key={wave.id}
                                    className="flex items-center justify-between rounded-md border px-3 py-2"
                                >
                                    <span>
                                        {wave.name} ({wave.academic_year}){' '}
                                        {wave.is_active ? '· Aktif' : ''}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/master/waves/${wave.id}`,
                                            )
                                        }
                                        className="text-xs text-destructive"
                                    >
                                        Hapus
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-xl border p-4">
                        <h2 className="font-semibold">Jalur & Kuota</h2>
                        <form
                            onSubmit={submitTrack}
                            className="mt-3 grid gap-2"
                        >
                            <div className="grid grid-cols-3 gap-2">
                                <input
                                    type="text"
                                    placeholder="Nama Jalur"
                                    value={trackForm.data.name}
                                    onChange={(e) =>
                                        trackForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Kode (ZONASI)"
                                    value={trackForm.data.code}
                                    onChange={(e) =>
                                        trackForm.setData(
                                            'code',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Kuota"
                                    value={trackForm.data.quota}
                                    onChange={(e) =>
                                        trackForm.setData(
                                            'quota',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={trackForm.processing}
                                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                            >
                                Tambah Jalur
                            </button>
                        </form>
                        <ul className="mt-4 space-y-2 text-sm">
                            {tracks.map((track) => (
                                <li
                                    key={track.id}
                                    className="flex items-center justify-between rounded-md border px-3 py-2"
                                >
                                    <span>
                                        {track.name} ({track.code}) — Kuota:{' '}
                                        {track.quota}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/master/tracks/${track.id}`,
                                            )
                                        }
                                        className="text-xs text-destructive"
                                    >
                                        Hapus
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-xl border p-4">
                        <h2 className="font-semibold">Jurusan / Peminatan</h2>
                        <form
                            onSubmit={submitMajor}
                            className="mt-3 grid gap-2"
                        >
                            <div className="grid grid-cols-3 gap-2">
                                <input
                                    type="text"
                                    placeholder="Nama Jurusan"
                                    value={majorForm.data.name}
                                    onChange={(e) =>
                                        majorForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Kode (IPA/RPL)"
                                    value={majorForm.data.code}
                                    onChange={(e) =>
                                        majorForm.setData(
                                            'code',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Kuota"
                                    value={majorForm.data.quota}
                                    onChange={(e) =>
                                        majorForm.setData(
                                            'quota',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={majorForm.processing}
                                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                            >
                                Tambah Jurusan
                            </button>
                        </form>
                        <ul className="mt-4 space-y-2 text-sm">
                            {majors.map((major) => (
                                <li
                                    key={major.id}
                                    className="flex items-center justify-between rounded-md border px-3 py-2"
                                >
                                    <span>
                                        {major.name} ({major.code}) — Kuota:{' '}
                                        {major.quota}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/master/majors/${major.id}`,
                                            )
                                        }
                                        className="text-xs text-destructive"
                                    >
                                        Hapus
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-xl border p-4">
                        <h2 className="font-semibold">Syarat Berkas</h2>
                        <form onSubmit={submitDoc} className="mt-3 grid gap-2">
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    placeholder="Nama Berkas (Kartu Keluarga)"
                                    value={docForm.data.name}
                                    onChange={(e) =>
                                        docForm.setData('name', e.target.value)
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Kode (KK)"
                                    value={docForm.data.code}
                                    onChange={(e) =>
                                        docForm.setData('code', e.target.value)
                                    }
                                    className="rounded-md border px-3 py-1.5 text-sm"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={docForm.processing}
                                className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                            >
                                Tambah Syarat Berkas
                            </button>
                        </form>
                        <ul className="mt-4 space-y-2 text-sm">
                            {documents.map((doc) => (
                                <li
                                    key={doc.id}
                                    className="flex items-center justify-between rounded-md border px-3 py-2"
                                >
                                    <span>
                                        {doc.name} ({doc.code}) · Max{' '}
                                        {doc.max_size_kb} KB
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            router.delete(
                                                `/admin/master/documents/${doc.id}`,
                                            )
                                        }
                                        className="text-xs text-destructive"
                                    >
                                        Hapus
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}

AdminMaster.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Master PPDB', href: '/admin/master' },
    ],
};
