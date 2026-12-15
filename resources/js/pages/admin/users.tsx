import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Search, Shield, Trash2, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface ManagedUser {
    id: number;
    name: string;
    email: string;
    role: string;
}

export default function AdminUsers({
    users,
    roles,
}: {
    users: ManagedUser[];
    roles: string[];
}) {
    const [search, setSearch] = useState('');
    const [userToDelete, setUserToDelete] = useState<ManagedUser | null>(null);
    const form = useForm({
        name: '',
        email: '',
        password: '',
        role: 'panitia',
    });

    const filteredUsers = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) {
            return users;
        }
        return users.filter(
            (u) =>
                u.name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.role.toLowerCase().includes(q),
        );
    }, [users, search]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.post('/admin/users', {
            onSuccess: () => form.reset('name', 'email', 'password'),
        });
    };

    return (
        <>
            <Head title="Manajemen User & Role" />
            <div className="flex flex-1 flex-col gap-6 p-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        Manajemen User & Role
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Tambah akun Panitia PPDB baru atau ubah hak akses role
                        pengguna.
                    </p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <UserPlus className="size-4 text-emerald-600" />
                            Tambah Akun Baru (Panitia / Admin)
                        </CardTitle>
                        <CardDescription>
                            Akun baru langsung aktif dan dapat login menggunakan
                            email & password.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={submit}
                            className="grid gap-3 sm:grid-cols-5"
                        >
                            <Input
                                placeholder="Nama Lengkap"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                required
                            />
                            <Input
                                type="email"
                                placeholder="Email (panitia2@ppdb.test)"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                required
                            />
                            <Input
                                type="password"
                                placeholder="Password (min 8 karakter)"
                                value={form.data.password}
                                onChange={(e) =>
                                    form.setData('password', e.target.value)
                                }
                                required
                            />
                            <select
                                value={form.data.role}
                                onChange={(e) =>
                                    form.setData('role', e.target.value)
                                }
                                className="rounded-md border bg-background px-3 py-1.5 text-sm"
                            >
                                {roles.map((role) => (
                                    <option key={role} value={role}>
                                        {role}
                                    </option>
                                ))}
                            </select>
                            <Button type="submit" disabled={form.processing}>
                                <Plus className="mr-1.5 size-4" />
                                Tambah Akun
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-base">
                                    <Shield className="size-4 text-sky-600" />
                                    Daftar Pengguna ({filteredUsers.length})
                                </CardTitle>
                                <CardDescription>
                                    Ubah role pengguna langsung dari dropdown di
                                    kanan.
                                </CardDescription>
                            </div>
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
                                <Input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama, email, role..."
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {filteredUsers.map((user) => (
                            <div
                                key={user.id}
                                className="flex flex-col justify-between gap-3 rounded-xl border px-4 py-3 text-sm sm:flex-row sm:items-center"
                            >
                                <div>
                                    <div className="flex items-center gap-2 font-medium">
                                        {user.name}
                                        <Badge variant="outline">
                                            {user.role}
                                        </Badge>
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {user.email}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <select
                                        value={user.role}
                                        onChange={(e) =>
                                            router.patch(
                                                `/admin/users/${user.id}/role`,
                                                { role: e.target.value },
                                                { preserveScroll: true },
                                            )
                                        }
                                        className="rounded-md border bg-background px-2.5 py-1 text-xs"
                                    >
                                        {roles.map((role) => (
                                            <option key={role} value={role}>
                                                {role}
                                            </option>
                                        ))}
                                    </select>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive"
                                        onClick={() => setUserToDelete(user)}
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                <Dialog
                    open={userToDelete !== null}
                    onOpenChange={(open) => !open && setUserToDelete(null)}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Konfirmasi Hapus Pengguna</DialogTitle>
                            <DialogDescription>
                                Apakah Anda yakin ingin menghapus akun{' '}
                                <strong className="text-foreground">
                                    {userToDelete?.name}
                                </strong>{' '}
                                ({userToDelete?.email})? Tindakan ini tidak
                                dapat dibatalkan.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setUserToDelete(null)}
                            >
                                Tidak, Batal
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => {
                                    if (!userToDelete) {
                                        return;
                                    }
                                    router.delete(
                                        `/admin/users/${userToDelete.id}`,
                                        {
                                            preserveScroll: true,
                                            onFinish: () =>
                                                setUserToDelete(null),
                                        },
                                    );
                                }}
                            >
                                Ya, Hapus
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}

AdminUsers.layout = {
    breadcrumbs: [
        { title: 'Overview PPDB', href: '/admin/dashboard' },
        { title: 'Manajemen User', href: '/admin/users' },
    ],
};
