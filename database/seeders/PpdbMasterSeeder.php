<?php

namespace Database\Seeders;

use App\Models\PpdbDocumentRequirement;
use App\Models\PpdbFacility;
use App\Models\PpdbFeePlan;
use App\Models\PpdbFormField;
use App\Models\PpdbMajor;
use App\Models\PpdbTrack;
use App\Models\PpdbWave;
use Illuminate\Database\Seeder;

class PpdbMasterSeeder extends Seeder
{
    /**
     * Seed default dynamic PPDB form fields.
     */
    public function run(): void
    {
        $fields = [
            // Step 1: Biodata Siswa
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'Nama Lengkap Siswa',
                'name' => 'nama_lengkap',
                'type' => 'text',
                'placeholder' => 'Sesuai Akta Kelahiran / Ijazah',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 1,
            ],
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'NIK / No. KTP Siswa',
                'name' => 'nik_ktp',
                'type' => 'number',
                'validation' => ['numeric' => true, 'exact_digits' => 16],
                'placeholder' => '16 digit NIK sesuai KK',
                'is_required' => true,
                'is_sensitive' => true,
                'sort_order' => 2,
            ],
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'NISN',
                'name' => 'nisn',
                'type' => 'number',
                'validation' => ['numeric' => true, 'exact_digits' => 10],
                'placeholder' => '10 digit NISN',
                'is_required' => true,
                'is_sensitive' => true,
                'sort_order' => 3,
            ],
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'Tempat Lahir',
                'name' => 'tempat_lahir',
                'type' => 'text',
                'placeholder' => 'Contoh: Bandung',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 4,
            ],
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'Tanggal Lahir',
                'name' => 'tanggal_lahir',
                'type' => 'date',
                'placeholder' => null,
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 5,
            ],
            [
                'step' => 1,
                'section' => 'biodata',
                'label' => 'Asal Sekolah',
                'name' => 'asal_sekolah',
                'type' => 'text',
                'placeholder' => 'Contoh: SMPN 1 Nusantara',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 6,
            ],

            // Step 2: Data Orang Tua / Wali
            [
                'step' => 2,
                'section' => 'orang_tua',
                'label' => 'Nama Ayah / Wali',
                'name' => 'nama_ayah',
                'type' => 'text',
                'placeholder' => 'Nama lengkap ayah atau wali',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 1,
            ],
            [
                'step' => 2,
                'section' => 'orang_tua',
                'label' => 'Nama Ibu Kandung',
                'name' => 'nama_ibu',
                'type' => 'text',
                'placeholder' => 'Nama lengkap ibu kandung',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 2,
            ],
            [
                'step' => 2,
                'section' => 'orang_tua',
                'label' => 'Nomor WhatsApp Orang Tua',
                'name' => 'no_whatsapp_ortu',
                'type' => 'number',
                'validation' => ['numeric' => true, 'min_digits' => 10, 'max_digits' => 15],
                'placeholder' => '08xxxxxxxxxx',
                'is_required' => true,
                'is_sensitive' => true,
                'sort_order' => 3,
            ],
            [
                'step' => 2,
                'section' => 'orang_tua',
                'label' => 'Alamat Domisili Lengkap',
                'name' => 'alamat_domisili',
                'type' => 'textarea',
                'placeholder' => 'Jalan, RT/RW, Kelurahan, Kecamatan',
                'is_required' => true,
                'is_sensitive' => false,
                'sort_order' => 4,
            ],
        ];

        foreach ($fields as $field) {
            PpdbFormField::query()->updateOrCreate(
                ['name' => $field['name']],
                [...$field, 'is_active' => true],
            );
        }

        $documents = [
            [
                'name' => 'Kartu Keluarga (KK)',
                'code' => 'KK',
                'description' => 'Scan atau foto Kartu Keluarga terbaru yang jelas terbaca.',
                'is_required' => true,
                'max_size_kb' => 2048,
                'allowed_mimes' => 'pdf,jpg,jpeg,png',
            ],
            [
                'name' => 'Akta Kelahiran',
                'code' => 'AKTA',
                'description' => 'Scan atau foto Akta Kelahiran calon siswa.',
                'is_required' => true,
                'max_size_kb' => 2048,
                'allowed_mimes' => 'pdf,jpg,jpeg,png',
            ],
            [
                'name' => 'Rapor Semester Terakhir / SKL',
                'code' => 'RAPOR',
                'description' => 'Gabungan PDF atau foto halaman nilai rapor / Surat Keterangan Lulus.',
                'is_required' => true,
                'max_size_kb' => 4096,
                'allowed_mimes' => 'pdf,jpg,jpeg,png',
            ],
            [
                'name' => 'Pas Foto Berwarna Terbaru',
                'code' => 'FOTO',
                'description' => 'Pas foto resmi latar belakang merah/biru ukuran 3x4.',
                'is_required' => true,
                'max_size_kb' => 1024,
                'allowed_mimes' => 'jpg,jpeg,png',
            ],
        ];

        foreach ($documents as $doc) {
            PpdbDocumentRequirement::query()->updateOrCreate(
                ['code' => $doc['code']],
                [...$doc, 'is_active' => true],
            );
        }

        PpdbWave::query()->updateOrCreate(
            ['name' => 'Gelombang 1', 'academic_year' => '2026/2027'],
            [
                'start_date' => now()->subDays(7)->toDateString(),
                'end_date' => now()->addDays(30)->toDateString(),
                'is_active' => true,
            ],
        );

        $tracks = [
            [
                'name' => 'Jalur Zonasi / Domisili',
                'code' => 'ZONASI',
                'quota' => 120,
                'description' => 'Diperuntukkan bagi calon siswa yang berdomisili di dalam radius zonasi sekolah.',
            ],
            [
                'name' => 'Jalur Prestasi',
                'code' => 'PRESTASI',
                'quota' => 60,
                'description' => 'Seleksi berdasarkan nilai rapor dan/atau sertifikat kejuaraan akademik maupun non-akademik.',
            ],
            [
                'name' => 'Jalur Afirmasi / KIP',
                'code' => 'AFIRMASI',
                'quota' => 45,
                'description' => 'Prioritas bagi calon siswa dari keluarga kurang mampu pemegang KIP, PKH, atau SKTM.',
            ],
            [
                'name' => 'Jalur Reguler / Umum',
                'code' => 'REGULER',
                'quota' => 75,
                'description' => 'Seleksi umum terbuka melalui tes potensi akademik dan wawancara.',
            ],
        ];

        foreach ($tracks as $track) {
            PpdbTrack::query()->updateOrCreate(
                ['code' => $track['code']],
                [...$track, 'is_active' => true],
            );
        }

        $majors = [
            ['name' => 'IPA / Sains', 'code' => 'IPA', 'quota' => 120],
            ['name' => 'IPS / Sosial', 'code' => 'IPS', 'quota' => 90],
            ['name' => 'Rekayasa Perangkat Lunak', 'code' => 'RPL', 'quota' => 90],
        ];

        foreach ($majors as $major) {
            PpdbMajor::query()->updateOrCreate(
                ['code' => $major['code']],
                [...$major, 'is_active' => true],
            );
        }

        $facilities = [
            [
                'category' => 'Ruang Kelas',
                'title' => 'Smart Classroom Ergonomis',
                'caption' => 'Ruang kelas ber-AC dengan pencahayaan alami, papan interaktif, dan rasio maksimal 24 siswa.',
                'image_path' => 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 1,
            ],
            [
                'category' => 'Ruang Kelas',
                'title' => 'Perpustakaan & Learning Commons',
                'caption' => 'Ruang baca tenang dengan 12.000+ koleksi buku cetak, e-library, dan area diskusi kelompok.',
                'image_path' => 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 2,
            ],
            [
                'category' => 'Ruang Kelas',
                'title' => 'Student Collaboration Hub',
                'caption' => 'Area kolaborasi terbuka yang nyaman untuk pengerjaan proyek kreatif dan bimbingan belajar.',
                'image_path' => 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 3,
            ],
            [
                'category' => 'Laboratorium',
                'title' => 'Laboratorium Sains Terpadu',
                'caption' => 'Fasilitas praktikum Fisika, Kimia, dan Biologi berstandar keselamatan tinggi dan alat modern.',
                'image_path' => 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 4,
            ],
            [
                'category' => 'Laboratorium',
                'title' => 'Lab Komputer, Coding & Robotika',
                'caption' => 'Workstation performa tinggi untuk pemrograman web, desain UI/UX, dan perakitan robotika.',
                'image_path' => 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 5,
            ],
            [
                'category' => 'Laboratorium',
                'title' => 'Studio Digital & Podcast Siswa',
                'caption' => 'Ruang produksi konten edukatif, fotografi, serta pelatihan public speaking modern.',
                'image_path' => 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 6,
            ],
            [
                'category' => 'Olahraga & Seni',
                'title' => 'Sport Hall & Lapangan Basket',
                'caption' => 'Arena olahraga semi-indoor standar kompetisi untuk basket, futsal, dan bulu tangkis.',
                'image_path' => 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 7,
            ],
            [
                'category' => 'Olahraga & Seni',
                'title' => 'Auditorium & Ruang Musik',
                'caption' => 'Panggung pertunjukan teater, ansambel musik, dan seminar inspiratif bersama tokoh nasional.',
                'image_path' => 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 8,
            ],
            [
                'category' => 'Olahraga & Seni',
                'title' => 'Taman Hijau & Area Kantin Sehat',
                'caption' => 'Lingkungan asri teduh dengan kantin terkurasi gizi seimbang untuk kenyamanan aktivitas seharian.',
                'image_path' => 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=900&q=80',
                'sort_order' => 9,
            ],
        ];

        foreach ($facilities as $facility) {
            PpdbFacility::query()->updateOrCreate(
                ['title' => $facility['title']],
                [...$facility, 'is_active' => true],
            );
        }

        $feePlans = [
            [
                'name' => 'Jalur Reguler',
                'badge' => 'Umum & Zonasi',
                'subtitle' => 'Terbuka untuk seluruh lulusan SMP/MTs dengan fasilitas cicilan uang pangkal tanpa bunga.',
                'monthly_fee' => 'Rp 850.000',
                'registration_fee' => 'Gratis (Rp 0)',
                'components' => [
                    ['label' => 'Biaya Pendaftaran Online', 'value' => 'Gratis'],
                    ['label' => 'Dana Pengembangan (DSP)', 'value' => 'Rp 6.500.000 (bisa 3x cicil)'],
                    ['label' => 'SPP Bulanan (inkl. lab & ekskul)', 'value' => 'Rp 850.000 / bulan'],
                    ['label' => 'Paket 4 Stel Seragam & Modul', 'value' => 'Rp 1.450.000'],
                    ['label' => 'Potongan Early Bird Gel. 1', 'value' => 'Diskon DSP 20%'],
                ],
                'cta_label' => 'Daftar Jalur Reguler',
                'is_featured' => false,
                'sort_order' => 1,
            ],
            [
                'name' => 'Jalur Prestasi & Beasiswa',
                'badge' => 'Rekomendasi · Potongan hingga 100%',
                'subtitle' => 'Khusus siswa berprestasi akademik (nilai rapor ≥ 88), juara lomba min. tingkat kota, atau tahfidz.',
                'monthly_fee' => 'Mulai Rp 0 – Rp 425.000',
                'registration_fee' => 'Gratis (Rp 0)',
                'components' => [
                    ['label' => 'Biaya Pendaftaran Online', 'value' => 'Gratis'],
                    ['label' => 'Dana Pengembangan (DSP)', 'value' => 'Potongan 50% – 100%'],
                    ['label' => 'SPP Bulanan', 'value' => 'Subsidi hingga 100% (1 tahun penuh)'],
                    ['label' => 'Paket 4 Stel Seragam & Modul', 'value' => 'Termasuk subsidi parsial'],
                    ['label' => 'Program Mentoring Khusus PTN', 'value' => 'Termasuk tanpa biaya tambahan'],
                ],
                'cta_label' => 'Ajukan Jalur Prestasi',
                'is_featured' => true,
                'sort_order' => 2,
            ],
        ];

        foreach ($feePlans as $plan) {
            PpdbFeePlan::query()->updateOrCreate(
                ['name' => $plan['name']],
                [...$plan, 'is_active' => true],
            );
        }
    }
}
