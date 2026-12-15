export interface FacilityItem {
    id: string;
    category: 'Ruang Kelas' | 'Laboratorium' | 'Olahraga & Seni';
    title: string;
    caption: string;
    image: string;
}

export interface ScheduleWaveItem {
    id: string;
    badge: string;
    title: string;
    period: string;
    status: 'dibuka' | 'segera' | 'khusus';
    highlight: string;
    quotaText: string;
}

export interface FeePlanItem {
    id: string;
    name: string;
    badge: string;
    featured: boolean;
    subtitle: string;
    monthlyFee: string;
    registrationFee: string;
    components: Array<{ label: string; value: string }>;
    ctaLabel: string;
}

export interface TestimonialItem {
    id: string;
    quote: string;
    name: string;
    role: string;
    initials: string;
}

export interface FaqItem {
    id: string;
    question: string;
    answer: string;
}

export const SCHOOL_PROFILE = {
    name: 'SMA Nusantara Cendekia',
    tagline: 'Modern Academic & Character School',
    academicYear: '2026/2027',
    whatsappNumber: '6281234567890',
    phoneDisplay: '(021) 7890-1234 / 0812-3456-7890',
    email: 'ppdb@nusantaracendekia.sch.id',
    address:
        'Jl. Pendidikan Cendekia No. 48, Kebayoran Baru, Jakarta Selatan 12160',
    operatingHours: 'Senin – Sabtu, 07.30 – 15.30 WIB',
    mapsUrl: 'https://maps.google.com/?q=Jakarta+Selatan',
    brochureSummary: {
        title: 'Brosur Resmi PPDB TA 2026/2027',
        highlights: [
            'Kurikulum Merdeka Plus (Coding, Data Literacy, & Kepemimpinan)',
            'Program Akselerasi Persiapan PTN & Universitas Luar Negeri',
            'Beasiswa Prestasi Akademik, Olahraga, dan Tahfidz hingga 100%',
            'Kuota terbatas 24 siswa per kelas untuk pendampingan optimal',
        ],
    },
};

export const HERO_CONTENT = {
    badgeFallback: 'Gelombang 1 Dibuka — Kuota Terbatas',
    headline: 'Tumbuh Bersama Sekolah yang Menyiapkan Masa Depan.',
    subheadline:
        'Lingkungan belajar yang hangat, aman, dan berstandar akademik unggul—menggabungkan karakter mulia, literasi teknologi, serta bimbingan karier personal untuk setiap siswa.',
    socialProof: 'Dipercaya 1.200+ Orang Tua Siswa',
    primaryImage:
        'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1000&q=80',
    secondaryImage:
        'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80',
    tertiaryImage:
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
};

export const NAV_LINKS = [
    { label: 'Keunggulan', href: '#keunggulan' },
    { label: 'Jalur & Jadwal', href: '#jadwal' },
    { label: 'Fasilitas', href: '#fasilitas' },
    { label: 'Biaya', href: '#biaya' },
    { label: 'FAQ', href: '#faq' },
];

export const BENTO_ADVANTAGES = [
    {
        id: 'kurikulum',
        featured: true,
        tag: 'Kurikulum Unggulan',
        title: 'Kurikulum Berbasis Teknologi & Karakter',
        description:
            'Memadukan standar akademik nasional dengan project-based learning, literasi AI & pemrograman, serta pembiasaan adab dan kepemimpinan harian.',
        metrics: [
            '24 Siswa / Kelas',
            'Project-Based Learning',
            'Bilingual Class',
        ],
    },
    {
        id: 'lingkungan',
        featured: false,
        tag: 'Zero Bullying',
        title: 'Lingkungan Aman & Bebas Perundungan',
        description:
            'Didampingi konselor psikologi penuh waktu, sistem mentoring wali kelas aktif, dan komunikasi rutin bersama orang tua.',
    },
    {
        id: 'ekskul',
        featured: false,
        tag: '28+ Klub Aktif',
        title: 'Ekstrakurikuler & Pengembangan Bakat',
        description:
            'Mulai dari Robotika, Karya Ilmiah, Debat Bahasa Inggris, hingga Basket, Musik Orkestra, dan Desain Digital.',
    },
    {
        id: 'karier',
        featured: false,
        tag: 'Masa Depan Terarah',
        title: 'Bimbingan Karier & Persiapan PTN',
        description:
            'Pemetaan minat bakat sejak kelas X, tryout berkala, dan klinik portofolio untuk jalur SNBP, SNBT, dan beasiswa global.',
    },
    {
        id: 'mentoring',
        featured: false,
        tag: 'Pendekatan Personal',
        title: 'Laporan Progres Transparan ke Orang Tua',
        description:
            'Orang tua mendapatkan ringkasan perkembangan akademik, kehadiran, dan karakter putra-putrinya secara berkala.',
    },
];

