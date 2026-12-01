import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface FormField {
    id: number;
    step: number;
    section: string;
    label: string;
    name: string;
    type: string;
    is_required: boolean;
    is_sensitive: boolean;
    sort_order: number;
    is_active: boolean;
}

export default function AdminFormBuilder({ fields }: { fields: FormField[] }) {
    const form = useForm({
        step: 1,
        section: 'biodata',
        label: '',
        name: '',
        type: 'text',
        placeholder: '',
        is_required: true,
        is_sensitive: false,
        sort_order: 0,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/form-builder', {
            onSuccess: () => form.reset('label', 'name', 'placeholder'),
        });
    };

    return (
        <>
            <Head title="Form Pendaftaran Dinamis" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            Form Pendaftaran Dinamis
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Atur field pendaftaran per step. Field bertanda{' '}
                            <strong>Sensitif</strong> otomatis dienkripsi
                            AES-256 & di-hash (HMAC-SHA256 blind index).
                        </p>
                    </div>
                    <Link
                        href="/admin/dashboard"
                        className="rounded-lg border px-3 py-1.5 text-sm"
                    >
                        Kembali
                    </Link>
                </div>

                <form
                    onSubmit={submit}
                    className="grid gap-3 rounded-xl border p-4 md:grid-cols-4"
                >
                    <input
                        type="text"
                        placeholder="Label (misal: NIK / No. KTP)"
                        value={form.data.label}
                        onChange={(e) => form.setData('label', e.target.value)}
                        className="rounded-md border px-3 py-1.5 text-sm"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Nama field (nik_ktp)"
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                        className="rounded-md border px-3 py-1.5 text-sm"
                        required
                    />
                    <select
                        value={form.data.type}
                        onChange={(e) => form.setData('type', e.target.value)}
                        className="rounded-md border px-3 py-1.5 text-sm"
                    >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="select">Select</option>
                        <option value="textarea">Textarea</option>
                        <option value="file">File</option>
                    </select>
                    <select
                        value={form.data.step}
                        onChange={(e) =>
                            form.setData('step', Number(e.target.value))
                        }
                        className="rounded-md border px-3 py-1.5 text-sm"
                    >
                        <option value={1}>Step 1 — Biodata</option>
                        <option value={2}>Step 2 — Orang Tua / Wali</option>
                        <option value={3}>Step 3 — Jalur & Jurusan</option>
                        <option value={4}>Step 4 — Berkas</option>
                    </select>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_required}
                            onChange={(e) =>
                                form.setData('is_required', e.target.checked)
                            }
                        />
                        Wajib diisi
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={form.data.is_sensitive}
                            onChange={(e) =>
                                form.setData('is_sensitive', e.target.checked)
                            }
                        />
                        Data Sensitif (Enkripsi + Hash)
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground md:col-span-2"
                    >
                        Tambah Field Dinamis
                    </button>
                </form>

                <div className="space-y-2">
                    {fields.map((field) => (
                        <div
                            key={field.id}
                            className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm"
                        >
                            <div>
                                <span className="font-medium">
                                    {field.label}
                                </span>{' '}
                                <code className="text-xs text-muted-foreground">
                                    ({field.name})
                                </code>{' '}
                                · Step {field.step} · {field.type}
                                {field.is_sensitive ? ' · 🔒 Terenkripsi' : ''}
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.patch(
                                            `/admin/form-builder/${field.id}/toggle`,
                                        )
                                    }
                                    className="text-xs underline"
                                >
                                    {field.is_active
                                        ? 'Nonaktifkan'
                                        : 'Aktifkan'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        router.delete(
                                            `/admin/form-builder/${field.id}`,
                                        )
                                    }
                                    className="text-xs text-destructive"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

AdminFormBuilder.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'Form Dinamis', href: '/admin/form-builder' },
    ],
};
