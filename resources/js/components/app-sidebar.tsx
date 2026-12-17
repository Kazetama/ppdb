import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    ClipboardList,
    Database,
    FolderGit2,
    Globe,
    LayoutGrid,
    Megaphone,
    QrCode,
    Users,
    Wallet,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const defaultNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/admin/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Pengaturan PPDB',
        href: '/admin/master',
        icon: Database,
    },
    {
        title: 'Konten Web',
        href: '/admin/facilities',
        icon: Globe,
        items: [
            {
                title: 'Fasilitas Kampus',
                href: '/admin/facilities',
                icon: Building2,
            },
            {
                title: 'Biaya & Beasiswa',
                href: '/admin/fee-plans',
                icon: Wallet,
            },
        ],
    },
    {
        title: 'Manajemen User',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Pengumuman & Export',
        href: '/admin/announcements',
        icon: Megaphone,
    },
];

const panitiaNavItems: NavItem[] = [
    {
        title: 'Antrean Verifikasi',
        href: '/panitia/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Smart QR Scanner',
        href: '/panitia/scanner',
        icon: QrCode,
    },
];

const pendaftarNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/pendaftar/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Formulir PPDB',
        href: '/pendaftar/wizard',
        icon: ClipboardList,
    },
    {
        title: 'Kartu Peserta QR',
        href: '/pendaftar/card',
        icon: QrCode,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository PPDB',
        href: 'https://github.com/Kazetama/ppdb',
        icon: FolderGit2,
    },
    {
        title: 'Panduan PPDB',
        href: '/',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: { roles?: string[] } }>().props;
    const isSuperAdmin = auth?.roles?.includes('super-admin') ?? false;
    const isPanitia = auth?.roles?.includes('panitia') ?? false;
    const isPendaftar = auth?.roles?.includes('pendaftar') ?? false;
    const mainNavItems = isSuperAdmin
        ? adminNavItems
        : isPanitia
          ? panitiaNavItems
          : isPendaftar
            ? pendaftarNavItems
            : defaultNavItems;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
