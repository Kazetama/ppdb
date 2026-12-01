import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Database,
    FileSpreadsheet,
    FolderGit2,
    Globe,
    LayoutGrid,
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
        title: 'Master PPDB',
        href: '/admin/master',
        icon: Database,
    },
    {
        title: 'Form Dinamis',
        href: '/admin/form-builder',
        icon: FileSpreadsheet,
    },
    {
        title: 'CMS Web',
        href: '/admin/cms',
        icon: Globe,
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
    const mainNavItems = isSuperAdmin ? adminNavItems : defaultNavItems;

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