export const ADMISSION_STEPS = [
    {
        step: '01',
        title: 'Buat Akun & Isi Formulir',
        description:
            'Daftar akun online dalam 1 menit dan lengkapi biodata calon siswa secara bertahap dengan fitur simpan otomatis.',
    },
    {
        step: '02',
        title: 'Unggah Berkas Syarat',
        description:
            'Upload foto/PDF Kartu Keluarga, Akta Kelahiran, Rapor terakhir, dan Pas Foto langsung dari HP tanpa ribet.',
    },
    {
        step: '03',
        title: 'Observasi & Wawancara',
        description:
            'Calon siswa mengikuti asesmen peminatan serta sesi bincang santai bersama orang tua dan tim pendidik.',
    },
    {
        step: '04',
        title: 'Pengumuman & Daftar Ulang',
        description:
            'Hasil seleksi tampil transparan di dashboard beserta Kartu QR untuk kemudahan proses daftar ulang.',
    },
];

export const SCHEDULE_WAVES: ScheduleWaveItem[] = [
    {
        id: 'gelombang-1',
        badge: 'Sedang Dibuka',
        title: 'Gelombang 1 (Early Bird)',
        period: '1 Januari – 31 Maret 2026',
        status: 'dibuka',
        highlight: 'Potongan DSP 20% bagi pendaftar terverifikasi',
        quotaText: 'Kuota 120 Kursi',
    },
    {
        id: 'gelombang-2',
        badge: 'Tahap Berikutnya',
        title: 'Gelombang 2 (Reguler)',
        period: '1 April – 15 Juni 2026',
        status: 'segera',
        highlight: 'Seleksi peminatan IPA, IPS, dan Rekayasa Perangkat Lunak',
        quotaText: 'Kuota 100 Kursi',
    },
    {
        id: 'jalur-prestasi',
        badge: 'Beasiswa Khusus',
        title: 'Jalur Prestasi & Beasiswa',
        period: '1 Januari – 30 Mei 2026',
        status: 'khusus',
        highlight: 'Bebas uang pangkal hingga 100% (Akademik, Lomba, Tahfidz)',
        quotaText: 'Kuota 60 Kursi',
    },
];

export const FACILITY_CATEGORIES = [
    'Ruang Kelas',
    'Laboratorium',
    'Olahraga & Seni',
] as const;

export const FACILITIES: FacilityItem[] = [
    {
        id: 'kelas-smart',
        category: 'Ruang Kelas',
        title: 'Smart Classroom Ergonomis',
        caption:
            'Ruang kelas ber-AC dengan pencahayaan alami, papan interaktif, dan rasio maksimal 24 siswa.',
        image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'perpustakaan',
        category: 'Ruang Kelas',
        title: 'Perpustakaan & Learning Commons',
        caption:
            'Ruang baca tenang dengan 12.000+ koleksi buku cetak, e-library, dan area diskusi kelompok.',
        image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'ruang-diskusi',
        category: 'Ruang Kelas',
        title: 'Student Collaboration Hub',
        caption:
            'Area kolaborasi terbuka yang nyaman untuk pengerjaan proyek kreatif dan bimbingan belajar.',
        image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'lab-sains',
        category: 'Laboratorium',
        title: 'Laboratorium Sains Terpadu',
        caption:
            'Fasilitas praktikum Fisika, Kimia, dan Biologi berstandar keselamatan tinggi dan alat modern.',
        image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'lab-komputer',
        category: 'Laboratorium',
        title: 'Lab Komputer, Coding & Robotika',
        caption:
            'Workstation performa tinggi untuk pemrograman web, desain UI/UX, dan perakitan robotika.',
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'studio-multimedia',
        category: 'Laboratorium',
        title: 'Studio Digital & Podcast Siswa',
        caption:
            'Ruang produksi konten edukatif, fotografi, serta pelatihan public speaking modern.',
        image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'lapangan-indoor',
        category: 'Olahraga & Seni',
        title: 'Sport Hall & Lapangan Basket',
        caption:
            'Arena olahraga semi-indoor standar kompetisi untuk basket, futsal, dan bulu tangkis.',
        image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'auditorium-seni',
        category: 'Olahraga & Seni',
        title: 'Auditorium & Ruang Musik',
        caption:
            'Panggung pertunjukan teater, ansambel musik, dan seminar inspiratif bersama tokoh nasional.',
        image: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=900&q=80',
    },
    {
        id: 'taman-kampus',
        category: 'Olahraga & Seni',
        title: 'Taman Hijau & Area Kantin Sehat',
        caption:
            'Lingkungan asri teduh dengan kantin terkurasi gizi seimbang untuk kenyamanan aktivitas seharian.',
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
    },
];

