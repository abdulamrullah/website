import type {
  CableStandard,
  CheatsheetEntry,
  CpElementInfo,
  FiberItem,
  FiberRepairStep,
  FirewallRule,
  HardeningItem,
  IdsEvent,
  QuizQuestion,
  SkkniRef,
  TopologyLink,
  TopologyNode,
  VlsmRequirement,
  WifiStandard,
  WireColorId,
  WireColorInfo,
} from '../types/tkj';

export const SUBJECT_OBJECTIVES: string[] = [
  'Menerapkan perencanaan topologi, arsitektur jaringan, dan pengalamatan jaringan.',
  'Menerapkan instalasi, perawatan, dan perbaikan jaringan kabel dan nirkabel.',
  'Menerapkan sistem keamanan jaringan.',
  'Menerapkan konfigurasi perangkat jaringan.',
  'Menerapkan konfigurasi layanan server.',
  'Menerapkan manajemen pekerjaan (perencanaan, pengorganisasian, pelaksanaan, evaluasi, presentasi) dan kerja sama tim.',
  'Beradaptasi pada konteks atau situasi kerja yang berbeda.',
];

export const GRADUATE_DIMENSIONS: { title: string; focus: string }[] = [
  { title: 'Keimanan dan Ketakwaan', focus: 'Etika profesi, kejujuran konfigurasi, dan tanggung jawab keamanan data.' },
  { title: 'Kewargaan', focus: 'Mematuhi regulasi ruang siber, SKKNI, dan standar K3 nasional.' },
  { title: 'Penalaran Kritis', focus: 'Berpikir komputasional saat mendiagnosis gangguan konektivitas.' },
  { title: 'Kreativitas', focus: 'Merancang arsitektur VLAN, VLSM, dan layanan yang efisien sesuai anggaran.' },
  { title: 'Kolaborasi', focus: 'Pembagian peran teknisi kabel, router, server, dan dokumentasi dalam PjBL.' },
  { title: 'Kemandirian', focus: 'Eksplorasi mandiri pada kalkulator, terminal CLI, dan refleksi belajar.' },
  { title: 'Kesehatan', focus: 'Disiplin ergonomi kerja, manajemen kabel rapi, dan keselamatan K3.' },
  { title: 'Komunikasi', focus: 'Menyusun laporan teknis dan mempresentasikan solusi untuk pelanggan.' },
];

export const SKKNI_REFERENCES: SkkniRef[] = [
  { id: 1, regulation: 'Kepmenaker RI No. 300 Tahun 2020', title: 'SKKNI Bidang Internet of Things' },
  { id: 2, regulation: 'Kepmenaker RI No. 55 Tahun 2015', title: 'SKKNI Bidang Keamanan Informasi' },
  { id: 3, regulation: 'Kepmenaker RI No. 102 Tahun 2023', title: 'SKKNI Bidang Cloud Computing' },
  { id: 4, regulation: 'Kepmenaker RI No. 637 Tahun 2016', title: 'SKKNI Bidang Optimalisasi Jaringan Seluler' },
  { id: 5, regulation: 'Kepmenaker RI No. 101 Tahun 2018', title: 'SKKNI Bidang Instalasi Fiber Optik' },
  { id: 6, regulation: 'Kepmenaker RI No. 321 Tahun 2016', title: 'SKKNI Bidang Jaringan Komputer' },
  { id: 7, regulation: 'Kepmenaker RI No. 285 Tahun 2016', title: 'SKKNI Bidang Computer Technical Support' },
  { id: 8, regulation: 'Kepmenaker RI No. 140 Tahun 2019', title: 'SKKNI Bidang Telekomunikasi Satelit' },
  { id: 9, regulation: 'Kepmenaker RI No. 393 Tahun 2019', title: 'SKKNI K3 dalam Ketinggian' },
  { id: 10, regulation: 'Kepmenaker RI No. 198 Tahun 2017', title: 'SKKNI Penggelaran Jaringan Seluler (Radio Akses)' },
  { id: 11, regulation: 'Kepka BPSDM Komdigi No. 8 Tahun 2025', title: 'Peta Okupasi Nasional Tahun 2025' },
];

