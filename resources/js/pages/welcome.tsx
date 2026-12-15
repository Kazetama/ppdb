import { Head, Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    ArrowRight,
    Award,
    BookOpenCheck,
    CalendarDays,
    Check,
    ChevronDown,
    Clock,
    Compass,
    Download,
    GraduationCap,
    HeartHandshake,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Phone,
    Quote,
    ShieldCheck,
    Sparkles,
    Trophy,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import type { FacilityItem, FeePlanItem } from '@/data/landing-ppdb';
import {
    ADMISSION_STEPS,
    BENTO_ADVANTAGES,
    FACILITIES,
    FACILITY_CATEGORIES,
    FAQ_ITEMS,
    FEE_PLANS,
    HERO_CONTENT,
    NAV_LINKS,
    SCHEDULE_WAVES,
    SCHOOL_PROFILE,
    TESTIMONIALS,
} from '@/data/landing-ppdb';
import { dashboard, login, register } from '@/routes';

interface CmsProps {
    school_name: string | null;
    hero_title: string | null;
    hero_subtitle: string | null;
    school_address: string | null;
    whatsapp_helpdesk: string | null;
}

interface Wave {
    id: number;
    name: string;
    academic_year: string;
    end_date: string;
}

interface Track {
    id: number;
    name: string;
    code: string;
    quota: number;
    description: string | null;
}

interface Major {
    id: number;
    name: string;
    code: string;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: EASE_EDITORIAL },
    },
};

const advantageIcons = {
    kurikulum: Sparkles,
    lingkungan: ShieldCheck,
    ekskul: Trophy,
    karier: Compass,
    mentoring: HeartHandshake,
};

