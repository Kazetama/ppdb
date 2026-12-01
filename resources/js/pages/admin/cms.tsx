import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

interface CmsSettings {
    school_name: string;
    hero_title: string;
    hero_subtitle: string;
    announcement_banner: string;
    whatsapp_helpdesk: string;
    school_address: string;
}

export default function AdminCms({ settings }: { settings: CmsSettings }) {
    const form = useForm<CmsSettings>(settings);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.put('/admin/cms');
    };

    return (
        <>
            <Head title="CMS Web Portal PPDB" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            CMS Web Portal PPDB
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Atur identitas sekolah, konten halaman depan,
                            pengumuman, dan kontak WhatsApp helpdesk.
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
                    className="grid max-w-2xl gap-4 rounded-xl border p-6"
                >
                    <label className="grid gap-1 text-sm">
                        <span>Nama Sekolah</span>
                        <input
                            type="text"
                            value={form.data.school_name}
                            onChange={(e) =>
                                form.setData('school_name', e.target.value)
                            }
                            className="rounded-md border px-3 py-2"
                            required
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Judul Hero</span>
                        <input
                            type="text"
                            value={form.data.hero_title}
                            onChange={(e) =>
                                form.setData('hero_title', e.target.value)
                            }
                            className="rounded-md border px-3 py-2"
                            required
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Subjudul Hero</span>
                        <textarea
                            value={form.data.hero_subtitle}
                            onChange={(e) =>
                                form.setData('hero_subtitle', e.target.value)
                            }
                            className="rounded-md border px-3 py-2"
                            rows={2}
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Banner Pengumuman</span>
                        <input
                            type="text"
                            value={form.data.announcement_banner}
                            onChange={(e) =>
                                form.setData(
                                    'announcement_banner',
                                    e.target.value,
                                )
                            }
                            className="rounded-md border px-3 py-2"
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Nomor WhatsApp Helpdesk</span>
                        <input
                            type="text"
                            value={form.data.whatsapp_helpdesk}
                            onChange={(e) =>
                                form.setData(
                                    'whatsapp_helpdesk',
                                    e.target.value,
                                )
                            }
                            className="rounded-md border px-3 py-2"
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Alamat Sekolah</span>
                        <textarea
                            value={form.data.school_address}
                            onChange={(e) =>
                                form.setData('school_address', e.target.value)
                            }
                            className="rounded-md border px-3 py-2"
                            rows={2}
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
                    >
                        Simpan Pengaturan CMS
                    </button>
                </form>
            </div>
        </>
    );
}

AdminCms.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin/dashboard' },
        { title: 'CMS Web', href: '/admin/cms' },
    ],
};