export const CP_ELEMENTS: CpElementInfo[] = [
  {
    id: 1,
    shortTitle: 'Perencanaan & Pengalamatan',
    title: '1. Perencanaan dan Pengalamatan Jaringan',
    route: 'element-1',
    capaian:
      'Menerapkan perencanaan topologi, arsitektur jaringan sesuai kebutuhan serta pengalamatan jaringan (subnetting, CIDR, dan VLSM).',
    scope: ['Topologi & arsitektur', 'Kebutuhan teknis pengguna', 'Data perangkat', 'IPv4', 'CIDR & VLSM'],
    summary:
      'Menyusun cetak biru jaringan dimulai dari wawancara kebutuhan pelanggan, penentuan spesifikasi perangkat, hingga pembagian ruang alamat IPv4 tanpa pemborosan menggunakan metode CIDR dan VLSM.',
    skkniIds: [6, 7, 11],
    discoveryPrompt:
      'Geser prefiks CIDR dari /24 ke /27 lalu amati bagaimana bit jaringan bertambah 3 bit dan jumlah host usable menyusut dari 254 menjadi 30.',
    pjblDeliverable: 'Dokumen Analisis Kebutuhan, Daftar Perangkat & Tabel Pengalamatan VLSM Lab Sekolah 2 Lantai.',
    pblCase: {
      title: 'Studi Kasus: Kekurangan IP di Lab Komputer 2 Lantai',
      scenario:
        'Sekolah memiliki 1 blok 10.10.0.0/24 dan ingin membaginya untuk Lab Siswa Lt.1 (60 PC), Lab Siswa Lt.2 (50 PC), Ruang Guru (20 perangkat), Server Lokal (10 server), dan DMZ (8 server). Subnetting FLSM /26 membuat Ruang Guru kehabisan sisa blok.',
      decomposition: [
        'Identifikasi kebutuhan host riil per ruangan dan cadangan pertumbuhan.',
        'Urutkan kebutuhan dari jumlah host terbesar ke terkecil.',
        'Ubah blok awal agar mencukupi seluruh segmen (misalnya 10.10.0.0/23 atau 10.10.10.0/24 bila disesuaikan).',
      ],
      pattern: 'Setiap tambahan 1 bit jaringan membagi kapasitas blok sebelumnya menjadi dua bagian sama besar.',
      solutionSteps: [
        'Alokasikan 10.10.10.0/26 (62 usable) untuk Lab Siswa Lt.1.',
        'Alokasikan 10.10.10.64/26 (62 usable) untuk Lab Siswa Lt.2.',
        'Alokasikan 10.10.10.128/27 (30 usable) untuk Ruang Guru.',
        'Alokasikan 10.10.10.160/28 (14 usable) untuk Server Lokal & 10.10.10.176/28 (14 usable) untuk DMZ.',
      ],
    },
  },
  {
    id: 2,
    shortTitle: 'Kabel & Nirkabel',
    title: '2. Teknologi Jaringan Kabel dan Nirkabel',
    route: 'element-2',
    capaian:
      'Menerapkan instalasi jaringan kabel (twisted pair cable dan fiber optic) dan jaringan nirkabel.',
    scope: ['Twisted pair RJ-45', 'Jenis & alat kerja fiber optic', 'Sambungan & perbaikan FO', 'Standar nirkabel Wi-Fi'],
    summary:
      'Menguasai media transmisi fisik dan gelombang radio: urutan crimping T568A/B, pemilihan kabel Single-Mode vs Multi-Mode, prosedur fusion splicing dan pengujian OTDR, hingga perencanaan kanal Wi-Fi bebas interferensi.',
    skkniIds: [4, 5, 6, 9, 10],
    discoveryPrompt:
      'Ubah jarak dan jumlah dinding penghalang pada kalkulator Wi-Fi untuk membandingkan redaman sinyal 2.4 GHz vs 5 GHz di ruang lab beton.',
    pjblDeliverable: 'Hasil uji kabel UTP Straight/Cross lulus cable tester dan SOP penyambungan fiber optic backbone Lt.1–Lt.2.',
    pblCase: {
      title: 'Studi Kasus: Backbone Fiber Optic Lantai 2 Putus',
      scenario:
        'Koneksi dari ruang server lantai 1 ke switch distribusi lantai 2 terputus total setelah renovasi plafon. Lampu indikator SFP pada core switch mati.',
      decomposition: [
        'Pisahkan kemungkinan gangguan perangkat (SFP/switch) dengan kerusakan media kabel.',
        'Ukur redaman dan estimasi titik putus menggunakan VFL atau OTDR.',
        'Periksa kepatuhan K3 (kacamata pelindung, wadah limbah kaca fiber, helm saat di tangga/ketinggian).',
      ],
      pattern: 'Redaman sangat tinggi (>15 dB) atau pantulan kuat di jarak tertentu menandakan tekukan tajam atau patahan inti.',
      solutionSteps: [
        'Uji dengan Visual Fault Locator untuk mendeteksi kebocoran cahaya dekat patch panel.',
        'Lakukan pengukuran OTDR untuk menemukan jarak pasti titik putus.',
        'Kupas jaket, bersihkan alkohol 99%, potong dengan fiber cleaver, lalu sambung menggunakan fusion splicer.',
        'Pasang protection sleeve, rapikan pada tray OTB, dan verifikasi loss <= 0.1 dB per splice.',
      ],
    },
  },
  {
    id: 3,
    shortTitle: 'Keamanan Jaringan',
    title: '3. Keamanan Jaringan',
    route: 'element-3',
    capaian: 'Menerapkan sistem keamanan jaringan.',
    scope: ['Ancaman & serangan', 'Host hardening', 'DMZ', 'Pengujian keamanan', 'Autentikasi', 'IDS/IPS & kriptografi'],
    summary:
      'Melindungi aset jaringan sekolah dari akses tidak sah melalui penguatan host server, pemisahan zona DMZ, aturan firewall berlapis, deteksi serangan IDS/IPS, autentikasi terpusat, dan kriptografi modern.',
    skkniIds: [2, 3, 6],
    discoveryPrompt:
      'Nonaktifkan aturan "Blokir DMZ ke LAN" pada visualizer firewall dan uji apakah lalu lintas SQL dari web publik seharusnya ditolak.',
    pjblDeliverable: 'Checklist Host Hardening Server Linux, Matriks Firewall DMZ-LAN-WAN, dan Log Analisis Serangan IDS/IPS.',
    pblCase: {
      title: 'Studi Kasus: Server Web Sekolah Diretas untuk Menyerang LAN',
      scenario:
        'Web portal sekolah yang diakses dari internet ditempatkan di segmen IP yang sama dengan PC administrasi guru. Saat celah CMS dieksploitasi, penyerang memindai server nilai lokal.',
      decomposition: [
        'Tentukan layanan mana yang wajib terbuka ke publik dan mana yang harus privat.',
        'Identifikasi jalur pergerakan lateral (lateral movement) dari web server ke jaringan guru.',
        'Petakan mekanisme autentikasi dan pencatatan log yang hilang.',
      ],
      pattern: 'Menempatkan server publik di dalam LAN menghilangkan batas isolasi ketika terjadi kompromi aplikasi.',
      solutionSteps: [
        'Pindahkan server web ke zona DMZ (172.16.50.0/28) di port router terpisah.',
        'Izinkan hanya TCP 80/443 dari WAN ke DMZ; blokir inisiasi koneksi DMZ menuju LAN.',
        'Terapkan host hardening (tutup port tidak perlu, SSH key-only, nonaktifkan login root).',
        'Aktifkan IDS/IPS untuk memantau pola port scan dan brute force SSH.',
      ],
    },
  },
  {
    id: 4,
    shortTitle: 'Konfigurasi Perangkat',
    title: '4. Konfigurasi Perangkat Jaringan',
    route: 'element-4',
    capaian: 'Menerapkan konfigurasi perangkat jaringan.',
    scope: ['VLAN & Trunk 802.1Q', 'Routing statis/dinamis', 'NAT & Gateway', 'Proxy', 'Manajemen bandwidth', 'Load balancing'],
    summary:
      'Menerjemahkan rancangan logis ke konfigurasi nyata di perangkat switch dan router (Cisco IOS & MikroTik RouterOS): segmentasi VLAN, penandaan Trunk 802.1Q, routing, translasi NAT, pembatasan bandwidth, proxy, dan load balancing.',
    skkniIds: [6, 1, 8],
    discoveryPrompt:
      'Ubah bobot alokasi bandwidth Lab Siswa, Ruang Guru, dan Server Lokal untuk melihat pembagian CIR/MIR yang mencegah kemacetan saat jam ujian.',
    pjblDeliverable: 'Skrip konfigurasi VLAN/Trunk 802.1Q, Routing, NAT, dan Queue Bandwidth di Cisco IOS / MikroTik.',
    pblCase: {
      title: 'Studi Kasus: PC Lab Lantai 2 Tidak Bisa Mengakses Server Lokal',
      scenario:
        'Setelah teknisi menambah VLAN 11 untuk Lab Siswa Lt.2, seluruh PC di lantai 2 tidak memperoleh IP gateway dan gagal melakukan ping ke server lokal VLAN 30.',
      decomposition: [
        'Cek apakah VLAN 11 sudah dibuat pada switch lantai 2 maupun core switch.',
        'Periksa daftar allowed VLAN pada tautan Trunk 802.1Q antara switch lantai 2 dan core.',
        'Pastikan sub-interface router atau SVI memiliki IP gateway VLAN 11.',
      ],
      pattern: 'Jika PC lokal saling terhubung tetapi gagal keluar segmen, masalah sering berada di Trunk allowed list atau gateway.',
      solutionSteps: [
        'Tambahkan VLAN 11 pada database VLAN di kedua switch.',
        'Perbarui konfigurasi Trunk 802.1Q agar mengizinkan VLAN 10, 11, 20, 30, 99.',
        'Verifikasi sub-interface/VLAN interface router dan uji kembali dengan ping dan tracert.',
      ],
    },
  },
  {
    id: 5,
    shortTitle: 'Administrasi Server',
    title: '5. Administrasi Sistem Jaringan',
    route: 'element-5',
    capaian: 'Menerapkan konfigurasi layanan server.',
    scope: ['OS jaringan & remote', 'DHCP & DNS', 'FTP, Web, Mail & DB', 'Hosting, VPS & panel', 'VPN & monitoring'],
    summary:
      'Mengelola sistem operasi server jaringan agar layanan inti—DHCP, DNS, SSH, file server, web, email, basis data, VPN, dan pemantauan kesehatan sistem—berjalan andal baik on-premise maupun di VPS.',
    skkniIds: [3, 6, 7, 11],
    discoveryPrompt:
      'Jalankan simulasi DHCP DORA dan resolusi DNS bertahap untuk membedakan pesan broadcast klien dari respons unicast server.',
    pjblDeliverable: 'Dokumentasi layanan DHCP/DNS/Web/DB aktif, perbandingan arsitektur hosting, dan konfigurasi tunnel VPN guru.',
    pblCase: {
      title: 'Studi Kasus: Klien Bisa Ping IP Server tetapi Gagal Buka Domain LMS',
      scenario:
        'PC siswa di Lab Lt.1 berhasil menjalankan ping ke 10.10.30.10, namun browser menampilkan "Server IP address could not be found" saat membuka lms.sekolah.sch.id.',
      decomposition: [
        'Uji konektivitas IP (Layer 3) dan layanan Web port 80/443.',
        'Periksa alamat DNS server yang diberikan DHCP kepada klien.',
        'Verifikasi record A pada zona DNS internal untuk lms.sekolah.sch.id.',
      ],
      pattern: 'Akses IP berhasil sementara nama domain gagal menunjukkan masalah pada resolusi DNS, bukan pada jalur kabel atau routing.',
      solutionSteps: [
        'Pastikan opsi DNS pada DHCP server mengarah ke 10.10.30.10.',
        'Tambahkan/perbaiki record A lms.sekolah.sch.id -> 10.10.30.10 dan reload layanan BIND9.',
        'Lakukan pengujian ulang melalui nslookup / browser di sisi klien.',
      ],
    },
  },
];