function formatDateId(value: string): string {
    const parsed = new Date(`${value.slice(0, 10)}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function Welcome({
    cms,
    activeWave,
    tracks,
    majors,
    facilities: serverFacilities = [],
    feePlans: serverFeePlans = [],
}: {
    cms: CmsProps;
    activeWave: Wave | null;
    tracks: Track[];
    majors: Major[];
    facilities?: FacilityItem[];
    feePlans?: FeePlanItem[];
}) {
    const { auth } = usePage<{ auth: { user: unknown } }>().props;
    const [activeCategory, setActiveCategory] =
        useState<(typeof FACILITY_CATEGORIES)[number]>('Ruang Kelas');
    const [openFaqId, setOpenFaqId] = useState<string | null>(
        FAQ_ITEMS[0]?.id ?? null,
    );
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [brochureOpen, setBrochureOpen] = useState(false);

    const schoolName = cms.school_name?.trim() || SCHOOL_PROFILE.name;
    const heroHeadline = cms.hero_title?.trim() || HERO_CONTENT.headline;
    const heroSubtitle = cms.hero_subtitle?.trim() || HERO_CONTENT.subheadline;
    const schoolAddress = cms.school_address?.trim() || SCHOOL_PROFILE.address;
    const waDigits = (
        cms.whatsapp_helpdesk?.trim() || SCHOOL_PROFILE.whatsappNumber
    ).replace(/\D/g, '');
    const waUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Halo Panitia PPDB ${schoolName}, saya ingin bertanya mengenai informasi pendaftaran siswa baru TA ${SCHOOL_PROFILE.academicYear}.`,
    )}`;

    const ctaHref = auth?.user ? dashboard() : register();
    const facilityList =
        serverFacilities.length > 0 ? serverFacilities : FACILITIES;
    const feePlanList = serverFeePlans.length > 0 ? serverFeePlans : FEE_PLANS;
    const filteredFacilities = facilityList.filter(
        (item) => item.category === activeCategory,
    );

    return (
        <>
            <Head
                title={`PPDB ${schoolName} — Tahun Ajaran ${activeWave?.academic_year ?? SCHOOL_PROFILE.academicYear}`}
            />

            <div className="min-h-screen bg-[#F8FAFC] text-[#111827] selection:bg-[#1E3A8A] selection:text-white">
                {/* 1. Floating Glass Navbar */}
                <div className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
                    <header className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl border border-[#E5E7EB]/90 bg-white/85 px-4 shadow-[0_8px_30px_rgb(30,58,138,0.08)] backdrop-blur-md sm:px-6">
                        <Link href="/" className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-white shadow-sm">
                                <GraduationCap className="size-5" />
                            </span>
                            <div className="leading-tight">
                                <span className="block font-[family-name:var(--font-display)] text-sm font-bold tracking-tight text-[#1E3A8A] sm:text-base">
                                    {schoolName}
                                </span>
                                <span className="hidden text-[11px] font-medium text-[#6B7280] sm:block">
                                    PPDB TA{' '}
                                    {activeWave?.academic_year ??
                                        SCHOOL_PROFILE.academicYear}
                                </span>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-7 text-sm font-medium text-[#4B5563] lg:flex">
                            {NAV_LINKS.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="transition-colors hover:text-[#1E3A8A]"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        <div className="flex items-center gap-2">
                            {auth?.user ? (
                                <Button
                                    className="rounded-xl bg-[#2563EB] px-4 font-semibold text-white shadow-sm hover:bg-[#1D4ED8]"
                                    asChild
                                >
                                    <Link href={dashboard()}>
                                        Dashboard
                                        <ArrowRight className="ml-1.5 size-4" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        variant="ghost"
                                        className="hidden rounded-xl text-[#1E3A8A] hover:bg-[#1E3A8A]/5 sm:inline-flex"
                                        asChild
                                    >
                                        <Link href={login()}>Masuk</Link>
                                    </Button>
                                    <Button
                                        className="rounded-xl bg-[#2563EB] px-4 font-semibold text-white shadow-sm shadow-[#2563EB]/25 hover:bg-[#1D4ED8]"
                                        asChild
                                    >
                                        <Link href={register()}>
                                            Daftar Sekarang
                                        </Link>
                                    </Button>
                                </>
                            )}

                            {/* Mobile Navigation Drawer */}
                            <Sheet
                                open={mobileMenuOpen}
                                onOpenChange={setMobileMenuOpen}
                            >
                                <SheetTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Buka menu navigasi"
                                        className="rounded-xl text-[#1E3A8A] lg:hidden"
                                    >
                                        <Menu className="size-5" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent
                                    side="right"
                                    className="bg-[#F8FAFC] text-[#111827]"
                                >
                                    <SheetHeader className="text-left">
                                        <SheetTitle className="font-[family-name:var(--font-display)] text-[#1E3A8A]">
                                            {schoolName}
                                        </SheetTitle>
                                    </SheetHeader>
                                    <div className="mt-6 flex flex-col gap-2 px-4">
                                        {NAV_LINKS.map((item) => (
                                            <a
                                                key={item.href}
                                                href={item.href}
                                                onClick={() =>
                                                    setMobileMenuOpen(false)
                                                }
                                                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#374151] transition hover:bg-white hover:text-[#1E3A8A]"
                                            >
                                                {item.label}
                                            </a>
                                        ))}
                                        <div className="mt-4 flex flex-col gap-2 border-t border-[#E5E7EB] pt-4">
                                            {!auth?.user && (
                                                <Button
                                                    variant="outline"
                                                    className="w-full rounded-xl"
                                                    asChild
                                                >
                                                    <Link href={login()}>
                                                        Masuk Akun Pendaftar
                                                    </Link>
                                                </Button>
                                            )}
                                            <Button
                                                className="w-full rounded-xl bg-[#2563EB] font-semibold text-white hover:bg-[#1D4ED8]"
                                                asChild
                                            >
                                                <Link href={ctaHref}>
                                                    {auth?.user
                                                        ? 'Buka Dashboard'
                                                        : 'Mulai Pendaftaran Online'}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    </header>
                </div>

                <main>
                    {/* 2. Hero Section (Asymmetric Split Layout) */}
                    <section className="relative overflow-hidden px-4 pt-10 pb-20 sm:px-6 lg:pt-16 lg:pb-28">
                        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-10">
                            {/* Left Column */}
                            <motion.div
                                initial="hidden"
                                animate="visible"
                                variants={fadeUp}
                                className="space-y-7 lg:col-span-6"
                            >
                                <div className="inline-flex items-center gap-2.5 rounded-full border border-[#1E3A8A]/15 bg-white px-4 py-1.5 text-xs font-semibold text-[#1E3A8A] shadow-xs sm:text-sm">
                                    <span className="relative flex size-2.5">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563EB] opacity-75" />
                                        <span className="relative inline-flex size-2.5 rounded-full bg-[#2563EB]" />
                                    </span>
                                    {activeWave
                                        ? `${activeWave.name} Dibuka — Kuota Terbatas`
                                        : HERO_CONTENT.badgeFallback}
                                </div>

                                <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.1] font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-5xl lg:text-[3.5rem]">
                                    {heroHeadline}
                                </h1>

                                <p className="max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg">
                                    {heroSubtitle}
                                </p>

                                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                                    <Button
                                        size="lg"
                                        className="h-12 rounded-xl bg-[#2563EB] px-6 text-base font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition hover:-translate-y-0.5 hover:bg-[#1D4ED8]"
                                        asChild
                                    >
                                        <Link href={ctaHref}>
                                            {auth?.user
                                                ? 'Lanjutkan Pendaftaran'
                                                : 'Mulai Pendaftaran Online'}
                                            <ArrowRight className="ml-2 size-4" />
                                        </Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        size="lg"
                                        variant="outline"
                                        onClick={() => setBrochureOpen(true)}
                                        className="h-12 rounded-xl border-[#1E3A8A]/20 bg-white px-6 text-base font-medium text-[#1E3A8A] hover:bg-[#1E3A8A]/5"
                                    >
                                        <Download className="mr-2 size-4" />
                                        Unduh Brosur PDF
                                    </Button>
                                </div>

                                {/* Social Proof */}
                                <div className="flex flex-wrap items-center gap-4 pt-3">
                                    <div className="flex -space-x-2.5">
                                        {['AR', 'SW', 'DN', 'MP'].map(
                                            (initials, idx) => (
                                                <span
                                                    key={initials}
                                                    className={`flex size-9 items-center justify-center rounded-full border-2 border-[#F8FAFC] text-xs font-bold text-white ${
                                                        idx % 2 === 0
                                                            ? 'bg-[#1E3A8A]'
                                                            : 'bg-[#2563EB]'
                                                    }`}
                                                >
                                                    {initials}
                                                </span>
                                            ),
                                        )}
                                    </div>
                                    <div className="text-sm">
                                        <p className="font-semibold text-[#111827]">
                                            {HERO_CONTENT.socialProof}
                                        </p>
                                        {activeWave && (
                                            <p className="text-xs text-[#6B7280]">
                                                Penutupan gelombang:{' '}
                                                {formatDateId(
                                                    activeWave.end_date,
                                                )}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </motion.div>

                            {/* Right Column: Editorial Photo Collage + Floating Badges */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.97 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{
                                    duration: 0.6,
                                    ease: EASE_EDITORIAL,
                                    delay: 0.1,
                                }}
                                className="relative lg:col-span-6"
                            >
                                <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
                                    <div className="col-span-8 overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-1.5 shadow-xl shadow-[#1E3A8A]/8">
                                        <img
                                            src={HERO_CONTENT.primaryImage}
                                            alt="Siswa berkolaborasi di lingkungan sekolah modern"
                                            className="h-72 w-full rounded-[1.25rem] object-cover sm:h-96"
                                        />
                                    </div>
                                    <div className="col-span-4 flex flex-col gap-3.5 sm:gap-4">
                                        <div className="flex-1 overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg shadow-[#1E3A8A]/6">
                                            <img
                                                src={
                                                    HERO_CONTENT.secondaryImage
                                                }
                                                alt="Suasana belajar interaktif di kelas"
                                                className="h-full min-h-32 w-full rounded-[1.25rem] object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg shadow-[#1E3A8A]/6">
                                            <img
                                                src={HERO_CONTENT.tertiaryImage}
                                                alt="Diskusi proyek dan bimbingan guru"
                                                className="h-full min-h-32 w-full rounded-[1.25rem] object-cover"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Card 1: Akreditasi A */}
                                <motion.div
                                    whileHover={{ y: -3 }}
                                    className="mt-4 flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-3 shadow-lg shadow-[#1E3A8A]/10 sm:absolute sm:-bottom-5 sm:left-4 sm:mt-0"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#1E3A8A]/10 text-[#1E3A8A]">
                                        <Award className="size-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold text-[#1E3A8A]">
                                            Akreditasi A (Unggul)
                                        </p>
                                        <p className="text-xs text-[#6B7280]">
                                            BAN-S/M · Skor 97/100
                                        </p>
                                    </div>
                                </motion.div>

                                {/* Floating Card 2: PTN Acceptance */}
                                <motion.div
                                    whileHover={{ y: -3 }}
                                    className="mt-3 flex items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-[#1E3A8A] px-4 py-3 text-white shadow-xl sm:absolute sm:top-6 sm:-right-3 sm:mt-0"
                                >
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                                        <BookOpenCheck className="size-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-bold">
                                            92% Lulusan
                                        </p>
                                        <p className="text-xs text-white/80">
                                            Diterima PTN / Kampus Top
                                        </p>
                                    </div>
                                </motion.div>
                            </motion.div>
                        </div>
                    </section>

                    {/* 3. Bento Grid — Keunggulan Sekolah */}
                    <section
                        id="keunggulan"
                        className="scroll-mt-24 px-4 py-20 sm:px-6"
                    >
                        <div className="mx-auto max-w-6xl">
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                variants={fadeUp}
                                className="mb-12 max-w-2xl space-y-3"
                            >
                                <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                    Keunggulan Akademik & Karakter
                                </span>
                                <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-4xl">
                                    Pendidikan menyeluruh yang dirasakan setiap
                                    hari.
                                </h2>
                                <p className="text-[#4B5563]">
                                    Kami merancang ekosistem belajar agar siswa
                                    tidak hanya cerdas secara akademik, tetapi
                                    juga percaya diri, empatik, dan siap
                                    menghadapi masa depan.
                                </p>
                            </motion.div>

                            <div className="grid gap-5 md:grid-cols-12">
                                {BENTO_ADVANTAGES.map((item, idx) => {
                                    const Icon =
                                        advantageIcons[
                                            item.id as keyof typeof advantageIcons
                                        ] ?? Sparkles;
                                    const spanClass =
                                        idx === 0
                                            ? 'md:col-span-7'
                                            : idx === 1
                                              ? 'md:col-span-5'
                                              : 'md:col-span-4';

                                    return (
                                        <motion.div
                                            key={item.id}
                                            initial="hidden"
                                            whileInView="visible"
                                            viewport={{
                                                once: true,
                                                amount: 0.2,
                                            }}
                                            variants={fadeUp}
                                            whileHover={{ y: -4 }}
                                            transition={{ duration: 0.25 }}
                                            className={`flex flex-col justify-between rounded-3xl border p-7 transition-shadow ${spanClass} ${
                                                item.featured
                                                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-xl shadow-[#1E3A8A]/15'
                                                    : 'border-[#E5E7EB] bg-white text-[#111827] hover:shadow-lg hover:shadow-[#1E3A8A]/6'
                                            }`}
                                        >
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={`inline-flex size-11 items-center justify-center rounded-2xl ${
                                                            item.featured
                                                                ? 'bg-white/15 text-[#38BDF8]'
                                                                : 'bg-[#1E3A8A]/8 text-[#1E3A8A]'
                                                        }`}
                                                    >
                                                        <Icon className="size-5" />
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                            item.featured
                                                                ? 'bg-white/10 text-white/90'
                                                                : 'bg-[#F8FAFC] text-[#4B5563]'
                                                        }`}
                                                    >
                                                        {item.tag}
                                                    </span>
                                                </div>

                                                <h3
                                                    className={`font-[family-name:var(--font-display)] text-xl font-bold tracking-[-0.02em] sm:text-2xl ${
                                                        item.featured
                                                            ? 'text-white'
                                                            : 'text-[#1E3A8A]'
                                                    }`}
                                                >
                                                    {item.title}
                                                </h3>
                                                <p
                                                    className={`text-sm leading-relaxed ${
                                                        item.featured
                                                            ? 'text-white/80'
                                                            : 'text-[#4B5563]'
                                                    }`}
                                                >
                                                    {item.description}
                                                </p>
                                            </div>

                                            {'metrics' in item &&
                                                item.metrics && (
                                                    <div className="mt-6 flex flex-wrap gap-2 border-t border-white/15 pt-5">
                                                        {item.metrics.map(
                                                            (metric) => (
                                                                <span
                                                                    key={metric}
                                                                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white"
                                                                >
                                                                    {metric}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* 4. Alur & Jadwal PPDB (Interactive Timeline) */}
                    <section
                        id="jadwal"
                        className="scroll-mt-24 border-y border-[#E5E7EB] bg-white px-4 py-20 sm:px-6"
                    >
                        <div className="mx-auto max-w-6xl space-y-14">
                            <motion.div
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                variants={fadeUp}
                                className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
                            >
                                <div className="max-w-2xl space-y-3">
                                    <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                        Alur & Jadwal Resmi
                                    </span>
                                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-4xl">
                                        Empat langkah sederhana dari rumah.
                                    </h2>
                                </div>
                                <Button
                                    className="w-fit rounded-xl bg-[#1E3A8A] text-white hover:bg-[#172554]"
                                    asChild
                                >
                                    <Link href={ctaHref}>
                                        Isi Formulir Sekarang
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            </motion.div>

                            {/* 4-Step Timeline */}
                            <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-7 right-12 left-12 hidden h-px bg-[#E5E7EB] lg:block"
                                />
                                {ADMISSION_STEPS.map((item) => (
                                    <motion.div
                                        key={item.step}
                                        initial="hidden"
                                        whileInView="visible"
                                        viewport={{ once: true, amount: 0.2 }}
                                        variants={fadeUp}
                                        className="relative rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-6"
                                    >
                                        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#1E3A8A] font-[family-name:var(--font-display)] text-sm font-bold text-white shadow-sm">
                                            {item.step}
                                        </span>
                                        <h3 className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#1E3A8A]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                                            {item.description}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Schedule Waves (Gelombang 1, 2, & Jalur Prestasi) */}
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#1E3A8A]">
                                        Jadwal Gelombang & Jalur Pendaftaran
                                    </h3>
                                    {majors.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                                            <span>Peminatan:</span>
                                            {majors.map((major) => (
                                                <span
                                                    key={major.id}
                                                    className="rounded-full border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1 font-medium text-[#1E3A8A]"
                                                >
                                                    {major.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="grid gap-5 md:grid-cols-3">
                                    {SCHEDULE_WAVES.map((wave) => (
                                        <div
                                            key={wave.id}
                                            className={`flex flex-col justify-between rounded-2xl border p-6 ${
                                                wave.status === 'dibuka'
                                                    ? 'border-[#1E3A8A] bg-[#1E3A8A]/[0.03] ring-1 ring-[#1E3A8A]/15'
                                                    : 'border-[#E5E7EB] bg-white'
                                            }`}
                                        >
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                            wave.status ===
                                                            'dibuka'
                                                                ? 'bg-[#2563EB] text-white'
                                                                : wave.status ===
                                                                    'khusus'
                                                                  ? 'bg-[#1E3A8A] text-white'
                                                                  : 'bg-[#F3F4F6] text-[#4B5563]'
                                                        }`}
                                                    >
                                                        {wave.badge}
                                                    </span>
                                                    <span className="text-xs font-semibold text-[#1E3A8A]">
                                                        {wave.quotaText}
                                                    </span>
                                                </div>
                                                <h4 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#1E3A8A]">
                                                    {wave.title}
                                                </h4>
                                                <p className="flex items-center gap-2 text-sm font-medium text-[#374151]">
                                                    <CalendarDays className="size-4 text-[#2563EB]" />
                                                    {wave.period}
                                                </p>
                                            </div>
                                            <p className="mt-4 border-t border-[#E5E7EB] pt-3.5 text-xs leading-relaxed text-[#4B5563]">
                                                {wave.highlight}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Live Tracks from Database if available */}
                                {tracks.length > 0 && (
                                    <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                                        {tracks.map((track) => (
                                            <div
                                                key={track.id}
                                                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-4 py-3 text-sm"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-[#1E3A8A]">
                                                        {track.name}
                                                    </p>
                                                    <p className="text-xs text-[#6B7280]">
                                                        Kode: {track.code}
                                                    </p>
                                                </div>
                                                <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#1E3A8A] ring-1 ring-[#E5E7EB]">
                                                    {track.quota} kursi
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* 5. Fasilitas & Galeri Kampus (Interactive Tab Filter) */}
                    <section
                        id="fasilitas"
                        className="scroll-mt-24 px-4 py-20 sm:px-6"
                    >
                        <div className="mx-auto max-w-6xl space-y-10">
                            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                                <div className="max-w-xl space-y-3">
                                    <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                        Fasilitas & Galeri Kampus
                                    </span>
                                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-4xl">
                                        Ruang nyaman untuk belajar, berkarya,
                                        dan bertumbuh.
                                    </h2>
                                </div>

                                {/* Animated Filter Tabs */}
                                <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-xs">
                                    {FACILITY_CATEGORIES.map((category) => {
                                        const isActive =
                                            activeCategory === category;

                                        return (
                                            <button
                                                key={category}
                                                type="button"
                                                onClick={() =>
                                                    setActiveCategory(category)
                                                }
                                                className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                                                    isActive
                                                        ? 'text-white'
                                                        : 'text-[#4B5563] hover:text-[#1E3A8A]'
                                                }`}
                                            >
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="facility-pill"
                                                        transition={{
                                                            type: 'spring',
                                                            stiffness: 420,
                                                            damping: 32,
                                                        }}
                                                        className="absolute inset-0 rounded-xl bg-[#1E3A8A]"
                                                    />
                                                )}
                                                <span className="relative z-10">
                                                    {category}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeCategory}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8 }}
                                    transition={{ duration: 0.25 }}
                                    className="grid gap-6 md:grid-cols-3"
                                >
                                    {filteredFacilities.map((facility) => (
                                        <div
                                            key={facility.id}
                                            className="group overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#1E3A8A]/8"
                                        >
                                            <div className="aspect-[4/3] overflow-hidden bg-[#F3F4F6]">
                                                <img
                                                    src={facility.image}
                                                    alt={facility.title}
                                                    loading="lazy"
                                                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            </div>
                                            <div className="space-y-2 p-6">
                                                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#1E3A8A]">
                                                    {facility.title}
                                                </h3>
                                                <p className="text-sm leading-relaxed text-[#4B5563]">
                                                    {facility.caption}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </section>

                    {/* 6. Transparansi Biaya & Beasiswa */}
                    <section
                        id="biaya"
                        className="scroll-mt-24 border-y border-[#E5E7EB] bg-white px-4 py-20 sm:px-6"
                    >
                        <div className="mx-auto max-w-6xl space-y-12">
                            <div className="mx-auto max-w-2xl space-y-3 text-center">
                                <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                    Transparansi Biaya & Beasiswa
                                </span>
                                <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-4xl">
                                    Rincian biaya jujur, tanpa pungutan
                                    tersembunyi.
                                </h2>
                                <p className="text-[#4B5563]">
                                    Bandingkan komponen biaya jalur reguler dan
                                    jalur prestasi, atau konsultasikan skema
                                    cicilan dan beasiswa bersama tim keuangan
                                    kami.
                                </p>
                            </div>

                            <div className="grid gap-6 lg:grid-cols-2">
                                {feePlanList.map((plan) => (
                                    <div
                                        key={plan.id}
                                        className={`flex flex-col justify-between rounded-3xl border p-7 sm:p-9 ${
                                            plan.featured
                                                ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white shadow-2xl shadow-[#1E3A8A]/15'
                                                : 'border-[#E5E7EB] bg-[#F8FAFC] text-[#111827]'
                                        }`}
                                    >
                                        <div>
                                            <span
                                                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                                    plan.featured
                                                        ? 'bg-[#2563EB] text-white'
                                                        : 'bg-white text-[#1E3A8A] ring-1 ring-[#E5E7EB]'
                                                }`}
                                            >
                                                {plan.badge}
                                            </span>
                                            <h3
                                                className={`mt-4 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl ${
                                                    plan.featured
                                                        ? 'text-white'
                                                        : 'text-[#1E3A8A]'
                                                }`}
                                            >
                                                {plan.name}
                                            </h3>
                                            <p
                                                className={`mt-2 text-sm leading-relaxed ${
                                                    plan.featured
                                                        ? 'text-white/80'
                                                        : 'text-[#4B5563]'
                                                }`}
                                            >
                                                {plan.subtitle}
                                            </p>

                                            <div
                                                className={`mt-6 rounded-2xl p-4 ${
                                                    plan.featured
                                                        ? 'bg-white/10'
                                                        : 'border border-[#E5E7EB] bg-white'
                                                }`}
                                            >
                                                <p
                                                    className={`text-xs ${
                                                        plan.featured
                                                            ? 'text-white/75'
                                                            : 'text-[#6B7280]'
                                                    }`}
                                                >
                                                    Estimasi SPP Bulanan
                                                </p>
                                                <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold">
                                                    {plan.monthlyFee}
                                                </p>
                                            </div>

                                            <ul className="mt-6 space-y-3.5 text-sm">
                                                {plan.components.map((row) => (
                                                    <li
                                                        key={row.label}
                                                        className={`flex items-start justify-between gap-4 border-b pb-3 ${
                                                            plan.featured
                                                                ? 'border-white/15'
                                                                : 'border-[#E5E7EB]'
                                                        }`}
                                                    >
                                                        <span className="flex items-center gap-2">
                                                            <Check
                                                                className={`size-4 shrink-0 ${
                                                                    plan.featured
                                                                        ? 'text-[#38BDF8]'
                                                                        : 'text-[#1E3A8A]'
                                                                }`}
                                                            />
                                                            <span
                                                                className={
                                                                    plan.featured
                                                                        ? 'text-white/85'
                                                                        : 'text-[#4B5563]'
                                                                }
                                                            >
                                                                {row.label}
                                                            </span>
                                                        </span>
                                                        <span className="shrink-0 text-right font-semibold">
                                                            {row.value}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                                            <Button
                                                size="lg"
                                                className={`flex-1 rounded-xl font-semibold ${
                                                    plan.featured
                                                        ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                                                        : 'bg-[#1E3A8A] text-white hover:bg-[#172554]'
                                                }`}
                                                asChild
                                            >
                                                <Link href={ctaHref}>
                                                    {plan.ctaLabel}
                                                </Link>
                                            </Button>
                                            <Button
                                                size="lg"
                                                variant="outline"
                                                className={`rounded-xl ${
                                                    plan.featured
                                                        ? 'border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white'
                                                        : 'border-[#1E3A8A]/20 bg-white text-[#1E3A8A] hover:bg-[#1E3A8A]/5'
                                                }`}
                                                asChild
                                            >
                                                <a
                                                    href={waUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <MessageCircle className="mr-2 size-4" />
                                                    Konsultasi WA
                                                </a>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 7. Testimoni Orang Tua & Alumni + FAQ Accordion */}
                    <section
                        id="faq"
                        className="scroll-mt-24 px-4 py-20 sm:px-6"
                    >
                        <div className="mx-auto max-w-6xl space-y-20">
                            {/* Testimonials */}
                            <div className="space-y-10">
                                <div className="max-w-2xl space-y-3">
                                    <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                        Suara Orang Tua & Alumni
                                    </span>
                                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A] sm:text-4xl">
                                        Kepercayaan yang tumbuh dari pengalaman
                                        nyata.
                                    </h2>
                                </div>

                                <div className="grid gap-6 md:grid-cols-3">
                                    {TESTIMONIALS.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-7 shadow-xs"
                                        >
                                            <div>
                                                <Quote className="size-7 text-[#2563EB]/40" />
                                                <p className="mt-4 text-sm leading-relaxed text-[#374151]">
                                                    “{item.quote}”
                                                </p>
                                            </div>
                                            <div className="mt-6 flex items-center gap-3 border-t border-[#E5E7EB] pt-4">
                                                <span className="flex size-10 items-center justify-center rounded-full bg-[#1E3A8A] text-xs font-bold text-white">
                                                    {item.initials}
                                                </span>
                                                <div>
                                                    <p className="text-sm font-bold text-[#1E3A8A]">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-[#6B7280]">
                                                        {item.role}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* FAQ Accordion */}
                            <div className="grid gap-10 lg:grid-cols-12">
                                <div className="space-y-4 lg:col-span-5">
                                    <span className="text-xs font-bold tracking-[0.14em] text-[#2563EB] uppercase">
                                        Pertanyaan Umum (FAQ)
                                    </span>
                                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] text-[#1E3A8A]">
                                        Hal yang paling sering ditanyakan orang
                                        tua.
                                    </h2>
                                    <p className="text-sm leading-relaxed text-[#4B5563]">
                                        Masih ada pertanyaan mengenai syarat
                                        usia, berkas, atau jadwal observasi? Tim
                                        panitia PPDB siap membantu langsung
                                        melalui WhatsApp.
                                    </p>
                                    <Button
                                        variant="outline"
                                        className="rounded-xl border-[#1E3A8A]/20 bg-white text-[#1E3A8A] hover:bg-[#1E3A8A]/5"
                                        asChild
                                    >
                                        <a
                                            href={waUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <MessageCircle className="mr-2 size-4 text-[#2563EB]" />
                                            Tanya Panitia PPDB
                                        </a>
                                    </Button>
                                </div>

                                <div className="space-y-3 lg:col-span-7">
                                    {FAQ_ITEMS.map((faq) => {
                                        const isOpen = openFaqId === faq.id;

                                        return (
                                            <div
                                                key={faq.id}
                                                className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setOpenFaqId(
                                                            isOpen
                                                                ? null
                                                                : faq.id,
                                                        )
                                                    }
                                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#1E3A8A] transition hover:bg-[#F8FAFC] sm:text-base"
                                                >
                                                    <span>{faq.question}</span>
                                                    <ChevronDown
                                                        className={`size-4 shrink-0 text-[#6B7280] transition-transform duration-200 ${
                                                            isOpen
                                                                ? 'rotate-180 text-[#2563EB]'
                                                                : ''
                                                        }`}
                                                    />
                                                </button>
                                                <AnimatePresence
                                                    initial={false}
                                                >
                                                    {isOpen && (
                                                        <motion.div
                                                            initial={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            animate={{
                                                                height: 'auto',
                                                                opacity: 1,
                                                            }}
                                                            exit={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.22,
                                                            }}
                                                        >
                                                            <div className="border-t border-[#E5E7EB]/70 px-5 py-4 text-sm leading-relaxed text-[#4B5563]">
                                                                {faq.answer}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 8. Final CTA Banner */}
                    <section className="px-4 pb-20 sm:px-6">
                        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-[#1E3A8A] px-6 py-14 text-center text-white shadow-2xl shadow-[#1E3A8A]/15 sm:px-12 lg:py-16">
                            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#38BDF8]">
                                <Users className="size-3.5" />
                                Kuota Gelombang 1 Terbatas
                            </span>
                            <h2 className="mx-auto mt-5 max-w-2xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.02em] sm:text-4xl lg:text-5xl">
                                Amankan kursi terbaik untuk masa depan
                                putra-putri Anda.
                            </h2>
                            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                                Proses pendaftaran online hanya membutuhkan
                                waktu sekitar 5 menit dan dapat dilanjutkan
                                kapan saja dari ponsel Anda.
                            </p>
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                                <Button
                                    size="lg"
                                    className="h-12 rounded-xl bg-[#2563EB] px-7 text-base font-semibold text-white shadow-lg hover:bg-[#1D4ED8]"
                                    asChild
                                >
                                    <Link href={ctaHref}>
                                        {auth?.user
                                            ? 'Buka Dashboard Pendaftar'
                                            : 'Mulai Pendaftaran Sekarang'}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="h-12 rounded-xl border-white/25 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white"
                                    asChild
                                >
                                    <a
                                        href={waUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <MessageCircle className="mr-2 size-4" />
                                        Jadwalkan Kunjungan Sekolah
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Complete Editorial Footer */}
                <footer className="border-t border-[#E5E7EB] bg-white">
                    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12">
                        <div className="space-y-4 lg:col-span-4">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-[#1E3A8A] text-white">
                                    <GraduationCap className="size-5" />
                                </span>
                                <div>
                                    <p className="font-[family-name:var(--font-display)] font-bold text-[#1E3A8A]">
                                        {schoolName}
                                    </p>
                                    <p className="text-xs text-[#6B7280]">
                                        {SCHOOL_PROFILE.tagline}
                                    </p>
                                </div>
                            </div>
                            <p className="text-sm leading-relaxed text-[#4B5563]">
                                Portal resmi Penerimaan Peserta Didik Baru
                                (PPDB) Tahun Ajaran{' '}
                                {activeWave?.academic_year ??
                                    SCHOOL_PROFILE.academicYear}
                                .
                            </p>
                        </div>

                        <div className="space-y-3 text-sm lg:col-span-4">
                            <h3 className="font-[family-name:var(--font-display)] font-bold text-[#1E3A8A]">
                                Kontak Panitia PPDB
                            </h3>
                            <p className="flex items-start gap-2.5 text-[#4B5563]">
                                <MapPin className="mt-0.5 size-4 shrink-0 text-[#2563EB]" />
                                <span>{schoolAddress}</span>
                            </p>
                            <p className="flex items-center gap-2.5 text-[#4B5563]">
                                <Phone className="size-4 shrink-0 text-[#2563EB]" />
                                <span>{SCHOOL_PROFILE.phoneDisplay}</span>
                            </p>
                            <p className="flex items-center gap-2.5 text-[#4B5563]">
                                <Mail className="size-4 shrink-0 text-[#2563EB]" />
                                <span>{SCHOOL_PROFILE.email}</span>
                            </p>
                            <p className="flex items-center gap-2.5 text-[#4B5563]">
                                <Clock className="size-4 shrink-0 text-[#2563EB]" />
                                <span>{SCHOOL_PROFILE.operatingHours}</span>
                            </p>
                        </div>

                        <div className="space-y-3 lg:col-span-4">
                            <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#1E3A8A]">
                                Lokasi Kampus
                            </h3>
                            <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-[#F8FAFC] p-4">
                                <p className="text-xs leading-relaxed text-[#4B5563]">
                                    Kunjungi kampus kami untuk melihat langsung
                                    ruang kelas, laboratorium, dan berdiskusi
                                    dengan tim pendidik.
                                </p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-3 rounded-xl border-[#1E3A8A]/20 bg-white text-[#1E3A8A] hover:bg-[#1E3A8A]/5"
                                    asChild
                                >
                                    <a
                                        href={SCHOOL_PROFILE.mapsUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <MapPin className="mr-1.5 size-3.5 text-[#2563EB]" />
                                        Buka di Google Maps
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[#E5E7EB] px-4 py-5 text-center text-xs text-[#6B7280] sm:px-6">
                        © {new Date().getFullYear()} {schoolName}. Seluruh hak
                        cipta dilindungi.
                    </div>
                </footer>

                {/* Floating WhatsApp Panitia PPDB Button */}
                <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Chat WhatsApp Panitia PPDB"
                    className="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-full bg-[#1E3A8A] px-4 py-3 text-sm font-semibold text-white shadow-xl ring-2 shadow-[#1E3A8A]/25 ring-white transition hover:-translate-y-0.5 hover:bg-[#172554] sm:right-6 sm:bottom-6"
                >
                    <span className="flex size-7 items-center justify-center rounded-full bg-[#25D366] text-white">
                        <MessageCircle className="size-4" />
                    </span>
                    <span className="hidden sm:inline">WhatsApp Panitia</span>
                </a>

                {/* Brosur Preview & Print-to-PDF Modal */}
                <Dialog open={brochureOpen} onOpenChange={setBrochureOpen}>
                    <DialogContent className="bg-[#F8FAFC] text-[#111827] sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle className="font-[family-name:var(--font-display)] text-2xl text-[#1E3A8A]">
                                {SCHOOL_PROFILE.brochureSummary.title}
                            </DialogTitle>
                            <DialogDescription className="text-[#4B5563]">
                                Ringkasan program unggulan, jadwal gelombang,
                                dan jalur beasiswa {schoolName}.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <ul className="space-y-2.5 rounded-2xl border border-[#E5E7EB] bg-white p-4 text-sm">
                                {SCHOOL_PROFILE.brochureSummary.highlights.map(
                                    (point) => (
                                        <li
                                            key={point}
                                            className="flex items-start gap-2.5 text-[#374151]"
                                        >
                                            <Check className="mt-0.5 size-4 shrink-0 text-[#2563EB]" />
                                            <span>{point}</span>
                                        </li>
                                    ),
                                )}
                            </ul>
                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button
                                    type="button"
                                    className="flex-1 rounded-xl bg-[#1E3A8A] text-white hover:bg-[#172554]"
                                    onClick={() => window.print()}
                                >
                                    <Download className="mr-2 size-4" />
                                    Simpan / Cetak PDF
                                </Button>
                                <Button
                                    variant="outline"
                                    className="rounded-xl border-[#1E3A8A]/20 bg-white text-[#1E3A8A]"
                                    asChild
                                >
                                    <a
                                        href={waUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Kirim Brosur ke WA
                                    </a>
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </>
    );
}
