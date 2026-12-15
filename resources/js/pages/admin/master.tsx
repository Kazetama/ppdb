import { Head, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    FileCheck2,
    FileSpreadsheet,
    GitBranch,
    Lock,
    Plus,
    Trash2,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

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
}

interface FormField {
    id: number;
    step: number;
    label: string;
    name: string;
    type: string;
    is_required: boolean;
    is_sensitive: boolean;
    is_active: boolean;
}

export default function AdminMaster({
    waves,
    tracks,
    majors,
    documents,
    fields,
}: {
    waves: Wave[];
    tracks: Track[];
    majors: Major[];
    documents: DocumentReq[];
    fields: FormField[];
}) {
    const [tab, setTab] = useState<'waves' | 'tracks' | 'documents' | 'fields'>(
        'waves',
    );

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
    const majorForm = useForm({ name: '', code: '', quota: 0 });
    const docForm = useForm({
        name: '',
        code: '',
        max_size_kb: 2048,
        allowed_mimes: 'pdf,jpg,jpeg,png',
    });
    const fieldForm = useForm({
        step: 1,
        section: 'biodata',
        label: '',
        name: '',
        type: 'text',
        exact_digits: '',
        placeholder: '',
        is_required: true,
        is_sensitive: false,
        sort_order: 0,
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

    const submitField = (e: FormEvent) => {
        e.preventDefault();
        fieldForm.post('/admin/form-builder', {
            onSuccess: () => fieldForm.reset('label', 'name', 'placeholder'),
        });
    };

    return (
        <>
            <Head title="Pengaturan PPDB" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Pengaturan PPDB</h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola gelombang, jalur, jurusan, syarat berkas, dan
                            formulir dinamis dalam satu halaman.
                        </p>
                    </div>

                    <ToggleGroup
                        type="single"
                        value={tab}
                        onValueChange={(v) => {
                            if (
                                v === 'waves' ||
                                v === 'tracks' ||
                                v === 'documents' ||
                                v === 'fields'
                            ) {
                                setTab(v);
                            }
                        }}
                        className="flex-wrap rounded-xl border bg-muted/50 p-1"
                    >
                        <ToggleGroupItem
                            value="waves"
                            className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                        >
                            <Calendar className="size-4" />
                            Gelombang ({waves.length})
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="tracks"
                            className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                        >
                            <GitBranch className="size-4" />
                            Jalur & Jurusan
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="documents"
                            className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                        >
                            <FileCheck2 className="size-4" />
                            Syarat Berkas ({documents.length})
                        </ToggleGroupItem>
                        <ToggleGroupItem
                            value="fields"
                            className="gap-1.5 rounded-lg px-3 text-xs sm:text-sm"
                        >
                            <FileSpreadsheet className="size-4" />
                            Form Dinamis ({fields.length})
                        </ToggleGroupItem>
                    </ToggleGroup>
                </div>

                {tab === 'waves' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Gelombang Pendaftaran</CardTitle>
                            <CardDescription>
                                Atur periode buka-tutup pendaftaran PPDB.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={submitWave}
                                className="grid gap-3 sm:grid-cols-5"
                            >
                                <Input
                                    placeholder="Nama Gelombang"
                                    value={waveForm.data.name}
                                    onChange={(e) =>
                                        waveForm.setData('name', e.target.value)
                                    }
                                    required
                                />
                                <Input
                                    placeholder="Tahun Ajaran"
                                    value={waveForm.data.academic_year}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'academic_year',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <Input
                                    type="date"
                                    value={waveForm.data.start_date}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'start_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <Input
                                    type="date"
                                    value={waveForm.data.end_date}
                                    onChange={(e) =>
                                        waveForm.setData(
                                            'end_date',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <Button
                                    type="submit"
                                    disabled={waveForm.processing}
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Tambah
                                </Button>
                            </form>

                            <div className="space-y-2">
                                {waves.map((wave) => (
                                    <div
                                        key={wave.id}
                                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">
                                                {wave.name}
                                            </span>
                                            <Badge variant="outline">
                                                {wave.academic_year}
                                            </Badge>
                                            {wave.is_active && (
                                                <Badge className="bg-emerald-600 text-white">
                                                    Aktif
                                                </Badge>
                                            )}
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive"
                                            onClick={() =>
                                                router.delete(
                                                    `/admin/master/waves/${wave.id}`,
                                                )
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {tab === 'tracks' && (
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Jalur Pendaftaran</CardTitle>
                                <CardDescription>
                                    Zonasi, Prestasi, Afirmasi, dan Reguler.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <form
                                    onSubmit={submitTrack}
                                    className="grid gap-2 sm:grid-cols-4"
                                >
                                    <Input
                                        placeholder="Nama Jalur"
                                        value={trackForm.data.name}
                                        onChange={(e) =>
                                            trackForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <Input
                                        placeholder="Kode"
                                        value={trackForm.data.code}
                                        onChange={(e) =>
                                            trackForm.setData(
                                                'code',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Kuota"
                                        value={trackForm.data.quota}
                                        onChange={(e) =>
                                            trackForm.setData(
                                                'quota',
                                                Number(e.target.value),
                                            )
                                        }
                                        required
                                    />
                                    <Button
                                        type="submit"
                                        disabled={trackForm.processing}
                                    >
                                        Tambah
                                    </Button>
                                </form>
                                <div className="space-y-2">
                                    {tracks.map((track) => (
                                        <div
                                            key={track.id}
                                            className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm"
                                        >
                                            <span>
                                                <strong>{track.name}</strong> (
                                                {track.code}) · Kuota{' '}
                                                {track.quota}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive"
                                                onClick={() =>
                                                    router.delete(
                                                        `/admin/master/tracks/${track.id}`,
                                                    )
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Jurusan / Peminatan</CardTitle>
                                <CardDescription>
                                    Pilihan program keahlian atau peminatan
                                    siswa.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <form
                                    onSubmit={submitMajor}
                                    className="grid gap-2 sm:grid-cols-4"
                                >
                                    <Input
                                        placeholder="Nama Jurusan"
                                        value={majorForm.data.name}
                                        onChange={(e) =>
                                            majorForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <Input
                                        placeholder="Kode"
                                        value={majorForm.data.code}
                                        onChange={(e) =>
                                            majorForm.setData(
                                                'code',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <Input
                                        type="number"
                                        placeholder="Kuota"
                                        value={majorForm.data.quota}
                                        onChange={(e) =>
                                            majorForm.setData(
                                                'quota',
                                                Number(e.target.value),
                                            )
                                        }
                                        required
                                    />
                                    <Button
                                        type="submit"
                                        disabled={majorForm.processing}
                                    >
                                        Tambah
                                    </Button>
                                </form>
                                <div className="space-y-2">
                                    {majors.map((major) => (
                                        <div
                                            key={major.id}
                                            className="flex items-center justify-between rounded-xl border px-3 py-2 text-sm"
                                        >
                                            <span>
                                                <strong>{major.name}</strong> (
                                                {major.code}) · Kuota{' '}
                                                {major.quota}
                                            </span>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive"
                                                onClick={() =>
                                                    router.delete(
                                                        `/admin/master/majors/${major.id}`,
                                                    )
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {tab === 'documents' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Syarat Berkas Upload</CardTitle>
                            <CardDescription>
                                Dokumen wajib/opsional yang tampil di Smart
                                Upload Berkas pendaftar.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={submitDoc}
                                className="grid gap-3 sm:grid-cols-3"
                            >
                                <Input
                                    placeholder="Nama Berkas (misal: Kartu Keluarga)"
                                    value={docForm.data.name}
                                    onChange={(e) =>
                                        docForm.setData('name', e.target.value)
                                    }
                                    required
                                />
                                <Input
                                    placeholder="Kode (KK)"
                                    value={docForm.data.code}
                                    onChange={(e) =>
                                        docForm.setData('code', e.target.value)
                                    }
                                    required
                                />
                                <Button
                                    type="submit"
                                    disabled={docForm.processing}
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Tambah Syarat Berkas
                                </Button>
                            </form>
                            <div className="space-y-2">
                                {documents.map((doc) => (
                                    <div
                                        key={doc.id}
                                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
                                    >
                                        <div>
                                            <span className="font-medium">
                                                {doc.name}
                                            </span>{' '}
                                            <Badge variant="outline">
                                                {doc.code}
                                            </Badge>{' '}
                                            · Max {doc.max_size_kb} KB
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive"
                                            onClick={() =>
                                                router.delete(
                                                    `/admin/master/documents/${doc.id}`,
                                                )
                                            }
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {tab === 'fields' && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Form Pendaftaran Dinamis</CardTitle>
                            <CardDescription>
                                Field bertanda Sensitif otomatis dienkripsi
                                AES-256 & di-hash (HMAC-SHA256 blind index).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <form
                                onSubmit={submitField}
                                className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-4"
                            >
                                <Input
                                    placeholder="Label (misal: NIK / No. KTP)"
                                    value={fieldForm.data.label}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'label',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <Input
                                    placeholder="Nama field (nik_ktp)"
                                    value={fieldForm.data.name}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                                <select
                                    value={fieldForm.data.type}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'type',
                                            e.target.value,
                                        )
                                    }
                                    className="rounded-md border bg-background px-3 py-1.5 text-sm"
                                >
                                    <option value="text">Text</option>
                                    <option value="number">Number</option>
                                    <option value="date">Date</option>
                                    <option value="textarea">Textarea</option>
                                </select>
                                <select
                                    value={fieldForm.data.step}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'step',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="rounded-md border bg-background px-3 py-1.5 text-sm"
                                >
                                    <option value={1}>Step 1 — Biodata</option>
                                    <option value={2}>
                                        Step 2 — Orang Tua / Wali
                                    </option>
                                </select>
                                {fieldForm.data.type === 'number' && (
                                    <Input
                                        type="number"
                                        min={1}
                                        max={50}
                                        placeholder="Tepat berapa digit (misal: 16)"
                                        value={fieldForm.data.exact_digits}
                                        onChange={(e) =>
                                            fieldForm.setData(
                                                'exact_digits',
                                                e.target.value,
                                            )
                                        }
                                    />
                                )}
                                <Label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={fieldForm.data.is_required}
                                        onCheckedChange={(c) =>
                                            fieldForm.setData(
                                                'is_required',
                                                Boolean(c),
                                            )
                                        }
                                    />
                                    Wajib diisi
                                </Label>
                                <Label className="flex items-center gap-2 text-sm">
                                    <Checkbox
                                        checked={fieldForm.data.is_sensitive}
                                        onCheckedChange={(c) =>
                                            fieldForm.setData(
                                                'is_sensitive',
                                                Boolean(c),
                                            )
                                        }
                                    />
                                    Data Sensitif (Enkripsi + Hash)
                                </Label>
                                <Button
                                    type="submit"
                                    disabled={fieldForm.processing}
                                    className="sm:col-span-2"
                                >
                                    <Plus className="mr-1.5 size-4" />
                                    Tambah Field Dinamis
                                </Button>
                            </form>

                            <div className="space-y-2">
                                {fields.map((field) => (
                                    <div
                                        key={field.id}
                                        className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-medium">
                                                {field.label}
                                            </span>
                                            <code className="text-xs text-muted-foreground">
                                                ({field.name})
                                            </code>
                                            <Badge variant="outline">
                                                Step {field.step}
                                            </Badge>
                                            <Badge variant="secondary">
                                                {field.type}
                                            </Badge>
                                            {field.is_sensitive && (
                                                <Badge className="gap-1 bg-emerald-600 text-white">
                                                    <Lock className="size-3" />
                                                    Terenkripsi
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    router.patch(
                                                        `/admin/form-builder/${field.id}/toggle`,
                                                    )
                                                }
                                            >
                                                {field.is_active
                                                    ? 'Nonaktifkan'
                                                    : 'Aktifkan'}
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="text-destructive"
                                                onClick={() =>
                                                    router.delete(
                                                        `/admin/form-builder/${field.id}`,
                                                    )
                                                }
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

AdminMaster.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Pengaturan PPDB', href: '/admin/master' },
    ],
};