export const DEFAULT_VLSM_REQUIREMENTS: VlsmRequirement[] = [
  { id: 'v-lab1', name: 'Lab Siswa Lt.1', vlanId: 10, floor: 'Lantai 1', hostsNeeded: 45 },
  { id: 'v-lab2', name: 'Lab Siswa Lt.2', vlanId: 11, floor: 'Lantai 2', hostsNeeded: 42 },
  { id: 'v-guru', name: 'Ruang Guru & TU', vlanId: 20, floor: 'Lantai 2', hostsNeeded: 20 },
  { id: 'v-srv', name: 'Server Lokal', vlanId: 30, floor: 'Lantai 1', hostsNeeded: 10 },
  { id: 'v-mgmt', name: 'Manajemen Perangkat', vlanId: 99, floor: 'Lantai 1–2', hostsNeeded: 8 },
];

export const WIRE_COLORS: Record<WireColorId, WireColorInfo> = {
  'white-orange': { id: 'white-orange', label: 'Putih Oranye', shortLabel: 'P.Or', primaryHex: '#F97316', stripeHex: '#FFFFFF' },
  orange: { id: 'orange', label: 'Oranye', shortLabel: 'Or', primaryHex: '#EA580C' },
  'white-green': { id: 'white-green', label: 'Putih Hijau', shortLabel: 'P.Hj', primaryHex: '#16A34A', stripeHex: '#FFFFFF' },
  blue: { id: 'blue', label: 'Biru', shortLabel: 'Br', primaryHex: '#2563EB' },
  'white-blue': { id: 'white-blue', label: 'Putih Biru', shortLabel: 'P.Br', primaryHex: '#2563EB', stripeHex: '#FFFFFF' },
  green: { id: 'green', label: 'Hijau', shortLabel: 'Hj', primaryHex: '#15803D' },
  'white-brown': { id: 'white-brown', label: 'Putih Cokelat', shortLabel: 'P.Ck', primaryHex: '#92400E', stripeHex: '#FFFFFF' },
  brown: { id: 'brown', label: 'Cokelat', shortLabel: 'Ck', primaryHex: '#78350F' },
};

export const T568_SEQUENCES: Record<CableStandard, WireColorId[]> = {
  T568A: ['white-green', 'green', 'white-orange', 'blue', 'white-blue', 'orange', 'white-brown', 'brown'],
  T568B: ['white-orange', 'orange', 'white-green', 'blue', 'white-blue', 'green', 'white-brown', 'brown'],
};

export const FIBER_CATALOG: FiberItem[] = [
  {
    id: 'fo-smf',
    category: 'kabel',
    name: 'Single-Mode Fiber (SMF OS2)',
    spec: 'Inti 9 µm · Jaket Kuning · Jarak > 10–40 km',
    function: 'Digunakan untuk backbone jarak jauh antar gedung, ISP, dan koneksi kampus utama dengan laser 1310/1550 nm.',
    tip: 'Jangan memandang langsung ujung konektor SMF karena laser tidak terlihat mata.',
  },
  {
    id: 'fo-mmf',
    category: 'kabel',
    name: 'Multi-Mode Fiber (MMF OM3/OM4)',
    spec: 'Inti 50 µm · Jaket Aqua · Jarak 300–550 m',
    function: 'Ideal untuk backbone antar lantai dalam satu gedung sekolah (misalnya Lt.1 ke Lt.2) dengan transceiver SFP+ SR.',
    tip: 'Lebih ekonomis untuk transceiver jarak pendek dibanding SMF.',
  },
  {
    id: 'fo-drop',
    category: 'kabel',
    name: 'Drop Core FTTH G.657A',
    spec: '1–2 Core · Tahan tekukan (Bend-Insensitive)',
    function: 'Kabel distribusi dari ODP menuju perangkat pelanggan atau ruang router sekolah.',
    tip: 'Kupas kawat penguat baja (messenger) terlebih dahulu dengan tang potong.',
  },
  {
    id: 'fo-splicer',
    category: 'alat',
    name: 'Fusion Splicer',
    spec: 'Peleburan inti dengan busur listrik · Loss ≤ 0.05 dB',
    function: 'Menyambungkan dua ujung serat optik secara permanen dengan pelurusan sumbu X/Y otomatis.',
    tip: 'Rutin bersihkan V-groove dan lensa kamera dengan cotton swab alkohol.',
  },
  {
    id: 'fo-otdr',
    category: 'alat',
    name: 'OTDR (Optical Time Domain Reflectometer)',
    spec: 'Pulsa balik optik · Lokasi putus & redaman total',
    function: 'Memetakan jarak pasti kerusakan kabel, kualitas sambungan splice, serta nilai loss dalam dB/km.',
    tip: 'Gunakan launch cable untuk menghilangkan blind zone di dekat titik uji.',
  },
  {
    id: 'fo-cleaver',
    category: 'alat',
    name: 'Fiber Cleaver',
    spec: 'Sudut potong presisi < 0.5°',
    function: 'Memotong ujung inti kaca fiber secara rata agar pantulan dan loss saat splicing minimal.',
    tip: 'Selalu tampung serpihan kaca fiber di tempat khusus agar tidak menusuk kulit.',
  },
  {
    id: 'fo-stripper',
    category: 'alat',
    name: 'Fiber Stripper (3-Hole)',
    spec: 'Lubang 250 µm · 900 µm · 2–3 mm',
    function: 'Mengupas jaket luar, buffer, dan coating akrilat tanpa menggores inti cladding 125 µm.',
    tip: 'Tarik perlahan tegak lurus; jika terasa berat, periksa sudut mata pisau.',
  },
  {
    id: 'fo-vfl',
    category: 'alat',
    name: 'Visual Fault Locator (VFL)',
    spec: 'Laser merah tampak 650 nm · 5–30 mW',
    function: 'Mendeteksi patahan, tekukan tajam, atau salah urut core pada jarak pendek di patch panel.',
    tip: 'Matikan saat tidak dipakai dan tutup kembali konektor pelindung debu.',
  },
  {
    id: 'fo-sc-lc',
    category: 'konektor',
    name: 'Konektor SC & LC (UPC / APC)',
    spec: 'SC (kotak, push-pull) · LC (kecil, SFP transceiver)',
    function: 'SC umum untuk FTTH/ODP, sedangkan LC banyak dipakai pada modul SFP switch backbone gedung. APC (hijau) memiliki sudut 8°.',
    tip: 'Jangan mencampurkan konektor UPC (biru) langsung ke APC (hijau) karena menimbulkan loss tinggi.',
  },
];