export const FEE_PLANS: FeePlanItem[] = [
    {
        id: 'reguler',
        name: 'Jalur Reguler',
        badge: 'Umum & Zonasi',
        featured: false,
        subtitle:
            'Terbuka untuk seluruh lulusan SMP/MTs dengan fasilitas cicilan uang pangkal tanpa bunga.',
        monthlyFee: 'Rp 850.000',
        registrationFee: 'Gratis (Rp 0)',
        components: [
            { label: 'Biaya Pendaftaran Online', value: 'Gratis' },
            {
                label: 'Dana Pengembangan (DSP)',
                value: 'Rp 6.500.000 (bisa 3x cicil)',
            },
            {
                label: 'SPP Bulanan (inkl. lab & ekskul)',
                value: 'Rp 850.000 / bulan',
            },
            { label: 'Paket 4 Stel Seragam & Modul', value: 'Rp 1.450.000' },
            { label: 'Potongan Early Bird Gel. 1', value: 'Diskon DSP 20%' },
        ],
        ctaLabel: 'Daftar Jalur Reguler',
    },
    {
        id: 'prestasi',
        name: 'Jalur Prestasi & Beasiswa',
        badge: 'Rekomendasi · Potongan hingga 100%',
        featured: true,
        subtitle:
            'Khusus siswa berprestasi akademik (nilai rapor ≥ 88), juara lomba min. tingkat kota, atau tahfidz.',
        monthlyFee: 'Mulai Rp 0 – Rp 425.000',
        registrationFee: 'Gratis (Rp 0)',
        components: [
            { label: 'Biaya Pendaftaran Online', value: 'Gratis' },
            { label: 'Dana Pengembangan (DSP)', value: 'Potongan 50% – 100%' },
            {
                label: 'SPP Bulanan',
                value: 'Subsidi hingga 100% (1 tahun penuh)',
            },
            {
                label: 'Paket 4 Stel Seragam & Modul',
                value: 'Termasuk subsidi parsial',
            },
            {
                label: 'Program Mentoring Khusus PTN',
                value: 'Termasuk tanpa biaya tambahan',
            },
        ],
        ctaLabel: 'Ajukan Jalur Prestasi',
    },
];

export const TESTIMONIALS: TestimonialItem[] = [
    {
        id: 't1',
        quote: 'Dari proses PPDB online sampai anak saya masuk kelas, semuanya sangat transparan dan hangat. Guru-gurunya benar-benar peduli dengan karakter, bukan sekadar nilai angka.',
        name: 'Ibu Ratna Wijaya',
        role: 'Orang Tua Siswa Kelas XI IPA',
        initials: 'RW',
    },
    {
        id: 't2',
        quote: 'Bimbingan karier dan kelas coding di sini sangat membantu saya menemukan minat sejak awal. Alhamdulillah tahun lalu saya diterima di Teknik Informatika ITB jalur SNBP.',
        name: 'Farhan Pradipta',
        role: 'Alumni 2025 · Mahasiswa ITB',
        initials: 'FP',
    },
    {
        id: 't3',
        quote: 'Paling tenang saat tahu sekolah ini punya budaya bebas perundungan yang tegas. Anak saya jadi lebih percaya diri dan aktif di klub debat bahasa Inggris.',
        name: 'Bapak Hendra Kusuma',
        role: 'Orang Tua Siswa Kelas X RPL',
        initials: 'HK',
    },
];

export const FAQ_ITEMS: FaqItem[] = [
    {
        id: 'usia',
        question: 'Berapa batas usia dan syarat lulusan untuk mendaftar PPDB?',
        answer: 'Calon peserta didik merupakan lulusan SMP/MTs/sederajat tahun berjalan atau maksimal 1 tahun sebelumnya, dengan usia maksimal 21 tahun pada tanggal 1 Juli tahun ajaran baru.',
    },
    {
        id: 'tes',
        question: 'Apakah ada tes masuk akademik atau sistem zonasi?',
        answer: 'Kami menyediakan pilihan jalur fleksibel: Jalur Zonasi/Domisili, Jalur Prestasi (berbasis nilai rapor & sertifikat tanpa tes tulis berat), Jalur Afirmasi, serta Jalur Reguler dengan asesmen peminatan dan wawancara santai bersama orang tua.',
    },
    {
        id: 'seragam',
        question:
            'Apakah biaya seragam dan buku sudah termasuk dalam rincian biaya?',
        answer: 'Ya, rincian paket seragam (putih abu-abu, batik sekolah, olahraga, dan jas almamater) serta modul belajar tercantum transparan di komponen daftar ulang dan tidak ada pungutan tersembunyi di tengah semester.',
    },
    {
        id: 'beasiswa',
        question:
            'Bagaimana cara mengajukan keringanan biaya atau Jalur Beasiswa?',
        answer: 'Orang tua cukup memilih Jalur Prestasi atau Jalur Afirmasi/KIP pada Langkah 3 formulir pendaftaran online dan mengunggah piagam kejuaraan, rapor, atau kartu KIP/PKH pada langkah unggah berkas.',
    },
    {
        id: 'daftar-hp',
        question: 'Apakah pendaftaran bisa dilakukan sepenuhnya lewat HP?',
        answer: 'Sangat bisa. Formulir kami dilengkapi fitur simpan otomatis dan kompresi foto berkas langsung dari kamera HP, sehingga orang tua dapat mendaftar dengan nyaman dari rumah.',
    },
];
