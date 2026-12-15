import { router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export interface FeeComponentRow {
    label: string;
    value: string;
}

export interface AdminFeePlan {
    id: number;
    name: string;
    badge: string;
    subtitle: string | null;
    monthly_fee: string;
    registration_fee: string;
    components: FeeComponentRow[];
    cta_label: string;
    is_featured: boolean;
}

const emptyPlan = {
    name: '',
    badge: 'Jalur Pendaftaran',
    subtitle: '',
    monthly_fee: '',
    registration_fee: 'Gratis (Rp 0)',
    cta_label: 'Daftar Sekarang',
    is_featured: false,
    components: [
        { label: 'SPP Bulanan', value: 'Rp 850.000 / bulan' },
    ] as FeeComponentRow[],
};

export function FeePlansManager({ feePlans }: { feePlans: AdminFeePlan[] }) {
    const [dialogMode, setDialogMode] = useState<'create' | 'edit' | null>(
        null,
    );
    const [editingId, setEditingId] = useState<number | null>(null);

    const form = useForm(emptyPlan);

    const openCreate = () => {
        setEditingId(null);
        form.setData(emptyPlan);
        setDialogMode('create');
    };

    const openEdit = (plan: AdminFeePlan) => {
        setEditingId(plan.id);
        form.setData({
            name: plan.name,
            badge: plan.badge,
            subtitle: plan.subtitle ?? '',
            monthly_fee: plan.monthly_fee,
            registration_fee: plan.registration_fee,
            cta_label: plan.cta_label,
            is_featured: plan.is_featured,
            components:
                plan.components.length > 0
                    ? plan.components
                    : [{ label: '', value: '' }],
        });
        setDialogMode('edit');
    };

    const updateComponentRow = (
        idx: number,
        key: 'label' | 'value',
        val: string,
    ) => {
        const next = form.data.components.map((row, i) =>
            i === idx ? { ...row, [key]: val } : row,
        );
        form.setData('components', next);
    };

    const addComponentRow = () => {
        form.setData('components', [
            ...form.data.components,
            { label: '', value: '' },
        ]);
    };

    const removeComponentRow = (idx: number) => {
        if (form.data.components.length <= 1) {
            return;
        }
        form.setData(
            'components',
            form.data.components.filter((_, i) => i !== idx),
        );
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (dialogMode === 'edit' && editingId !== null) {
            form.put(`/admin/master/fee-plans/${editingId}`, {
                preserveScroll: true,
                onSuccess: () => setDialogMode(null),
            });
            return;
        }

        form.post('/admin/master/fee-plans', {
            preserveScroll: true,
            onSuccess: () => setDialogMode(null),
        });
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <CardTitle>Transparansi Biaya & Beasiswa</CardTitle>
                        <CardDescription>
                            Atur rincian biaya jalur reguler, prestasi, atau
                            beasiswa. Perubahan langsung tampil di halaman depan
                            PPDB.
                        </CardDescription>
                    </div>
                    <Button type="button" onClick={openCreate}>
                        <Plus className="mr-1.5 size-4" />
                        Tambah Paket Biaya
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                    {feePlans.map((plan) => (
                        <div
                            key={plan.id}
                            className={`flex flex-col justify-between rounded-xl border p-5 ${
                                plan.is_featured
                                    ? 'border-blue-600/50 bg-blue-500/5'
                                    : 'bg-card'
                            }`}
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge
                                            variant={
                                                plan.is_featured
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {plan.badge}
                                        </Badge>
                                        {plan.is_featured && (
                                            <Badge variant="outline">
                                                Unggulan
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => openEdit(plan)}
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
                                                    `/admin/master/fee-plans/${plan.id}`,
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

                                <h3 className="mt-3 text-lg font-bold">
                                    {plan.name}
                                </h3>
                                {plan.subtitle && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {plan.subtitle}
                                    </p>
                                )}

                                <div className="mt-3 rounded-lg border bg-muted/40 px-3 py-2 text-sm">
                                    <span className="text-xs text-muted-foreground">
                                        Estimasi SPP Bulanan:{' '}
                                    </span>
                                    <strong className="font-semibold">
                                        {plan.monthly_fee}
                                    </strong>
                                </div>

                                <ul className="mt-4 space-y-2 text-xs">
                                    {plan.components.map((row, idx) => (
                                        <li
                                            key={`${plan.id}-${idx}`}
                                            className="flex items-center justify-between gap-2 border-b pb-1.5"
                                        >
                                            <span className="text-muted-foreground">
                                                {row.label}
                                            </span>
                                            <span className="font-medium">
                                                {row.value}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>

                <Dialog
                    open={dialogMode !== null}
                    onOpenChange={(open) => !open && setDialogMode(null)}
                >
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>
                                {dialogMode === 'edit'
                                    ? 'Edit Paket Biaya & Beasiswa'
                                    : 'Tambah Paket Biaya Baru'}
                            </DialogTitle>
                            <DialogDescription>
                                Isi nominal dan rincian komponen biaya yang
                                ingin ditampilkan kepada orang tua.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="space-y-1">
                                    <Label>Nama Jalur / Paket</Label>
                                    <Input
                                        placeholder="Jalur Reguler"
                                        value={form.data.name}
                                        onChange={(e) =>
                                            form.setData('name', e.target.value)
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label>Badge Label</Label>
                                    <Input
                                        placeholder="Umum & Zonasi"
                                        value={form.data.badge}
                                        onChange={(e) =>
                                            form.setData(
                                                'badge',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label>Estimasi SPP Bulanan</Label>
                                    <Input
                                        placeholder="Rp 850.000"
                                        value={form.data.monthly_fee}
                                        onChange={(e) =>
                                            form.setData(
                                                'monthly_fee',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <div className="space-y-1">
                                    <Label>Teks Tombol CTA</Label>
                                    <Input
                                        placeholder="Daftar Jalur Reguler"
                                        value={form.data.cta_label}
                                        onChange={(e) =>
                                            form.setData(
                                                'cta_label',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <Label>Deskripsi Singkat</Label>
                                <textarea
                                    rows={2}
                                    value={form.data.subtitle}
                                    onChange={(e) =>
                                        form.setData('subtitle', e.target.value)
                                    }
                                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                                />
                            </div>

                            <Label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={form.data.is_featured}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'is_featured',
                                            Boolean(checked),
                                        )
                                    }
                                />
                                Sorot sebagai Kartu Unggulan (Highlight Biru Tua
                                di Landing Page)
                            </Label>

                            <div className="space-y-2 rounded-xl border bg-muted/25 p-3">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-semibold">
                                        Komponen Rincian Biaya
                                    </Label>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addComponentRow}
                                    >
                                        <Plus className="mr-1 size-3.5" />
                                        Tambah Baris
                                    </Button>
                                </div>
                                <div className="space-y-2">
                                    {form.data.components.map((row, idx) => (
                                        <div
                                            key={idx}
                                            className="grid grid-cols-12 items-center gap-2"
                                        >
                                            <Input
                                                placeholder="Komponen (misal: Dana Pengembangan)"
                                                value={row.label}
                                                onChange={(e) =>
                                                    updateComponentRow(
                                                        idx,
                                                        'label',
                                                        e.target.value,
                                                    )
                                                }
                                                className="col-span-6"
                                                required
                                            />
                                            <Input
                                                placeholder="Nominal / Keterangan"
                                                value={row.value}
                                                onChange={(e) =>
                                                    updateComponentRow(
                                                        idx,
                                                        'value',
                                                        e.target.value,
                                                    )
                                                }
                                                className="col-span-5"
                                                required
                                            />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    removeComponentRow(idx)
                                                }
                                                className="col-span-1 text-destructive"
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setDialogMode(null)}
                                >
                                    Batal
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    Simpan Paket Biaya
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