export const FIBER_REPAIR_STEPS: FiberRepairStep[] = [
  {
    id: 'fs-1',
    step: 1,
    title: 'Identifikasi Titik Gangguan & Persiapan K3',
    detail: 'Uji kontinuitas dengan VFL/OTDR untuk menemukan lokasi putus, lalu siapkan meja kerja bersih dan wadah limbah serpihan fiber.',
    k3Note: 'Wajib mengenakan kacamata pelindung dan menghindari kerja di ketinggian tanpa harness sesuai SKKNI K3.',
  },
  {
    id: 'fs-2',
    step: 2,
    title: 'Pasang Protection Sleeve & Kupas Lapisan',
    detail: 'Masukkan selongsong pelindung (heat shrink sleeve) ke salah satu sisi sebelum dikupas. Gunakan fiber stripper 3 lubang untuk mengupas coating.',
    k3Note: 'Jangan meniup serpihan kaca dengan mulut atau menyeka di pakaian.',
  },
  {
    id: 'fs-3',
    step: 3,
    title: 'Pembersihan dengan Alkohol Isopropil 99%',
    detail: 'Usap inti fiber menggunakan tisu bebas serat (lint-free wipe) yang dibasahi alkohol isopropil hingga berbunyi bersih.',
    k3Note: 'Tutup kembali botol alkohol jauh dari sumber panas fusion splicer.',
  },
  {
    id: 'fs-4',
    step: 4,
    title: 'Pemotongan Presisi (Cleaving)',
    detail: 'Letakkan ujung fiber pada fiber cleaver (panjang kupasan sesuai ukuran splicer, umumnya 12–16 mm) dan potong satu gerakan mantap.',
    k3Note: 'Buang potongan kaca langsung ke kotak limbah tajam tertutup.',
  },
  {
    id: 'fs-5',
    step: 5,
    title: 'Penjajaran & Fusion Splicing',
    detail: 'Letakkan kedua ujung di V-groove splicer tanpa menyentuh elektroda. Tutup pelindung dan jalankan proses fusi hingga estimasi loss tampil.',
    k3Note: 'Periksa nilai loss layar: sambungan baik biasanya ≤ 0.05 dB (MMF/SMF).',
  },
  {
    id: 'fs-6',
    step: 6,
    title: 'Pemanasan Sleeve & Pengujian Akhir',
    detail: 'Geser protection sleeve tepat di tengah titik sambung, panaskan di heater, simpan rapi di kaset OTB, lalu ukur ulang dengan OPM/OTDR.',
    k3Note: 'Jaga radius tekuk kabel minimal 3 cm agar tidak terjadi macrobending loss.',
  },
];

export const WIFI_STANDARDS: WifiStandard[] = [
  {
    id: 'wifi4',
    ieee: '802.11n',
    genName: 'Wi-Fi 4',
    band: '2.4 GHz / 5 GHz',
    maxSpeed: '600 Mbps',
    maxChannelWidth: '40 MHz',
    typicalRangeM: 45,
    notes: 'Masih dipakai perangkat IoT lawas; di 2.4 GHz gunakan hanya kanal non-overlap 1, 6, dan 11.',
  },
  {
    id: 'wifi5',
    ieee: '802.11ac',
    genName: 'Wi-Fi 5',
    band: '5 GHz',
    maxSpeed: '3.5 Gbps',
    maxChannelWidth: '80 / 160 MHz',
    typicalRangeM: 28,
    notes: 'Minim interferensi untuk lab multimedia atau ruang guru dengan kepadatan sedang.',
  },
  {
    id: 'wifi6',
    ieee: '802.11ax',
    genName: 'Wi-Fi 6 / 6E',
    band: '2.4 / 5 / 6 GHz',
    maxSpeed: '9.6 Gbps',
    maxChannelWidth: '160 MHz',
    typicalRangeM: 32,
    notes: 'OFDMA dan MU-MIMO sangat efektif untuk 40+ klien serentak saat ujian berbasis komputer.',
  },
  {
    id: 'wifi7',
    ieee: '802.11be',
    genName: 'Wi-Fi 7',
    band: '2.4 / 5 / 6 GHz',
    maxSpeed: '46 Gbps',
    maxChannelWidth: '320 MHz',
    typicalRangeM: 30,
    notes: 'Multi-Link Operation (MLO) menggabungkan beberapa pita untuk latensi sangat rendah.',
  },
];

export const HARDENING_ITEMS: HardeningItem[] = [
  { id: 'h-ssh-key', category: 'OS & Akses', title: 'Nonaktifkan login root & wajibkan SSH Key', detail: 'Ubah PermitRootLogin no dan PasswordAuthentication no pada /etc/ssh/sshd_config.', impact: 'Kritis' },
  { id: 'h-sudo', category: 'OS & Akses', title: 'Terapkan prinsip least privilege (sudo terbatas)', detail: 'Setiap admin memakai akun pribadi dan hak sudo hanya untuk perintah yang dibutuhkan.', impact: 'Tinggi' },
  { id: 'h-port-close', category: 'Layanan & Port', title: 'Tutup layanan tidak perlu (Telnet, FTP plaintext)', detail: 'Ganti Telnet dengan SSH (TCP 22) dan FTP biasa dengan SFTP/FTPS.', impact: 'Kritis' },
  { id: 'h-banner', category: 'Layanan & Port', title: 'Sembunyikan versi server (ServerTokens Prod)', detail: 'Kurangi paparan informasi versi Apache/Nginx/OpenSSH dari pemindai otomatis.', impact: 'Sedang' },
  { id: 'h-fw-default', category: 'Firewall & Log', title: 'Kebijakan Firewall default-deny untuk trafik masuk', detail: 'Tolak semua koneksi masuk kecuali port layanan yang secara eksplisit diizinkan.', impact: 'Kritis' },
  { id: 'h-fail2ban', category: 'Firewall & Log', title: 'Aktifkan Fail2ban / pembatasan percobaan login', detail: 'Blokir sementara IP yang gagal autentikasi berulang dalam rentang waktu singkat.', impact: 'Tinggi' },
  { id: 'h-syslog', category: 'Firewall & Log', title: 'Kirim log keamanan ke server syslog terpusat', detail: 'Mencegah penyerang menghapus jejak lokal jika sebuah host berhasil ditembus.', impact: 'Tinggi' },
  { id: 'h-patch', category: 'Pembaruan & Backup', title: 'Jadwalkan pembaruan keamanan OS rutin', detail: 'Tutup celah kernel dan pustaka OpenSSL segera setelah patch stabil dirilis.', impact: 'Tinggi' },
  { id: 'h-backup', category: 'Pembaruan & Backup', title: 'Lakukan backup 3-2-1 dan uji pemulihan', detail: 'Simpan 3 salinan di 2 media berbeda dengan 1 salinan terisolasi (offsite/offline).', impact: 'Kritis' },
];

