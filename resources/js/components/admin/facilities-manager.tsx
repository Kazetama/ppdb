import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface AdminFacility {
    id: number;
    category: 'Ruang Kelas' | 'Laboratorium' | 'Olahraga & Seni';
    title: string;
    caption: string;
    image_path: string;
    image_url: string;
    is_active: boolean;
}

const CATEGORIES = ['Ruang Kelas', 'Laboratorium', 'Olahraga & Seni'] as const;

export function FacilitiesManager({
    facilities,
}: {
    facilities: AdminFacility[];
}) {
    const [editing, setEditing] = useState<AdminFacility | null>(null);

    const createForm = useForm<{
        category: string;
        title: string;
        caption: string;
        image_url: string;
        image: File | null;
    }>({
        category: 'Ruang Kelas',
        title: '',
        caption: '',
        image_url: '',
        image: null,
    });

    const editForm = useForm<{
        category: string;
        title: string;
        caption: string;
        image_url: string;
        image: File | null;
    }>({
        category: 'Ruang Kelas',
        title: '',
        caption: '',
        image_url: '',
        image: null,
    });

    const openEdit = (facility: AdminFacility) => {
        setEditing(facility);
        editForm.setData({
            category: facility.category,
            title: facility.title,
            caption: facility.caption,
            image_url: facility.image_path.startsWith('http')
                ? facility.image_path
                : '',
            image: null,
        });
    };

    const submitCreate = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/master/facilities', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => createForm.reset(),
        });
    };

    const submitEdit = (e: FormEvent) => {
        e.preventDefault();
        if (!editing) {
            return;
        }
        editForm.post(`/admin/master/facilities/${editing.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setEditing(null),
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Fasilitas & Galeri Kampus</CardTitle>
                <CardDescription>
                    Kelola foto dan keterangan fasilitas yang tampil di halaman
                    depan. Anda bisa mengunggah foto langsung atau menempelkan
                    URL gambar.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <form
                    onSubmit={submitCreate}
                    className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-4"
                >
                    <select
                        value={createForm.data.category}
                        onChange={(e) =>
                            createForm.setData('category', e.target.value)
                        }
                        className="rounded-md border bg-background px-3 py-2 text-sm"
                    >
                        {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                    <Input
                        placeholder="Judul Fasilitas (misal: Lab Coding)"
                        value={createForm.data.title}
                        onChange={(e) =>
                            createForm.setData('title', e.target.value)
                        }
                        required
                    />
                    <Input
                        placeholder="URL Gambar (opsional jika upload)"
                        value={createForm.data.image_url}
                        onChange={(e) =>
                            createForm.setData('image_url', e.target.value)
                        }
                    />
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border bg-background px-3 py-2 text-xs font-medium hover:bg-muted">
                        <Upload className="size-3.5" />
                        <span className="truncate">
                            {createForm.data.image
                                ? createForm.data.image.name
                                : 'Upload Foto (JPG/PNG)'}
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                                createForm.setData(
                                    'image',
                                    e.target.files?.[0] ?? null,
                                )
                            }
                        />
                    </label>
                    <Input
                        placeholder="Deskripsi singkat fasilitas..."
                        value={createForm.data.caption}
                        onChange={(e) =>
                            createForm.setData('caption', e.target.value)
                        }
                        className="sm:col-span-2 lg:col-span-3"
                        required
                    />
                    <Button type="submit" disabled={createForm.processing}>
                        <Plus className="mr-1.5 size-4" />
                        Tambah Fasilitas
                    </Button>
                </form>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {facilities.map((facility) => (
                        <div
                            key={facility.id}
                            className="overflow-hidden rounded-xl border bg-card"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-muted">
                                <img
                                    src={facility.image_url}
                                    alt={facility.title}
                                    className="size-full object-cover"
                                    loading="lazy"
                                />
                            </div>
                            <div className="space-y-2 p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <Badge variant="secondary">
                                        {facility.category}
                                    </Badge>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => openEdit(facility)}
                                        >
                                            <Pencil className="size-3.5" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive"
                                            onClick={() =>
                                                router.delete(
                                                    `/admin/master/facilities/${facility.id}`,
                                                    {
                                                        preserveScroll: true,
                                                    },
                                                )
                                            }
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                <h3 className="font-semibold">
                                    {facility.title}
                                </h3>
                                <p className="line-clamp-2 text-xs text-muted-foreground">
                                    {facility.caption}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                <Dialog
                    open={editing !== null}
                    onOpenChange={(open) => !open && setEditing(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Fasilitas Kampus</DialogTitle>
                            <DialogDescription>
                                Perbarui informasi atau ganti foto fasilitas.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={submitEdit} className="space-y-3">
                            <div className="space-y-1">
                                <Label>Kategori</Label>
                                <select
                                    value={editForm.data.category}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'category',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                >
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-1">
                                <Label>Judul Fasilitas</Label>
                                <Input
                                    value={editForm.data.title}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Deskripsi</Label>
                                <textarea
                                    rows={3}
                                    value={editForm.data.caption}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'caption',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                    required
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>URL Gambar (opsional)</Label>
                                <Input
                                    value={editForm.data.image_url}
                                    onChange={(e) =>
                                        editForm.setData(
                                            'image_url',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="https://..."
                                />
                            </div>
                            <div className="space-y-1">
                                <Label>Atau Upload Foto Baru</Label>
                                <Input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        editForm.setData(
                                            'image',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditing(null)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={editForm.processing}
                                >
                                    Simpan Perubahan
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