export const DEFAULT_FIREWALL_RULES: FirewallRule[] = [
  { id: 'fw-1', name: 'Akses Web Publik ke DMZ', src: 'WAN', dst: 'DMZ', protocol: 'TCP', port: '443', action: 'ALLOW', enabled: true, description: 'Izinkan pengguna internet mengakses portal HTTPS sekolah di DMZ.' },
  { id: 'fw-2', name: 'Isolasi DMZ ke LAN Internal', src: 'DMZ', dst: 'LAN', protocol: 'TCP', port: '3306', action: 'DENY', enabled: true, description: 'Cegah server publik menginisiasi koneksi langsung ke database LAN.' },
  { id: 'fw-3', name: 'Blokir SSH Langsung dari Internet', src: 'WAN', dst: 'LAN', protocol: 'TCP', port: '22', action: 'DENY', enabled: true, description: 'Akses administrasi hanya boleh melalui VPN terenkripsi.' },
  { id: 'fw-4', name: 'Akses LAN ke Web DMZ', src: 'LAN', dst: 'DMZ', protocol: 'TCP', port: '443', action: 'ALLOW', enabled: true, description: 'Guru dan siswa di dalam LAN tetap dapat membuka portal DMZ.' },
  { id: 'fw-5', name: 'Akses Internet dari LAN (NAT)', src: 'LAN', dst: 'WAN', protocol: 'TCP', port: '443', action: 'ALLOW', enabled: true, description: 'Izinkan klien LAN menjelajah internet melalui NAT masquerade.' },
  { id: 'fw-6', name: 'Blokir ICMP Flood dari WAN', src: 'WAN', dst: 'DMZ', protocol: 'ICMP', port: '*', action: 'DENY', enabled: true, description: 'Kurangi pemetaan host dan risiko ping flood eksternal.' },
];

export const IDS_EVENTS: IdsEvent[] = [
  {
    id: 'ids-1',
    attackName: 'TCP SYN Port Scan (Nmap)',
    srcIp: '198.51.100.42',
    dstIp: '172.16.50.10',
    protocol: 'TCP',
    signature: 'ET SCAN Potential Nmap SYN Scan',
    severity: 'Sedang',
    indicators: ['> 60 paket SYN ke port acak dalam 2 detik', 'Tidak ada paket ACK lanjutan (half-open scan)'],
    mitigation: 'Aktifkan rate-limit SYN di firewall dan masukkan IP sumber ke daftar blokir sementara.',
  },
  {
    id: 'ids-2',
    attackName: 'Brute Force SSH',
    srcIp: '203.0.113.88',
    dstIp: '172.16.50.10',
    protocol: 'TCP/22',
    signature: 'ET POLICY SSH Brute Force Attempt',
    severity: 'Tinggi',
    indicators: ['48 kegagalan login user "root" dan "admin" dalam 1 menit', 'Koneksi berulang dari ASN asing'],
    mitigation: 'Tutup TCP/22 dari publik, wajibkan VPN + SSH key, dan aktifkan Fail2ban.',
  },
  {
    id: 'ids-3',
    attackName: 'SQL Injection Probe',
    srcIp: '198.51.100.19',
    dstIp: '172.16.50.10',
    protocol: 'HTTP/443',
    signature: 'ET WEB_SERVER SQL Injection UNION SELECT',
    severity: 'Kritis',
    indicators: ["Payload URL berisi ' OR 1=1 --", 'Pola respons error database pada HTTP 500'],
    mitigation: 'Gunakan prepared statements pada kode aplikasi dan aktifkan mode blokir IPS/WAF.',
  },
  {
    id: 'ids-4',
    attackName: 'SYN Flood DoS',
    srcIp: 'Spoofed (Multiple)',
    dstIp: '203.0.113.2',
    protocol: 'TCP/443',
    signature: 'DOS SYN Flood Inbound Threshold Exceeded',
    severity: 'Kritis',
    indicators: ['Antrean half-open socket penuh (> 10.000 SYN/dtk)', 'Penggunaan CPU gateway melonjak 95%'],
    mitigation: 'Aktifkan SYN Cookies, batasi koneksi per IP, dan koordinasikan mitigasi DDoS dengan ISP.',
  },
];

export const INITIAL_TOPOLOGY_NODES: TopologyNode[] = [
  { id: 'isp', hostname: 'ISP-GW', label: 'Internet ISP', type: 'isp', x: 100, y: 120, ip: '203.0.113.1', mask: '255.255.255.252', gateway: '—', mac: '00:1A:2B:00:00:01', floor: 'Eksternal', zone: 'WAN', role: 'Gateway Upstream ISP', os: 'Carrier Router' },
  { id: 'rtr-core', hostname: 'RTR-SMK', label: 'Router Core', type: 'router', x: 270, y: 120, ip: '10.10.99.1', mask: '255.255.255.240', gateway: '203.0.113.1', vlan: 99, mac: 'D4:CA:6D:10:01:01', floor: 'Lantai 1', zone: 'Core', role: 'NAT, Firewall & Inter-VLAN', os: 'RouterOS / IOS' },
  { id: 'srv-dmz', hostname: 'DMZ-WEB', label: 'Server DMZ', type: 'server', x: 270, y: 265, ip: '172.16.50.10', mask: '255.255.255.240', gateway: '172.16.50.1', mac: '52:54:00:50:10:0A', floor: 'Lantai 1', zone: 'DMZ', role: 'Portal Web Publik (HTTPS)', os: 'Ubuntu Server 24.04' },
  { id: 'sw-core', hostname: 'SW-CORE', label: 'Core Switch', type: 'switch', x: 470, y: 120, ip: '10.10.99.2', mask: '255.255.255.240', gateway: '10.10.99.1', vlan: 99, mac: '00:1B:54:99:00:02', floor: 'Lantai 1', zone: 'Core', role: 'Distribusi Trunk 802.1Q', os: 'Managed L2+' },
  { id: 'srv-lokal', hostname: 'SRV-LOKAL', label: 'Server Lokal', type: 'server', x: 470, y: 265, ip: '10.10.30.10', mask: '255.255.255.240', gateway: '10.10.30.1', vlan: 30, mac: '52:54:00:30:10:0B', floor: 'Lantai 1', zone: 'LAN', role: 'DHCP, DNS, LMS & File', os: 'Debian 12' },
  { id: 'sw-lt2', hostname: 'SW-LT2', label: 'Switch Lt.2', type: 'switch', x: 675, y: 120, ip: '10.10.99.3', mask: '255.255.255.240', gateway: '10.10.99.1', vlan: 99, mac: '00:1B:54:99:00:03', floor: 'Lantai 2', zone: 'Core', role: 'Akses Lab Lt.2 & Guru', os: 'Managed L2' },
  { id: 'pc-lab1', hostname: 'PC-LAB1', label: 'PC Lab Lt.1', type: 'pc', x: 600, y: 265, ip: '10.10.10.15', mask: '255.255.255.192', gateway: '10.10.10.1', vlan: 10, mac: 'A4:BB:6D:10:15:01', floor: 'Lantai 1', zone: 'LAN', role: 'Workstation Praktik Siswa', os: 'Windows / Linux' },
  { id: 'pc-lab2', hostname: 'PC-LAB2', label: 'PC Lab Lt.2', type: 'pc', x: 750, y: 265, ip: '10.10.10.80', mask: '255.255.255.192', gateway: '10.10.10.65', vlan: 11, mac: 'A4:BB:6D:11:80:02', floor: 'Lantai 2', zone: 'LAN', role: 'Workstation Jaringan Lt.2', os: 'Windows / Linux' },
  { id: 'ap-guru', hostname: 'AP-GURU', label: 'AP Ruang Guru', type: 'ap', x: 840, y: 120, ip: '10.10.20.2', mask: '255.255.255.224', gateway: '10.10.20.1', vlan: 20, mac: 'F4:92:BF:20:02:01', floor: 'Lantai 2', zone: 'LAN', role: 'Wi-Fi 6 Guru (VLAN 20)', os: 'AP Controller' },
];

export const INITIAL_TOPOLOGY_LINKS: TopologyLink[] = [
  { id: 'lnk-wan', sourceId: 'isp', targetId: 'rtr-core', sourcePort: 'ge-0/0', targetPort: 'ether1-WAN', medium: 'WAN', vlanMode: 'Routed', active: true, label: 'WAN 200M' },
  { id: 'lnk-dmz', sourceId: 'rtr-core', targetId: 'srv-dmz', sourcePort: 'ether3-DMZ', targetPort: 'eth0', medium: 'Cat6', vlanMode: 'Routed', active: true, label: 'DMZ' },
  { id: 'lnk-core', sourceId: 'rtr-core', targetId: 'sw-core', sourcePort: 'sfp1-TRK', targetPort: 'sfp1', medium: 'Fiber', vlanMode: 'Trunk 802.1Q', allowedVlans: [10, 11, 20, 30, 99], active: true, label: 'Trunk FO' },
  { id: 'lnk-srv', sourceId: 'sw-core', targetId: 'srv-lokal', sourcePort: 'gi0/2', targetPort: 'ens3', medium: 'Cat6', vlanMode: 'Access', vlanId: 30, active: true, label: 'VLAN 30' },
  { id: 'lnk-lab1', sourceId: 'sw-core', targetId: 'pc-lab1', sourcePort: 'gi0/10', targetPort: 'eth0', medium: 'Cat6', vlanMode: 'Access', vlanId: 10, active: true, label: 'VLAN 10' },
  { id: 'lnk-lt2', sourceId: 'sw-core', targetId: 'sw-lt2', sourcePort: 'sfp2-FO', targetPort: 'sfp1-FO', medium: 'Fiber', vlanMode: 'Trunk 802.1Q', allowedVlans: [11, 20, 99], active: true, label: 'FO Lt.2' },
  { id: 'lnk-lab2', sourceId: 'sw-lt2', targetId: 'pc-lab2', sourcePort: 'gi0/12', targetPort: 'eth0', medium: 'Cat6', vlanMode: 'Access', vlanId: 11, active: true, label: 'VLAN 11' },
  { id: 'lnk-guru', sourceId: 'sw-lt2', targetId: 'ap-guru', sourcePort: 'gi0/24', targetPort: 'eth0', medium: 'Wi-Fi', vlanMode: 'Access', vlanId: 20, active: true, label: 'VLAN 20' },
];

export const CHEATSHEET_ENTRIES: CheatsheetEntry[] = [
  { id: 'cs-1', elementId: 1, category: 'Glosarium', title: 'CIDR (Classless Inter-Domain Routing)', description: 'Metode penulisan dan alokasi IP berbasis prefiks panjang bit jaringan (contoh /26) tanpa terikat batas kelas A/B/C lama.' },
  { id: 'cs-2', elementId: 1, category: 'Glosarium', title: 'VLSM (Variable Length Subnet Mask)', description: 'Teknik membagi satu blok IP menjadi beberapa subnet berukuran berbeda sesuai jumlah kebutuhan host tiap segmen.' },
  { id: 'cs-3', elementId: 2, category: 'Glosarium', title: 'OTDR (Optical Time Domain Reflectometer)', description: 'Alat ukur fiber optik untuk memetakan lokasi sambungan, tekukan tajam, redaman total, dan jarak titik putus.' },
  { id: 'cs-4', elementId: 2, category: 'Glosarium', title: 'T568A & T568B', description: 'Standar urutan warna 8 pin kabel twisted pair RJ-45. Ujung sama = Straight-Through, ujung berbeda (A–B) = Cross-Over.' },
  { id: 'cs-5', elementId: 3, category: 'Glosarium', title: 'DMZ (Demilitarized Zone)', description: 'Segmen jaringan terisolasi antara WAN dan LAN yang menampung server publik agar kompromi web tidak langsung merambah jaringan internal.' },
  { id: 'cs-6', elementId: 3, category: 'Glosarium', title: 'Host Hardening', description: 'Langkah pengamanan sistem operasi dengan menutup port tidak perlu, mencabut akses root langsung, memperbarui patch, dan mengaktifkan firewall.' },
  { id: 'cs-7', elementId: 3, category: 'Glosarium', title: 'IDS / IPS', description: 'Intrusion Detection System mendeteksi dan mencatat pola serangan; Intrusion Prevention System sekaligus memutus lalu lintas berbahaya secara aktif.' },
  { id: 'cs-8', elementId: 4, category: 'CLI', platform: 'Cisco IOS', title: 'Buat VLAN & Tetapkan Port Access', code: 'Switch(config)# vlan 10\nSwitch(config-vlan)# name Lab-Siswa-Lt1\nSwitch(config)# interface gi0/10\nSwitch(config-if)# switchport mode access\nSwitch(config-if)# switchport access vlan 10', description: 'Memisahkan domain broadcast Lab Siswa Lt.1 pada switch Cisco.' },
  { id: 'cs-9', elementId: 4, category: 'CLI', platform: 'Cisco IOS', title: 'Konfigurasi Trunk 802.1Q', code: 'Switch(config)# interface sfp1\nSwitch(config-if)# switchport mode trunk\nSwitch(config-if)# switchport trunk allowed vlan 10,11,20,30,99', description: 'Mengizinkan beberapa VLAN melintas dalam satu tautan fiber backbone.' },
  { id: 'cs-10', elementId: 4, category: 'CLI', platform: 'MikroTik', title: 'VLAN Interface & IP Gateway', code: '/interface vlan add name=vlan10-lab1 vlan-id=10 interface=sfp1\n/ip address add address=10.10.10.1/26 interface=vlan10-lab1', description: 'Membuat antarmuka VLAN dan gateway inter-VLAN pada MikroTik RouterOS.' },
  { id: 'cs-11', elementId: 4, category: 'CLI', platform: 'MikroTik', title: 'NAT Masquerade Internet', code: '/ip firewall nat add chain=srcnat out-interface=ether1-WAN action=masquerade\n/ip route add dst-address=0.0.0.0/0 gateway=203.0.113.1', description: 'Menerjemahkan IP privat LAN menuju IP publik ISP.' },
  { id: 'cs-12', elementId: 4, category: 'CLI', platform: 'MikroTik', title: 'Simple Queue Bandwidth Lab', code: '/queue simple add name="Lab-Siswa-Lt1" target=10.10.10.0/26 max-limit=80M/80M limit-at=40M/40M', description: 'Membatasi bandwidth maksimum (MIR 80 Mbps) dan jaminan minimum (CIR 40 Mbps).' },
  { id: 'cs-13', elementId: 5, category: 'CLI', platform: 'Linux', title: 'Uji DNS & Konektivitas Server', code: 'ip addr show\nss -tulnp\nnslookup lms.sekolah.sch.id 10.10.30.10\nsystemctl status bind9 nginx', description: 'Memeriksa IP aktif, port terbuka, resolusi DNS, dan status layanan Linux.' },
  { id: 'cs-14', elementId: 5, category: 'CLI', platform: 'Linux', title: 'Firewall UFW Dasar Host Hardening', code: 'sudo ufw default deny incoming\nsudo ufw default allow outgoing\nsudo ufw allow 22/tcp\nsudo ufw allow 443/tcp\nsudo ufw enable', description: 'Membuka hanya port administrasi SSH dan layanan web HTTPS.' },
  { id: 'cs-15', elementId: 5, category: 'Port', port: '22', protocol: 'TCP', title: 'SSH / SFTP', description: 'Administrasi remote server dan transfer file terenkripsi.' },
  { id: 'cs-16', elementId: 5, category: 'Port', port: '53', protocol: 'UDP / TCP', title: 'DNS', description: 'Resolusi nama domain ke alamat IP (UDP untuk query standar, TCP untuk zone transfer).' },
  { id: 'cs-17', elementId: 5, category: 'Port', port: '67 / 68', protocol: 'UDP', title: 'DHCP Server / Client', description: 'Pemberian alamat IP otomatis melalui siklus DORA (Discover, Offer, Request, Acknowledge).' },
  { id: 'cs-18', elementId: 5, category: 'Port', port: '80 / 443', protocol: 'TCP', title: 'HTTP / HTTPS', description: 'Layanan web server plaintext (80) dan terenkripsi TLS (443).' },
  { id: 'cs-19', elementId: 5, category: 'Port', port: '25 / 587 / 993', protocol: 'TCP', title: 'SMTP / Submission / IMAPS', description: 'Pengiriman email antar server dan pengambilan email terenkripsi.' },
  { id: 'cs-20', elementId: 5, category: 'Port', port: '3306', protocol: 'TCP', title: 'MariaDB / MySQL', description: 'Koneksi basis data relasional internal; jangan diekspos langsung ke WAN.' },
  { id: 'cs-21', elementId: 3, category: 'Port', port: '1812 / 1813', protocol: 'UDP', title: 'RADIUS Auth / Accounting', description: 'Autentikasi terpusat untuk akses Wi-Fi enterprise, VPN, dan login perangkat.' },
  { id: 'cs-22', elementId: 5, category: 'Port', port: '1194 / 51820', protocol: 'UDP', title: 'OpenVPN / WireGuard', description: 'Terowongan VPN aman untuk akses guru dari luar jaringan sekolah.' },
];

export const QUIZ_BANK: QuizQuestion[] = [
  {
    id: 'q1-1',
    elementId: 1,
    difficulty: 'Dasar',
    question: 'Berapa jumlah alamat host yang dapat digunakan (usable) pada subnet 10.10.10.0/26?',
    options: ['64 host', '62 host', '30 host', '126 host'],
    correctIndex: 1,
    explanation: 'Prefiks /26 menyisakan 6 bit host (32 − 26 = 6). Total alamat = 2^6 = 64. Dikurangi 1 network address dan 1 broadcast address = 62 host usable.',
  },
  {
    id: 'q1-2',
    elementId: 1,
    difficulty: 'Menengah',
    question: 'Pada perancangan VLSM untuk Lab A (45 PC), Lab B (20 PC), dan Server (8 unit), urutan alokasi mana yang benar?',
    options: [
      'Server → Lab B → Lab A',
      'Lab B → Lab A → Server',
      'Lab A (/26) → Lab B (/27) → Server (/28)',
      'Semua memakai /26 agar seragam',
    ],
    correctIndex: 2,
    explanation: 'VLSM wajib mengurutkan kebutuhan dari terbesar ke terkecil agar setiap blok dimulai tepat pada batas kelipatan ukurannya tanpa tumpang tindih.',
  },
  {
    id: 'q1-3',
    elementId: 1,
    difficulty: 'Analitis',
    question: 'Apa Subnet Mask desimal untuk prefiks CIDR /29?',
    options: ['255.255.255.224', '255.255.255.240', '255.255.255.248', '255.255.255.252'],
    correctIndex: 2,
    explanation: '/29 memiliki 5 bit jaringan di oktet keempat (11111000 biner) = 128 + 64 + 32 + 16 + 8 = 248, sehingga mask-nya 255.255.255.248.',
  },
  {
    id: 'q2-1',
    elementId: 2,
    difficulty: 'Dasar',
    question: 'Urutan 4 pin pertama kabel UTP standar T568B yang benar adalah...',
    options: [
      'Putih Hijau, Hijau, Putih Oranye, Biru',
      'Putih Oranye, Oranye, Putih Hijau, Biru',
      'Oranye, Putih Oranye, Hijau, Biru',
      'Putih Biru, Biru, Putih Oranye, Oranye',
    ],
    correctIndex: 1,
    explanation: 'Standar T568B: 1-Putih Oranye, 2-Oranye, 3-Putih Hijau, 4-Biru, 5-Putih Biru, 6-Hijau, 7-Putih Cokelat, 8-Cokelat.',
  },
  {
    id: 'q2-2',
    elementId: 2,
    difficulty: 'Menengah',
    question: 'Alat fiber optik yang digunakan untuk mengetahui jarak pasti titik putus kabel sekaligus menilai redaman tiap sambungan adalah...',
    options: ['Fiber Cleaver', 'Fiber Stripper', 'OTDR', 'Crimping Tool'],
    correctIndex: 2,
    explanation: 'OTDR mengirimkan pulsa cahaya dan menganalisis pantulan balik (backscatter) untuk menampilkan jarak putus dan loss dB per sambungan.',
  },
  {
    id: 'q2-3',
    elementId: 2,
    difficulty: 'Menengah',
    question: 'Pada jaringan Wi-Fi 2.4 GHz dengan lebar kanal 20 MHz, tiga kanal yang tidak saling tumpang tindih (non-overlapping) adalah...',
    options: ['1, 2, dan 3', '1, 5, dan 9', '1, 6, dan 11', '2, 7, dan 12'],
    correctIndex: 2,
    explanation: 'Setiap kanal 2.4 GHz selebar 20–22 MHz sedangkan jarak antar pusat kanal hanya 5 MHz. Hanya kanal 1, 6, dan 11 yang terpisah penuh tanpa interferensi berdampingan.',
  },
  {
    id: 'q3-1',
    elementId: 3,
    difficulty: 'Dasar',
    question: 'Mengapa server web portal sekolah yang diakses dari internet sebaiknya diletakkan di zona DMZ?',
    options: [
      'Agar tidak memerlukan alamat IP',
      'Untuk mengisolasi risiko jika server publik berhasil diretas agar tidak langsung mengakses LAN internal',
      'Supaya kecepatan internet siswa menjadi dua kali lipat',
      'Karena HTTPS tidak bisa berjalan di LAN',
    ],
    correctIndex: 1,
    explanation: 'DMZ menjadi zona penyangga terpisah sehingga aturan firewall dapat memblokir inisiasi koneksi langsung dari server publik ke database atau PC guru di LAN.',
  },
  {
    id: 'q3-2',
    elementId: 3,
    difficulty: 'Menengah',
    question: 'Langkah manakah yang termasuk praktik Host Hardening paling kritis pada server Linux baru?',
    options: [
      'Mengaktifkan login root lewat password default',
      'Menyalakan seluruh port layanan agar mudah dites',
      'Menonaktifkan login root SSH, mewajibkan kunci SSH, dan menerapkan firewall default-deny',
      'Menghapus file log agar kapasitas disk selalu kosong',
    ],
    correctIndex: 2,
    explanation: 'Hardening menutup permukaan serangan dengan menonaktifkan akses istimewa langsung, beralih ke kunci kriptografis, dan membatasi port masuk.',
  },
  {
    id: 'q3-3',
    elementId: 3,
    difficulty: 'Analitis',
    question: 'Perbedaan utama antara hashing (misalnya SHA-256) dan enkripsi adalah...',
    options: [
      'Hashing bersifat satu arah untuk integritas/password, sedangkan enkripsi dapat didekripsi kembali dengan kunci',
      'Hashing selalu menghasilkan output lebih panjang dari enkripsi',
      'Enkripsi tidak menggunakan kunci sama sekali',
      'Hashing hanya berlaku untuk file gambar',
    ],
    correctIndex: 0,
    explanation: 'Hash kriptografis (SHA-256) dirancang tidak dapat dibalik (one-way) untuk verifikasi integritas, berbeda dari enkripsi simetris/asimetris.',
  },
  {
    id: 'q4-1',
    elementId: 4,
    difficulty: 'Dasar',
    question: 'Protokol penandaan (tagging) standar IEEE yang memungkinkan beberapa VLAN melintas dalam satu kabel uplink antar switch adalah...',
    options: ['IEEE 802.3u', 'IEEE 802.1Q', 'IEEE 802.11ax', 'DHCP Relay'],
    correctIndex: 1,
    explanation: 'IEEE 802.1Q menyisipkan tag VLAN 4-byte ke dalam frame Ethernet pada tautan Trunk agar switch tujuan mengenali VLAN asalnya.',
  },
  {
    id: 'q4-2',
    elementId: 4,
    difficulty: 'Menengah',
    question: 'Pada manajemen bandwidth MikroTik (Simple Queue), arti parameter limit-at dibanding max-limit adalah...',
    options: [
      'limit-at adalah batas maksimum absolut, max-limit adalah jaminan minimum',
      'limit-at adalah jaminan minimum (CIR), max-limit adalah batas maksimum saat bandwidth tersedia (MIR)',
      'Keduanya memiliki fungsi identik',
      'limit-at hanya berlaku untuk trafik UDP',
    ],
    correctIndex: 1,
    explanation: 'CIR (limit-at) menjamin alokasi minimum ketika jaringan sibuk, sementara MIR (max-limit) membatasi laju puncak ketika kapasitas tersisa.',
  },
  {
    id: 'q4-3',
    elementId: 4,
    difficulty: 'Analitis',
    question: 'Sebuah kantor memakai 2 ISP sekaligus agar saat ISP utama putus koneksi tetap berjalan. Teknik perangkat jaringan yang diterapkan adalah...',
    options: ['VLAN Access', 'Proxy Cache', 'Load Balancing / Failover', 'Sub-netting FLSM'],
    correctIndex: 2,
    explanation: 'Load balancing membagi trafik ke dua atau lebih jalur ISP dan dikombinasikan dengan failover untuk menjaga ketersediaan koneksi.',
  },
  {
    id: 'q5-1',
    elementId: 5,
    difficulty: 'Dasar',
    question: 'Urutan empat tahap negosiasi IP otomatis pada protokol DHCP adalah...',
    options: [
      'Offer → Discover → Acknowledge → Request',
      'Discover → Offer → Request → Acknowledge',
      'Request → Offer → Discover → Acknowledge',
      'Discover → Acknowledge → Offer → Request',
    ],
    correctIndex: 1,
    explanation: 'Siklus DORA: klien broadcast Discover, server membalas Offer, klien memilih dengan Request, dan server mengesahkan lewat Acknowledge.',
  },
  {
    id: 'q5-2',
    elementId: 5,
    difficulty: 'Menengah',
    question: 'Klien berhasil ping ke 10.10.30.10 namun gagal membuka http://lms.sekolah.sch.id di browser. Layanan yang paling mungkin bermasalah adalah...',
    options: ['Kabel UTP fisik', 'Layanan DNS / record A domain', 'Default gateway router', 'Catu daya switch'],
    correctIndex: 1,
    explanation: 'Keberhasilan ping IP membuktikan konektivitas jaringan normal; kegagalan nama domain mengarah ke gangguan resolusi DNS atau entri record A.',
  },
  {
    id: 'q5-3',
    elementId: 5,
    difficulty: 'Analitis',
    question: 'Dibandingkan Shared Hosting, keunggulan utama VPS (Virtual Private Server) bagi layanan sekolah dengan trafik menengah adalah...',
    options: [
      'Tidak memerlukan perawatan keamanan sama sekali',
      'Sumber daya CPU/RAM terdedikasi lebih terisolasi dan kendali penuh konfigurasi sistem operasi (root)',
      'Hanya dapat menjalankan satu halaman HTML statis',
      'Gratis selamanya tanpa batas penyimpanan',
    ],
    correctIndex: 1,
    explanation: 'VPS memberi lingkungan OS terisolasi dengan akses root untuk memasang layanan khusus seperti VPN, database, dan kontrol firewall.',
  },
];

export const SELF_ASSESSMENT_ITEMS = [
  { id: 's1', label: 'Saya mengikuti prosedur K3 (pengelolaan kabel rapi, kacamata & wadah limbah FO) saat praktik.' },
  { id: 's2', label: 'Saya menyelesaikan perhitungan CIDR/VLSM dan pengujian CLI secara jujur tanpa menyalin jawaban.' },
  { id: 's3', label: 'Saya aktif mendengarkan dan membantu rekan kelompok saat troubleshooting jaringan.' },
  { id: 's4', label: 'Saya mencatat perubahan konfigurasi dan langkah perbaikan secara sistematis.' },
];

export const PEER_ASSESSMENT_ITEMS = [
  { id: 'p1', label: 'Kontribusi nyata rekan dalam menyelesaikan bagian tugas proyek PjBL.' },
  { id: 'p2', label: 'Komunikasi jelas saat melaporkan hasil pengujian ping, tracert, atau cable tester.' },
  { id: 'p3', label: 'Sikap terbuka terhadap koreksi teknis dan tanggung jawab atas perangkat lab.' },
];

export const PROCESS_RUBRIC_ITEMS = [
  { id: 'pr1', label: 'Persiapan alat, pemeriksaan fisik kabel/konektor, dan kepatuhan K3.' },
  { id: 'pr2', label: 'Ketepatan langkah konfigurasi VLAN, IP, routing, dan layanan server sesuai urutan.' },
  { id: 'pr3', label: 'Penerapan berpikir komputasional (dekomposisi masalah, pola gangguan, uji verifikasi).' },
];

export const PRODUCT_RUBRIC_ITEMS = [
  { id: 'pd1', label: 'Efisiensi desain pengalamatan VLSM & kerapian diagram topologi 2 lantai.' },
  { id: 'pd2', label: 'Konektivitas end-to-end sesuai spesifikasi serta keamanan isolasi DMZ/LAN.' },
  { id: 'pd3', label: 'Kelengkapan dokumentasi teknis, tabel IP/VLAN, dan laporan akhir untuk pelanggan.' },
];

export const CASE_STUDY_CHECKLIST = [
  { id: 'cs-lab-1', label: 'Menganalisis kebutuhan jumlah host Lab Lt.1, Lab Lt.2, Ruang Guru, dan Server Lokal.' },
  { id: 'cs-lab-2', label: 'Menyusun blok IPv4 VLSM tanpa tumpang tindih dengan efisiensi ≥ 50%.' },
  { id: 'cs-lab-3', label: 'Menentukan kabel UTP untuk akses klien dan fiber optic MMF/SMF untuk backbone antar lantai.' },
  { id: 'cs-lab-4', label: 'Mengonfigurasi VLAN 10, 11, 20, 30, 99 dan Trunk 802.1Q antara Core Switch dan Switch Lt.2.' },
  { id: 'cs-lab-5', label: 'Memisahkan Web Portal publik ke zona DMZ serta menguji aturan blokir DMZ ke LAN.' },
  { id: 'cs-lab-6', label: 'Menguji konektivitas akhir menggunakan ping, tracert, arp -a, serta simulasi kabel putus.' },
];
