import { QUIZ_BANK } from './cpFaseF';
import type { MaterialSection, QuizQuestion } from '../types/tkj';

export const ELEMENT_MATERIALS: MaterialSection[] = [
  // ================= ELEMEN 1 =================
  {
    id: 'm1-1',
    elementId: 1,
    chapter: '1.1',
    title: 'Topologi & Arsitektur Jaringan (Hierarki Core–Distribution–Access)',
    summary:
      'Pemilihan topologi dan arsitektur menentukan skalabilitas, kemudahan troubleshooting, dan ketahanan jaringan terhadap gangguan (single point of failure). Pada lingkungan kampus/sekolah 2 lantai, model hierarki tiga lapis menjadi standar industri.',
    keyPoints: [
      'Topologi Star paling umum untuk ruang lab karena kerusakan satu kabel klien tidak menjatuhkan PC lain.',
      'Topologi Extended Star / Hierarchical menggabungkan switch akses di tiap lantai ke satu Core Switch di ruang server.',
      'Mesh parsial diterapkan pada tautan penting antar router atau dual-ISP untuk redundansi dan failover.',
      'Core Layer fokus pada kecepatan forwarding tinggi tanpa filter berat; Distribution Layer menangani routing antar-VLAN & kebijakan keamanan; Access Layer menyediakan port PoE/UTP dan keamanan port klien.',
    ],
    table: {
      headers: ['Topologi', 'Kelebihan Utama', 'Kelemahan', 'Penerapan di Sekolah'],
      rows: [
        ['Star', 'Mudah dilacak & ditambah node baru', 'Tergantung switch pusat', 'PC dalam satu ruang lab'],
        ['Extended Star / Tree', 'Terstruktur per lantai/gedung', 'Backbone utama rawan putus bila tanpa cadangan', 'Lab Lt.1, Lt.2 & Ruang Guru'],
        ['Mesh Parsial', 'Toleransi kesalahan tinggi', 'Biaya kabel & port lebih mahal', 'Redundansi dual ISP / core'],
        ['Point-to-Point', 'Bandwidth penuh & sederhana', 'Hanya 2 titik perangkat', 'Link router ke ISP atau gedung'],
      ],
    },
    labTip:
      'Saat merancang jaringan 2 lantai, selalu dokumentasikan kode port patch panel dan diagram fisik terpisah dari diagram logis IP/VLAN.',
  },
  {
    id: 'm1-2',
    elementId: 1,
    chapter: '1.2',
    title: 'Analisis Kebutuhan Teknis Pengguna & Inventaris Perangkat',
    summary:
      'Sebelum membeli perangkat atau menghitung subnet, teknisi harus menggali kebutuhan pengguna nyata, pola trafik, pertumbuhan 3–5 tahun ke depan, serta standar daya listrik dan K3 ruang server.',
    keyPoints: [
      'Catat jumlah pengguna simultan (concurrent users) dan perangkat IoT/CCTV/AP, bukan hanya jumlah PC di meja.',
      'Hitung estimasi kebutuhan bandwidth berdasarkan jenis aplikasi (CBT lokal, browsing, video konferensi, cloud backup).',
      'Kelompokkan daftar perangkat aktif (Router, Managed Switch L2+/L3, Access Point, Server, UPS) dan pasif (Rak server, Patch panel, Kabel Cat6/FO, OTB).',
      'Sertakan cadangan port switch minimal 20% dan cadangan kapasitas IP minimal 25–30% untuk ekspansi kelas baru.',
    ],
    table: {
      headers: ['Komponen', 'Spesifikasi Minimum Lab Sekolah 2 Lantai', 'Fungsi'],
      rows: [
        ['Router Core', 'Port SFP 1G/10G, throughput NAT >= 500 Mbps', 'NAT, Firewall, Inter-VLAN, Load Balance'],
        ['Core Switch', 'Managed L2+ dengan 4 port SFP+', 'Agregasi Trunk 802.1Q antar lantai'],
        ['Switch Akses', '48 port Gigabit per lab + 2 uplink SFP', 'Koneksi workstation siswa & AP'],
        ['UPS Rackmount', '2000–3000 VA (Pure Sine Wave)', 'Menjaga server & switch saat listrik padam'],
      ],
    },
    labTip:
      'Gunakan tab "Analisis Kebutuhan PjBL" pada Elemen 1 untuk menyusun dokumen spesifikasi pelanggan sebelum membuat tabel VLSM.',
  },
  {
    id: 'm1-3',
    elementId: 1,
    chapter: '1.3',
    title: 'Pengalamatan IPv4, Notasi Biner & Alamat Privat (RFC 1918)',
    summary:
      'Alamat IPv4 terdiri atas 32 bit yang dibagi menjadi 4 oktet (masing-masing 8 bit, bernilai 0–255). Setiap bit bernilai pangkat dua mulai dari 128, 64, 32, 16, 8, 4, 2, hingga 1.',
    keyPoints: [
      'Alamat Network memiliki seluruh bit host bernilai 0; digunakan sebagai identitas subnet.',
      'Alamat Broadcast memiliki seluruh bit host bernilai 1; digunakan untuk mengirim frame ke seluruh host dalam subnet.',
      'RFC 1918 menetapkan 3 rentang alamat privat yang bebas dipakai di jaringan internal (tidak dirutekan di internet publik tanpa NAT).',
      'Rentang APIPA 169.254.0.0/16 muncul otomatis ketika perangkat gagal mendapatkan alamat IP dari DHCP server.',
    ],
    table: {
      headers: ['Rentang RFC 1918 / Khusus', 'Prefiks Standar', 'Total Alamat', 'Penggunaan Umum'],
      rows: [
        ['10.0.0.0 – 10.255.255.255', '/8', '16.777.216', 'Jaringan kampus, korporasi & VLAN besar'],
        ['172.16.0.0 – 172.31.255.255', '/12', '1.048.576', 'Zona DMZ, container, cabang perusahaan'],
        ['192.168.0.0 – 192.168.255.255', '/16', '65.536', 'SOHO, ruang kelas kecil & hotspot lokal'],
        ['127.0.0.0 – 127.255.255.255', '/8', '16.777.216', 'Loopback pengujian TCP/IP lokal (127.0.0.1)'],
      ],
    },
    formula: 'Network = IP AND SubnetMask   |   Broadcast = Network OR (~SubnetMask)',
    labTip:
      'Hafalkan bobot bit oktet: 128 · 64 · 32 · 16 · 8 · 4 · 2 · 1. Dengan pola ini Anda dapat mengonversi subnet mask tanpa kalkulator.',
  },
  {
    id: 'm1-4',
    elementId: 1,
    chapter: '1.4',
    title: 'Subnetting CIDR (/24 hingga /30) & Perhitungan Cepat',
    summary:
      'Classless Inter-Domain Routing (CIDR) menggantikan pembagian kelas kaku A/B/C dengan notasi prefiks (misalnya /26) yang menyatakan berapa bit pertama berfungsi sebagai pengenal jaringan.',
    keyPoints: [
      'Jumlah bit host: h = 32 − prefiks.',
      'Total blok alamat: 2^h. Jumlah host yang dapat dipasang pada perangkat: (2^h) − 2.',
      'Magic Number (kelipatan blok pada oktet yang berubah) = 256 − nilai oktet subnet mask.',
      'Prefiks /30 sangat ideal untuk tautan point-to-point antar dua router karena menyediakan tepat 2 host usable.',
    ],
    table: {
      headers: ['CIDR', 'Subnet Mask', 'Bit Host (h)', 'Total IP', 'Host Usable', 'Wildcard Mask'],
      rows: [
        ['/24', '255.255.255.0', '8', '256', '254', '0.0.0.255'],
        ['/25', '255.255.255.128', '7', '128', '126', '0.0.0.127'],
        ['/26', '255.255.255.192', '6', '64', '62', '0.0.0.63'],
        ['/27', '255.255.255.224', '5', '32', '30', '0.0.0.31'],
        ['/28', '255.255.255.240', '4', '16', '14', '0.0.0.15'],
        ['/29', '255.255.255.248', '3', '8', '6', '0.0.0.7'],
        ['/30', '255.255.255.252', '2', '4', '2', '0.0.0.3'],
      ],
    },
    formula: 'Host Usable = 2^(32 - n) - 2   |   Blok Subnet Oktet-4 = 256 - MaskOktet4',
    labTip:
      'Uji pemahaman Anda dengan generator "Latihan Subnetting Acak" di tab Kalkulator CIDR Bitwise hingga akurasi 100%.',
  },
  {
    id: 'm1-5',
    elementId: 1,
    chapter: '1.5',
    title: 'Perancangan VLSM (Variable Length Subnet Mask)',
    summary:
      'VLSM membagi satu blok alamat induk menjadi beberapa subnet berukuran berbeda sesuai kebutuhan nyata setiap ruangan/VLAN sehingga pemborosan alamat IP dapat ditekan serendah mungkin.',
    keyPoints: [
      'Langkah 1: Kumpulkan seluruh kebutuhan host per segmen (termasuk gateway router dan pertumbuhan).',
      'Langkah 2: WAJIB urutkan kebutuhan dari host TERBESAR ke TERKECIL.',
      'Langkah 3: Tentukan prefiks terkecil yang memenuhi syarat 2^h − 2 >= kebutuhan host.',
      'Langkah 4: Pastikan setiap blok baru dimulai tepat pada batas kelipatan ukuran bloknya agar tidak terjadi overlap.',
    ],
    codeExample: {
      label: 'Contoh Alokasi Blok 10.10.10.0/24 (Lab Sekolah 2 Lantai)',
      code: `VLAN 10 Lab Lt.1  (45 host) -> /26  10.10.10.0   - 10.10.10.63   (Usable 10.10.10.1–.62)
VLAN 11 Lab Lt.2  (42 host) -> /26  10.10.10.64  - 10.10.10.127  (Usable 10.10.10.65–.126)
VLAN 20 Guru/TU   (20 host) -> /27  10.10.10.128 - 10.10.10.159  (Usable 10.10.10.129–.158)
VLAN 30 Server    (10 host) -> /28  10.10.10.160 - 10.10.10.175  (Usable 10.10.10.161–.174)
VLAN 99 Mgmt      ( 8 host) -> /28  10.10.10.176 - 10.10.10.191  (Usable 10.10.10.177–.190)
Sisa Blok Cadangan          -> /26  10.10.10.192 - 10.10.10.255  (64 alamat belum terpakai)`,
    },
    labTip:
      'Kesalahan paling umum dalam ujian adalah tidak mengurutkan segmen dari terbesar ke terkecil, menyebabkan subnet saling tumpang tindih.',
  },

  // ================= ELEMEN 2 =================
  {
    id: 'm2-1',
    elementId: 2,
    chapter: '2.1',
    title: 'Kabel Twisted Pair (Cat5e/Cat6/Cat6A) & Standar Terminasi RJ-45',
    summary:
      'Kabel Unshielded Twisted Pair (UTP) menggunakan 4 pasang kabel tembaga terpilin untuk meredam interferensi elektromagnetik (crosstalk). Standar TIA/EIA-568 mengatur urutan 8 pin konektor RJ-45.',
    keyPoints: [
      'Jarak maksimum segmen tembaga standar IEEE 802.3 adalah 100 meter (90 m kabel permanen + 10 m patch cord).',
      'Kabel Straight-Through (T568B–T568B atau T568A–T568A) menghubungkan perangkat berbeda lapis (PC–Switch, Switch–Router).',
      'Kabel Cross-Over (T568B–T568A) menukar pasangan Tx (pin 1–2) dengan Rx (pin 3–6) untuk perangkat sejenis lawas (Switch–Switch tanpa Auto-MDIX).',
      'Jangan membuka pilinan kabel lebih dari 1,3 cm saat melakukan crimping agar terhindar dari near-end crosstalk (NEXT).',
    ],
    table: {
      headers: ['Kategori', 'Frekuensi', 'Kecepatan Maksimum', 'Rekomendasi Penggunaan'],
      rows: [
        ['Cat5e', '100 MHz', '1 Gbps (100 m)', 'Koneksi klien standar kantor/sekolah'],
        ['Cat6', '250 MHz', '1 Gbps (100 m) / 10 Gbps (55 m)', 'Standar instalasi baru lab komputer & AP'],
        ['Cat6A', '500 MHz', '10 Gbps (100 m)', 'Backbone tembaga pendek & AP Wi-Fi 6/7'],
      ],
    },
    labTip:
      'Urutan cepat T568B: P.Oranye, Oranye, P.Hijau, Biru, P.Biru, Hijau, P.Cokelat, Cokelat. Selalu uji hasil crimping dengan cable tester pin 1–8.',
  },
  {
    id: 'm2-2',
    elementId: 2,
    chapter: '2.2',
    title: 'Jenis Kabel Fiber Optic (SMF vs MMF) & Konektor',
    summary:
      'Fiber optic mentransmisikan data dalam bentuk pulsa cahaya melalui inti kaca/silika sangat murni sehingga kebal terhadap interferensi elektromagnetik dan petir serta mampu menjangkau jarak sangat jauh.',
    keyPoints: [
      'Struktur serat: Core (inti tempat cahaya merambat), Cladding (pemantul cahaya/total internal reflection), Coating (pelindung akrilat 250 µm), Buffer & Jacket.',
      'Single-Mode Fiber (SMF OS2, jaket kuning, inti 9 µm) hanya meloloskan satu mode cahaya untuk jarak 10–40+ km.',
      'Multi-Mode Fiber (MMF OM3/OM4, jaket aqua, inti 50 µm) ideal untuk backbone antar lantai gedung (300–550 m) dengan biaya transceiver SFP lebih rendah.',
      'Konektor UPC berwarna biru (permukaan rata, pantulan rendah) dan APC berwarna hijau (ujung miring 8°, wajib di FTTH/CATV). Jangan dicampur langsung.',
    ],
    table: {
      headers: ['Aspek', 'Single-Mode (SMF OS2)', 'Multi-Mode (MMF OM3/OM4)'],
      rows: [
        ['Diameter Inti', '9 µm', '50 µm (atau 62,5 µm OM1)'],
        ['Warna Jaket Umum', 'Kuning', 'Aqua / Oranye'],
        ['Sumber Cahaya', 'Laser (1310 / 1550 nm)', 'VCSEL / LED (850 nm)'],
        ['Jarak Efektif', '10 km – 40+ km', '300 m – 550 m (10 Gbps)'],
      ],
    },
    labTip:
      'Untuk backbone antara Core Switch Lantai 1 dan Switch Distribusi Lantai 2, gunakan kabel duplex LC-to-LC MMF OM3 atau SMF OS2 sesuai modul SFP.',
  },
  {
    id: 'm2-3',
    elementId: 2,
    chapter: '2.3',
    title: 'Alat Kerja, Pengukuran & Redaman (Link Loss Budget) FO',
    summary:
      'Instalasi dan pemeliharaan fiber optic membutuhkan peralatan presisi sesuai SKKNI No. 101 Tahun 2018 agar nilai redaman sambungan (loss) tetap di bawah ambang daya sensitivitas transceiver.',
    keyPoints: [
      'Stripper 3 lubang mengupas jaket luar, buffer 900 µm, dan coating 250 µm tanpa melukai cladding 125 µm.',
      'Fiber Cleaver menghasilkan potongan sudut tegak lurus < 0,5° sebelum proses fusi.',
      'Fusion Splicer melebur kedua inti kaca dengan busur listrik; hasil splice baik memiliki estimasi loss <= 0,05 dB.',
      'OTDR memetakan jarak pasti patahan, macrobending, konektor kotor, serta total loss (dB/km); OPM mengukur daya terima optik aktual (dBm).',
    ],
    formula: 'Estimasi Total Loss ≈ (Jarak_km × Loss_kabel) + (Jumlah_Splice × 0,1 dB) + (Jumlah_Konektor × 0,5 dB)',
    labTip:
      'Standar redaman maksimum rata-rata kabel SMF pada 1310 nm adalah ~0,35 dB/km dan pada 1550 nm sekitar ~0,22 dB/km.',
  },
  {
    id: 'm2-4',
    elementId: 2,
    chapter: '2.4',
    title: 'Keselamatan Kerja (K3) Instalasi Fiber Optic & Ketinggian',
    summary:
      'Serpihan serat optik sangat halus, transparan, dan tajam sehingga dapat menembus kulit atau mata. Selain itu, penarikan kabel udara/plafon harus mematuhi SKKNI No. 393 Tahun 2019 (K3 Ketinggian).',
    keyPoints: [
      'Selalu kenakan kacamata pelindung (safety glasses) selama mengupas, memotong, dan menyambung fiber.',
      'Kumpulkan seluruh serpihan kaca ke wadah limbah tajam tertutup bertanda khusus—jangan ditiup atau dijatuhkan ke meja/lantai.',
      'Dilarang melihat langsung ke dalam ujung konektor fiber atau port SFP aktif karena laser inframerah 1310/1550 nm tidak terlihat namun merusak retina.',
      'Saat bekerja di tangga/tiang/plafon > 1,8 m gunakan full-body harness, helm dagu, sepatu antiselip, dan pastikan area bawah steril.',
    ],
    labTip:
      'Selalu pastikan daya transceiver dimatikan dan bersihkan konektor dengan One-Click Cleaner sebelum menancapkannya ke modul SFP.',
  },
  {
    id: 'm2-5',
    elementId: 2,
    chapter: '2.5',
    title: 'Teknologi Jaringan Nirkabel (Wi-Fi), Kanal & Keamanan Radio',
    summary:
      'Perencanaan Wi-Fi yang baik memperhitungkan standar IEEE 802.11, lebar pita frekuensi, tumpang tindih kanal, redaman material dinding beton/kaca, dan enkripsi nirkabel modern.',
    keyPoints: [
      'Frekuensi 2.4 GHz memiliki jangkauan lebih luas dan penetrasi dinding lebih baik namun padat interferensi; wajib gunakan kanal non-overlapping 1, 6, dan 11.',
      'Frekuensi 5 GHz menyediakan lebih banyak kanal bersih dan kecepatan tinggi, tetapi lebih mudah teredam dinding beton tebal.',
      'Wi-Fi 6 (802.11ax) memperkenalkan OFDMA dan Target Wake Time sehingga jauh lebih efisien saat 40+ siswa mengakses CBT bersamaan.',
      'Gunakan WPA3-Personal atau WPA2/WPA3-Enterprise (802.1X + RADIUS) di ruang guru; hindari WEP dan TKIP yang sudah rentan.',
    ],
    table: {
      headers: ['Kualitas Sinyal (RSSI)', 'Kategori', 'Dampak Pengalaman Pengguna'],
      rows: [
        ['-30 dBm s.d. -55 dBm', 'Sangat Baik', 'Throughput puncak, cocok untuk ruang lab padat'],
        ['-56 dBm s.d. -67 dBm', 'Stabil', 'Ideal untuk ujian CBT, VoIP, dan streaming HD'],
        ['-68 dBm s.d. -75 dBm', 'Cukup', 'Penurunan laju data, jitter mulai meningkat'],
        ['Di bawah -75 dBm', 'Lemah', 'Sering putus / retransmisi; perlu tambah AP'],
      ],
    },
    labTip:
      'Hindari menyetel seluruh AP pada daya pancar maksimum (Tx High) di ruang bersebelahan agar tidak menimbulkan co-channel interference.',
  },

  // ================= ELEMEN 3 =================
  {
    id: 'm3-1',
    elementId: 3,
    chapter: '3.1',
    title: 'Triad CIA, Jenis Ancaman & Pola Serangan Jaringan',
    summary:
      'Keamanan informasi berlandaskan tiga prinsip utama (CIA Triad): Confidentiality (kerahasiaan), Integrity (keutuhan), dan Availability (ketersediaan). Mengenali pola serangan membantu administrator membangun pertahanan berlapis.',
    keyPoints: [
      'Reconnaissance / Port Scan (Nmap): memetakan IP aktif, port terbuka, dan versi layanan sebelum eksploitasi.',
      'Brute Force / Credential Stuffing: mencoba ribuan kombinasi username/password otomatis pada SSH, RDP, atau form login web.',
      'DoS / DDoS (SYN Flood, Amplification): membanjiri sumber daya CPU/bandwidth agar layanan sah tidak dapat diakses.',
      'Man-in-the-Middle (ARP Spoofing / Evil Twin AP) & SQL Injection: menyadap trafik atau memanipulasi query basis data aplikasi.',
    ],
    table: {
      headers: ['Ancaman / Serangan', 'Prinsip CIA Terdampak', 'Mitigasi Utama'],
      rows: [
        ['Eavesdropping / Sniffing', 'Confidentiality', 'Enkripsi TLS/HTTPS, SSH, VPN'],
        ['SQL Injection / XSS', 'Integrity & Confidentiality', 'Prepared statement, validasi input, WAF'],
        ['DDoS / SYN Flood', 'Availability', 'Rate-limit, SYN cookies, CDN/mitigasi ISP'],
        ['Ransomware', 'Availability & Integrity', 'Backup 3-2-1 offline, patch OS, least privilege'],
      ],
    },
    labTip:
      'Dalam praktik etis sesuai SKKNI Keamanan Informasi, pengujian keamanan hanya boleh dilakukan pada jaringan lab atau sistem yang memiliki izin tertulis.',
  },
  {
    id: 'm3-2',
    elementId: 3,
    chapter: '3.2',
    title: 'Host Hardening Server Linux & Sistem Operasi Jaringan',
    summary:
      'Host hardening adalah proses memperkecil permukaan serangan (attack surface) pada server dengan menghapus perangkat lunak tidak perlu, memperketat hak akses, mengunci layanan remote, dan mengaktifkan pencatatan log.',
    keyPoints: [
      'Ganti autentikasi password SSH menjadi kunci publik/privat (Ed25519/RSA) dan matikan PermitRootLogin.',
      'Nonaktifkan layanan plaintext lama (Telnet, FTP biasa, rsh) dan periksa port listening secara rutin dengan ss -tulnp.',
      'Terapkan prinsip Least Privilege: berikan akun admin pribadi dengan sudo terbatas dan pisahkan akun aplikasi database.',
      'Pasang Fail2ban, aktifkan firewall lokal (UFW/nftables) default-deny, jadwalkan patch keamanan, dan terapkan backup 3-2-1.',
    ],
    codeExample: {
      label: 'Audit Port Terbuka & Aktivasi UFW Dasar',
      code: `sudo ss -tulnp
sudo apt update && sudo apt upgrade -y
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH Admin'
sudo ufw allow 443/tcp comment 'HTTPS Web'
sudo ufw enable && sudo ufw status numbered`,
    },
    labTip:
      'Selalu buka sesi SSH kedua untuk menguji konfigurasi sshd_config sebelum menutup sesi pertama agar tidak terkunci di luar server.',
  },
  {
    id: 'm3-3',
    elementId: 3,
    chapter: '3.3',
    title: 'Arsitektur Zona DMZ, Firewall Stateful & Segmentasi',
    summary:
      'Demilitarized Zone (DMZ) adalah segmen jaringan penyangga yang menampung layanan publik (Web, Mail Gateway, DNS Eksternal) agar terpisah tegas dari jaringan internal LAN tempat PC admin dan basis data berada.',
    keyPoints: [
      'Firewall stateful melacak status koneksi (NEW, ESTABLISHED, RELATED) sehingga trafik balasan sah diizinkan tanpa membuka port masuk permanen.',
      'Aturan baku DMZ: WAN -> DMZ hanya port layanan publik (TCP 80/443); DMZ -> LAN diblokir secara default.',
      'LAN -> DMZ diizinkan terbatas untuk administrasi (melalui bastion/VPN) atau akses web portal.',
      'Jika web server di DMZ diretas, isolasi zona mencegah penyerang bergerak bebas (lateral movement) ke server nilai di VLAN 30.',
    ],
    labTip:
      'Gunakan tab "Visualizer DMZ & Firewall" pada Elemen 3 untuk mematikan aturan isolasi dan melihat langsung risiko akses port 3306 dari DMZ ke LAN.',
  },
  {
    id: 'm3-4',
    elementId: 3,
    chapter: '3.4',
    title: 'IDS/IPS, Autentikasi Terpusat (AAA/RADIUS) & Kriptografi',
    summary:
      'Pertahanan berlapis (Defense in Depth) memadukan sistem pemantau serangan (IDS/IPS), kendali identitas terpusat (AAA), dan pengamanan data melalui kriptografi simetris, asimetris, serta hashing.',
    keyPoints: [
      'IDS (Snort/Suricata pasif) membaca salinan trafik (SPAN/Mirror) dan mengirim peringatan; IPS bekerja inline untuk langsung memblokir paket berbahaya.',
      'Konsep AAA: Authentication (siapa Anda?), Authorization (apa hak akses Anda?), Accounting (log aktivitas Anda).',
      'Hashing (SHA-256) bersifat satu arah untuk memeriksa integritas file dan menyimpan password (ditambah salt & Argon2/bcrypt).',
      'Enkripsi Simetris (AES-256) cepat untuk data besar; Asimetris (RSA/ECC) dipakai untuk pertukaran kunci TLS dan tanda tangan digital sertifikat SSL.',
    ],
    table: {
      headers: ['Metode', 'Sifat', 'Jumlah Kunci', 'Contoh Penggunaan'],
      rows: [
        ['Hashing (SHA-256)', 'Satu arah (irreversible)', 'Tidak ada', 'Checksum ISO, tanda tangan integritas'],
        ['Enkripsi Simetris (AES)', 'Dua arah (reversible)', '1 kunci rahasia bersama', 'Isi paket VPN, disk encryption'],
        ['Enkripsi Asimetris (RSA/ECDSA)', 'Dua arah', 'Pasangan Public & Private', 'Sertifikat HTTPS/TLS, SSH Key'],
      ],
    },
    labTip:
      'Uji efek longsoran (avalanche effect) di tab "Lab Kriptografi": mengubah satu spasi saja pada teks mengubah seluruh hasil digest SHA-256.',
  },

  // ================= ELEMEN 4 =================
  {
    id: 'm4-1',
    elementId: 4,
    chapter: '4.1',
    title: 'Segmentasi VLAN (Virtual LAN) & Trunking IEEE 802.1Q',
    summary:
      'VLAN membagi satu switch fisik menjadi beberapa domain broadcast terpisah secara logis. Hal ini menekan trafik broadcast berlebih sekaligus memisahkan akses siswa, guru, dan server lokal.',
    keyPoints: [
      'Access Port melayani satu perangkat akhir (PC/AP/Printer) dan mengirim frame tanpa tag VLAN (untagged).',
      'Trunk Port membawa lalu lintas banyak VLAN sekaligus dalam satu kabel backbone menggunakan tag header 4-byte IEEE 802.1Q.',
      'Native VLAN adalah VLAN tanpa tag pada tautan Trunk; sebaiknya dipindah dari VLAN 1 default ke VLAN khusus yang tidak dipakai klien.',
      'Komunikasi antar-VLAN berbeda (Inter-VLAN Routing) memerlukan perangkat Layer 3 (Router-on-a-Stick atau Switch L3 SVI).',
    ],
    codeExample: {
      label: 'Konsep Inter-VLAN Router-on-a-Stick (Cisco IOS)',
      code: `interface GigabitEthernet0/0.10
 encapsulation dot1Q 10
 ip address 10.10.10.1 255.255.255.192
!
interface GigabitEthernet0/0.11
 encapsulation dot1Q 11
 ip address 10.10.10.65 255.255.255.192`,
    },
    labTip:
      'Pastikan VLAN ID dibuat di seluruh switch yang dilalui trunk dan tidak lupa dimasukkan ke perintah switchport trunk allowed vlan.',
  },
  {
    id: 'm4-2',
    elementId: 4,
    chapter: '4.2',
    title: 'Routing Statis, Dinamis (OSPF/BGP) & Administrative Distance',
    summary:
      'Router meneruskan paket lintas jaringan berdasarkan entri rute paling spesifik (longest prefix match) dan nilai kepercayaan sumber rute (Administrative Distance / Distance).',
    keyPoints: [
      'Routing Statis dikonfigurasi manual: hemat CPU/memori, sangat aman untuk jaringan sederhana dan default route 0.0.0.0/0 ke ISP.',
      'OSPF (Open Shortest Path First) adalah protokol dinamis link-state (algoritma Dijkstra) untuk jaringan kampus/enterprise menengah–besar.',
      'BGP digunakan untuk pertukaran rute antar Autonomous System (ISP/data center).',
      'Semakin kecil nilai Administrative Distance (AD), semakin diprioritaskan rute tersebut (Connected=0, Static=1, OSPF=110, RIP=120).',
    ],
    table: {
      headers: ['Sumber Rute', 'AD Cisco', 'Distance MikroTik', 'Keterangan'],
      rows: [
        ['Directly Connected', '0', '0', 'Jaringan terpasang langsung di antarmuka aktif'],
        ['Static Route', '1', '1', 'Ditulis manual oleh administrator'],
        ['OSPF', '110', '110', 'Link-state cepat berkonvergensi'],
        ['RIP', '120', '120', 'Distance-vector, batas hop maks. 15'],
      ],
    },
    labTip:
      'Saat menguji kegagalan rute di Simulator Topologi CLI, gunakan perintah "show ip route" untuk melihat status gateway 0.0.0.0/0.',
  },
  {
    id: 'm4-3',
    elementId: 4,
    chapter: '4.3',
    title: 'NAT (SNAT/Masquerade & DNAT) serta Internet Gateway',
    summary:
      'Network Address Translation (NAT) mengatasi keterbatasan IPv4 publik dengan menerjemahkan alamat IP privat LAN ke satu atau beberapa alamat IP publik pada router gateway.',
    keyPoints: [
      'SNAT / Masquerade mengubah IP sumber privat (mis. 10.10.10.15) menjadi IP publik WAN (out-interface) agar klien LAN bisa mengakses internet.',
      'PAT (Port Address Translation) mencatat nomor port unik di tabel koneksi sehingga ratusan PC dapat berbagi satu IP publik bersamaan.',
      'DNAT (Port Forwarding) meneruskan permintaan dari IP publik WAN ke server lokal di zona DMZ (misalnya TCP 443 -> 172.16.50.10:443).',
      'Gunakan action=masquerade untuk IP publik dinamis (PPPoE/DHCP WAN) dan action=src-nat untuk IP publik statis.',
    ],
    labTip:
      'Jika klien bisa ping ke IP gateway router namun tidak bisa ping ke 8.8.8.8, periksa default route 0.0.0.0/0 dan aturan srcnat masquerade.',
  },
  {
    id: 'm4-4',
    elementId: 4,
    chapter: '4.4',
    title: 'Proxy Server, Manajemen Bandwidth (CIR/MIR) & Load Balancing',
    summary:
      'Agar koneksi internet bersama tetap adil, cepat, dan tahan gangguan saat jam ujian atau praktik massal, router dipadukan dengan pengendali antrean bandwidth, proxy, dan multi-ISP load balancing.',
    keyPoints: [
      'Forward Proxy (Squid) menyaring URL/konten serta menyimpan cache halaman untuk menghemat trafik klien; Reverse Proxy (Nginx) berada di depan server web untuk SSL termination dan proteksi.',
      'Manajemen Bandwidth HTB memisahkan limit-at (CIR = jaminan kecepatan minimum saat sibuk) dan max-limit (MIR = plafon maksimum saat trafik longgar).',
      'PCQ (Per Connection Queue) membagi sisa bandwidth secara merata per alamat IP aktif tanpa membuat rule manual satu per satu.',
      'Load Balancing (PCC/ECMP) membagi beban koneksi ke 2+ ISP sekaligus, dipadukan Check-Gateway/Netwatch untuk failover otomatis.',
    ],
    labTip:
      'Prioritaskan queue server ujian/CBT dan ruang guru menggunakan parameter priority lebih tinggi (angka lebih kecil di MikroTik, mis. priority=2 dibanding siswa priority=6).',
  },

  // ================= ELEMEN 5 =================
  {
    id: 'm5-1',
    elementId: 5,
    chapter: '5.1',
    title: 'OS Jaringan Linux Server & Administrasi Remote (SSH)',
    summary:
      'Server jaringan umumnya menggunakan distribusi Linux tanpa antarmuka grafis (headless) seperti Debian atau Ubuntu Server karena stabil, hemat sumber daya, dan mudah diotomatisasi.',
    keyPoints: [
      'Perintah esensial harian: ip addr, ip route, ss -tulnp, systemctl status/restart, journalctl -u <layanan>, df -h, dan htop.',
      'Administrasi jarak jauh dilakukan melalui OpenSSH (TCP 22) menggunakan otentikasi kunci Ed25519 agar tahan brute force.',
      'Gunakan tmux atau screen saat menjalankan proses pembaruan panjang di SSH agar tidak terputus bila koneksi internet drop.',
      'Atur sinkronisasi waktu NTP (chrony/systemd-timesyncd) agar timestamp log keamanan, sertifikat TLS, dan Kerberos tetap akurat.',
    ],
    codeExample: {
      label: 'Membuat SSH Key & Menyalin ke Server',
      code: `ssh-keygen -t ed25519 -C "admin-lab@sekolah"
ssh-copy-id -i ~/.ssh/id_ed25519.pub admin-tkj@10.10.30.10
ssh admin-tkj@10.10.30.10`,
    },
    labTip:
      'Selalu simpan file konfigurasi cadangan (mis. cp file.conf file.conf.bak) sebelum melakukan perubahan pada server produksi.',
  },
  {
    id: 'm5-2',
    elementId: 5,
    chapter: '5.2',
    title: 'Layanan DHCP (Siklus DORA) & DNS (Record Zona)',
    summary:
      'DHCP menghilangkan kebutuhan konfigurasi IP manual di ratusan komputer klien, sedangkan DNS menerjemahkan nama domain yang mudah diingat manusia menjadi alamat IP numerik.',
    keyPoints: [
      'Siklus DHCP DORA: Discover (broadcast klien) -> Offer (tawaran server) -> Request (pilihan klien) -> Acknowledge (konfirmasi sewa).',
      'Gunakan DHCP Reservation (static lease berbasis MAC) untuk printer, Access Point, dan perangkat tetap.',
      'Aktifkan fitur DHCP Snooping di switch managed untuk mencegah serangan Rogue DHCP server dari port siswa.',
      'Record DNS utama: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server), TXT (SPF/DKIM/DMARC), dan PTR (reverse DNS).',
    ],
    table: {
      headers: ['Record DNS', 'Fungsi', 'Contoh Nilai'],
      rows: [
        ['A', 'Memetakan hostname ke IPv4', 'lms.sekolah.sch.id -> 10.10.30.10'],
        ['CNAME', 'Alias satu nama ke nama domain lain', 'www -> lms.sekolah.sch.id'],
        ['MX', 'Menentukan server penerima email domain', '10 mail.sekolah.sch.id'],
        ['TXT', 'Verifikasi domain & kebijakan email (SPF)', 'v=spf1 mx -all'],
      ],
    },
    labTip:
      'Jika klien bisa ping IP 10.10.30.10 tetapi gagal membuka lms.sekolah.sch.id, segera uji dengan perintah "nslookup lms.sekolah.sch.id 10.10.30.10".',
  },
  {
    id: 'm5-3',
    elementId: 5,
    chapter: '5.3',
    title: 'File Server, Web Server, Mail Server & Basis Data',
    summary:
      'Layanan aplikasi inti sekolah mencakup berbagi file modul (Samba/SFTP), portal web/LMS (Nginx/Apache), email domain (Postfix/Dovecot), dan basis data relasional (MariaDB/PostgreSQL).',
    keyPoints: [
      'File Server: Samba (SMB/CIFS port 445) untuk integrasi klien Windows di LAN, dan SFTP (TCP 22) untuk unggah terenkripsi lintas platform.',
      'Web Server: Nginx/Apache mendukung VirtualHost/Server Block agar satu IP server dapat melayani banyak subdomain dengan sertifikat TLS/HTTPS.',
      'Mail Server memerlukan DNS MX, Reverse DNS (PTR), serta autentikasi SPF, DKIM, dan DMARC agar email tidak masuk folder spam.',
      'Basis Data: batasi bind-address ke IP internal/localhost, gunakan user aplikasi khusus tanpa hak DROP global, dan jadwalkan backup mysqldump harian.',
    ],
    codeExample: {
      label: 'Backup & Restore Cepat Basis Data MariaDB',
      code: `mysqldump -u backup_user -p lms_db > /backup/lms_db_$(date +%F).sql
# Pengujian pemulihan di database uji:
mysql -u root -p lms_db_uji < /backup/lms_db_2026-12-30.sql`,
    },
    labTip:
      'Backup yang belum pernah diuji proses restore-nya belum dapat dianggap sebagai backup yang andal.',
  },
  {
    id: 'm5-4',
    elementId: 5,
    chapter: '5.4',
    title: 'Arsitektur Hosting, VPS, Control Panel, VPN & Monitoring',
    summary:
      'Pemilihan lingkungan hosting menentukan keseimbangan antara biaya, kemudahan pengelolaan, kontrol keamanan, serta kapasitas skala. VPN dan monitoring menjaga ketersediaan layanan dari jarak jauh.',
    keyPoints: [
      'Shared Hosting ekonomis untuk web statis namun tanpa akses root; VPS memberi OS terisolasi & akses root; Dedicated Server menyediakan perangkat keras fisik penuh.',
      'Control Panel (aaPanel, CyberPanel, cPanel) mempermudah pengelolaan domain, SSL, email, dan database melalui antarmuka web.',
      'VPN (WireGuard / OpenVPN) membentuk terowongan terenkripsi agar guru atau teknisi dapat mengelola server internal dari rumah tanpa membuka port berbahaya ke publik.',
      'Monitoring proaktif (Zabbix, Prometheus + Grafana, LibreNMS via SNMP) memantau CPU, RAM, disk, trafik antarmuka, dan memberi peringatan sebelum layanan tumbang.',
    ],
    labTip:
      'Pasang ambang peringatan monitoring pada penggunaan disk >= 80% dan CPU/RAM >= 85% selama lebih dari 5 menit berturut-turut.',
  },
];

export const EXTRA_QUIZ_QUESTIONS: QuizQuestion[] = [
  // Elemen 1 (+5 = total 8)
  {
    id: 'q1-4',
    elementId: 1,
    difficulty: 'Dasar',
    question: 'Manakah rentang alamat berikut yang termasuk alamat IPv4 privat menurut RFC 1918?',
    options: ['172.32.0.1', '172.20.10.5', '192.169.1.10', '169.254.12.4'],
    correctIndex: 1,
    explanation: 'Rentang privat Kelas B RFC 1918 adalah 172.16.0.0 sampai 172.31.255.255. 172.20.10.5 berada di dalam rentang tersebut, sedangkan 169.254.x.x adalah APIPA.',
  },
  {
    id: 'q1-5',
    elementId: 1,
    difficulty: 'Menengah',
    question: 'Alamat broadcast dari subnet 192.168.40.130/25 adalah...',
    options: ['192.168.40.127', '192.168.40.191', '192.168.40.255', '192.168.40.192'],
    correctIndex: 2,
    explanation: 'Prefiks /25 membagi satu /24 menjadi 2 blok: 0–127 dan 128–255. Karena 130 berada di blok kedua (128–255), broadcast-nya adalah 192.168.40.255.',
  },
  {
    id: 'q1-6',
    elementId: 1,
    difficulty: 'Menengah',
    question: 'Prefiks CIDR paling hemat untuk tautan point-to-point antara dua router yang hanya membutuhkan 2 host usable adalah...',
    options: ['/28', '/29', '/30', '/27'],
    correctIndex: 2,
    explanation: 'Prefiks /30 memiliki 2 bit host (2^2 − 2 = 2 alamat usable), ideal dan hemat untuk link point-to-point antar router.',
  },
  {
    id: 'q1-7',
    elementId: 1,
    difficulty: 'Analitis',
    question: 'Alamat network yang tepat untuk IP 10.10.10.77/28 adalah...',
    options: ['10.10.10.64', '10.10.10.72', '10.10.10.80', '10.10.10.0'],
    correctIndex: 0,
    explanation: 'Blok /28 berkelipatan 16 (0, 16, 32, 48, 64, 80, ...). Angka 77 berada di antara 64 dan 79, sehingga network address-nya 10.10.10.64.',
  },
  {
    id: 'q1-8',
    elementId: 1,
    difficulty: 'Dasar',
    question: 'Pada arsitektur hierarki tiga lapis, lapisan switch yang langsung menghubungkan PC siswa dan Access Point adalah...',
    options: ['Core Layer', 'Distribution Layer', 'Access Layer', 'DMZ Layer'],
    correctIndex: 2,
    explanation: 'Access Layer adalah lapisan terluar yang menyediakan port UTP/PoE langsung bagi perangkat pengguna akhir seperti PC lab, printer, dan Access Point.',
  },

  // Elemen 2 (+5 = total 8)
  {
    id: 'q2-4',
    elementId: 2,
    difficulty: 'Dasar',
    question: 'Panjang maksimum standar untuk satu segmen kabel UTP Cat6 Ethernet (1 Gbps) adalah...',
    options: ['30 meter', '55 meter', '100 meter', '300 meter'],
    correctIndex: 2,
    explanation: 'Standar IEEE 802.3 menetapkan batas jarak maksimum 100 meter untuk kabel twisted pair 1 Gbps (90 m kabel solid + 10 m patch cord).',
  },
  {
    id: 'q2-5',
    elementId: 2,
    difficulty: 'Menengah',
    question: 'Kabel fiber optik yang paling sesuai untuk backbone antar kota sepanjang 25 km adalah...',
    options: ['Multi-Mode OM1', 'Multi-Mode OM3', 'Single-Mode OS2', 'UTP Cat6A'],
    correctIndex: 2,
    explanation: 'Single-Mode Fiber (SMF OS2) dengan inti 9 µm mampu membawa sinyal laser hingga puluhan kilometer dengan redaman jauh lebih rendah dibanding MMF.',
  },
  {
    id: 'q2-6',
    elementId: 2,
    difficulty: 'Menengah',
    question: 'Mengapa konektor fiber optik APC (hijau) tidak boleh langsung dipasangkan dengan konektor UPC (biru)?',
    options: [
      'Karena ukuran diameternya berbeda jauh',
      'Karena sudut permukaan ujung APC miring 8° sedangkan UPC rata sehingga menimbulkan celah udara dan redaman tinggi',
      'Karena warna hijau hanya untuk kabel listrik',
      'Karena UPC tidak mendukung jaringan digital',
    ],
    correctIndex: 1,
    explanation: 'Perbedaan sudut 8° (APC) dan 0° (UPC) menyebabkan kontak tidak rapat, pantulan balik tinggi, dan potensi merusak ferrule konektor.',
  },
  {
    id: 'q2-7',
    elementId: 2,
    difficulty: 'Dasar',
    question: 'Tindakan K3 yang WAJIB dilakukan terhadap serpihan sisa potongan inti fiber optik adalah...',
    options: [
      'Meniupnya agar jatuh ke lantai',
      'Menyimpannya di saku baju kerja',
      'Membuangnya langsung ke wadah limbah tajam tertutup khusus',
      'Menyingkirkannya menggunakan tangan kosong',
    ],
    correctIndex: 2,
    explanation: 'Serpihan kaca fiber sangat tajam dan tak kasatmata; harus segera dimasukkan ke wadah limbah tertutup khusus demi mencegah cedera.',
  },
  {
    id: 'q2-8',
    elementId: 2,
    difficulty: 'Analitis',
    question: 'Keunggulan utama standar Wi-Fi 6 (802.11ax) pada ruang lab sekolah berisi 45 klien serentak adalah...',
    options: [
      'Hanya bekerja pada pita 2.4 GHz',
      'Dukungan OFDMA dan MU-MIMO yang meningkatkan efisiensi kanal saat banyak klien aktif bersamaan',
      'Menghilangkan kebutuhan listrik pada Access Point',
      'Menembus beton bertulang tanpa redaman sama sekali',
    ],
    correctIndex: 1,
    explanation: 'OFDMA membagi satu kanal ke beberapa sub-carrier (Resource Units) sehingga banyak perangkat dapat dilayani lebih efisien dengan latensi rendah.',
  },

  // Elemen 3 (+5 = total 8)
  {
    id: 'q3-4',
    elementId: 3,
    difficulty: 'Dasar',
    question: 'Dalam prinsip keamanan CIA Triad, serangan ransomware yang mengenkripsi seluruh file server sehingga tidak bisa diakses terutama menyerang aspek...',
    options: ['Availability', 'Scalability', 'Modularity', 'Portability'],
    correctIndex: 0,
    explanation: 'Ransomware membuat data dan layanan tidak tersedia bagi pengguna sah (Availability) sekaligus merusak keutuhan file asli.',
  },
  {
    id: 'q3-5',
    elementId: 3,
    difficulty: 'Menengah',
    question: 'Protokol terenkripsi yang wajib menggantikan Telnet dan FTP plaintext untuk administrasi serta transfer file server adalah...',
    options: ['HTTP dan SNMPv1', 'SSH dan SFTP', 'TFTP dan ICMP', 'SMTP dan POP3 biasa'],
    correctIndex: 1,
    explanation: 'SSH (TCP 22) dan SFTP mengenkripsi seluruh sesi login maupun isi file yang dikirim sehingga kebal terhadap sniffing plaintext.',
  },
  {
    id: 'q3-6',
    elementId: 3,
    difficulty: 'Menengah',
    question: 'Perbedaan utama antara IDS dan IPS adalah...',
    options: [
      'IDS tidak memerlukan signature serangan',
      'IDS hanya mendeteksi & mencatat peringatan, sedangkan IPS dapat langsung memblokir trafik berbahaya secara inline',
      'IPS hanya bekerja pada kabel fiber optik',
      'IDS menggantikan kebutuhan backup server',
    ],
    correctIndex: 1,
    explanation: 'Intrusion Detection System bersifat pasif (alerting), sementara Intrusion Prevention System ditempatkan segaris (inline) untuk memutus paket jahat.',
  },
  {
    id: 'q3-7',
    elementId: 3,
    difficulty: 'Analitis',
    question: 'Pada skema autentikasi RADIUS (AAA), tahap yang mencatat berapa lama pengguna terhubung dan jumlah data yang ditransfer adalah...',
    options: ['Authentication', 'Authorization', 'Accounting', 'Encryption'],
    correctIndex: 2,
    explanation: 'Accounting (UDP 1813 pada RADIUS) bertugas merekam log sesi, waktu mulai/selesai, dan pemakaian kuota pengguna untuk audit.',
  },
  {
    id: 'q3-8',
    elementId: 3,
    difficulty: 'Dasar',
    question: 'Strategi cadangan data 3-2-1 yang disarankan dalam host hardening berarti...',
    options: [
      '3 password, 2 router, 1 switch',
      '3 salinan data, di 2 media berbeda, dengan 1 salinan terisolasi offsite/offline',
      '3 hari kerja, 2 jam istirahat, 1 backup bulanan',
      '3 harddisk RAID 0 tanpa cadangan luar',
    ],
    correctIndex: 1,
    explanation: 'Aturan 3-2-1 melindungi organisasi dari kerusakan perangkat keras maupun serangan ransomware yang mengenkripsi file di jaringan lokal.',
  },

  // Elemen 4 (+5 = total 8)
  {
    id: 'q4-4',
    elementId: 4,
    difficulty: 'Dasar',
    question: 'Jenis port switch yang tepat untuk menghubungkan langsung satu buah PC workstation siswa ke dalam VLAN 10 adalah...',
    options: ['Trunk Port', 'Access Port', 'Console Port', 'WAN Port'],
    correctIndex: 1,
    explanation: 'Access Port hanya menjadi anggota satu VLAN dan mengirimkan frame tanpa tag 802.1Q menuju perangkat akhir seperti PC atau printer.',
  },
  {
    id: 'q4-5',
    elementId: 4,
    difficulty: 'Menengah',
    question: 'Aturan NAT yang digunakan agar seluruh PC ber-IP privat di LAN dapat mengakses internet menggunakan satu IP publik dinamis ISP adalah...',
    options: ['DST-NAT Port Forward', 'SRC-NAT Masquerade', 'VLAN Tagging', 'DHCP Relay'],
    correctIndex: 1,
    explanation: 'Masquerade secara otomatis mengganti alamat IP sumber privat menjadi IP publik yang sedang aktif pada antarmuka keluar (out-interface WAN).',
  },
  {
    id: 'q4-6',
    elementId: 4,
    difficulty: 'Analitis',
    question: 'Jika sebuah router mempelajari dua jalur ke jaringan tujuan yang sama—satu dari routing Statis (AD 1) dan satu dari OSPF (AD 110)—rute mana yang dipilih?',
    options: ['OSPF karena lebih dinamis', 'Routing Statis karena nilai Administrative Distance lebih kecil', 'Keduanya dihapus', 'Rute dipilih secara acak'],
    correctIndex: 1,
    explanation: 'Router selalu memprioritaskan sumber rute dengan Administrative Distance (AD) terkecil. Static (1) lebih dipercaya daripada OSPF (110).',
  },
  {
    id: 'q4-7',
    elementId: 4,
    difficulty: 'Menengah',
    question: 'Perbedaan utama antara Forward Proxy dan Reverse Proxy adalah...',
    options: [
      'Forward Proxy melindungi/mengatur trafik klien LAN menuju internet; Reverse Proxy berada di depan server web untuk melayani permintaan publik',
      'Keduanya tidak menggunakan port TCP',
      'Reverse Proxy hanya bisa dipakai pada Wi-Fi',
      'Forward Proxy menggantikan peran switch Layer 2',
    ],
    correctIndex: 0,
    explanation: 'Forward proxy (mis. Squid) menjadi perantara sisi klien keluar, sedangkan reverse proxy (mis. Nginx) menjadi perantara dari internet menuju server backend.',
  },
  {
    id: 'q4-8',
    elementId: 4,
    difficulty: 'Dasar',
    question: 'Ketika klien dari internet mengakses IP publik router port 443 dan diarahkan ke web server internal 172.16.50.10:443, teknik yang dipakai adalah...',
    options: ['Masquerade', 'DNAT (Port Forwarding)', 'ARP Proxy', 'OSPF Area 0'],
    correctIndex: 1,
    explanation: 'Destination NAT (DNAT / Port Forwarding) menerjemahkan alamat tujuan paket masuk dari WAN menuju IP dan port server internal di zona DMZ.',
  },

  // Elemen 5 (+5 = total 8)
  {
    id: 'q5-4',
    elementId: 5,
    difficulty: 'Dasar',
    question: 'Perintah Linux yang paling cepat untuk melihat seluruh port TCP/UDP yang sedang terbuka (listening) beserta nama prosesnya adalah...',
    options: ['ls -la', 'ss -tulnp', 'mkdir /etc/net', 'cat /etc/hostname'],
    correctIndex: 1,
    explanation: 'Perintah ss -tulnp menampilkan socket TCP/UDP (-tu), status listening (-l), numerik port (-n), dan informasi proses/PID (-p).',
  },
  {
    id: 'q5-5',
    elementId: 5,
    difficulty: 'Menengah',
    question: 'Record DNS yang digunakan untuk menunjuk nama domain server penerima email suatu instansi adalah...',
    options: ['A Record', 'CNAME Record', 'MX Record', 'PTR Record'],
    correctIndex: 2,
    explanation: 'MX (Mail Exchanger) Record menentukan hostname server email tujuan beserta prioritasnya ketika ada pesan dikirim ke domain tersebut.',
  },
  {
    id: 'q5-6',
    elementId: 5,
    difficulty: 'Menengah',
    question: 'Fitur keamanan pada switch managed untuk mencegah perangkat siswa ilegal membagikan IP palsu di jaringan sekolah adalah...',
    options: ['Port Forwarding', 'DHCP Snooping', 'Proxy Cache', 'TELNET Server'],
    correctIndex: 1,
    explanation: 'DHCP Snooping membatasi port mana saja yang dipercaya (trusted) untuk mengirim balasan DHCP Offer/Ack, sehingga memblokir Rogue DHCP server.',
  },
  {
    id: 'q5-7',
    elementId: 5,
    difficulty: 'Analitis',
    question: 'Pada server basis data MariaDB internal di 10.10.30.10, praktik keamanan konfigurasi bind-address yang paling tepat adalah...',
    options: [
      'Membuka TCP 3306 langsung ke 0.0.0.0 di internet publik',
      'Membatasi bind-address ke IP internal/localhost serta melindungi akses dengan firewall VLAN',
      'Menghapus seluruh password akun root database',
      'Mengirim file backup database melalui FTP tanpa enkripsi',
    ],
    correctIndex: 1,
    explanation: 'Membatasi bind-address dan menutup port 3306 dari WAN mencegah serangan brute force dan eksploitasi langsung terhadap database.',
  },
  {
    id: 'q5-8',
    elementId: 5,
    difficulty: 'Dasar',
    question: 'Protokol standar yang umum digunakan sistem monitoring seperti Zabbix atau LibreNMS untuk mengumpulkan metrik perangkat jaringan adalah...',
    options: ['FTP', 'SNMP', 'POP3', 'TFTP'],
    correctIndex: 1,
    explanation: 'SNMP (Simple Network Management Protocol) memungkinkan server monitoring menarik data CPU, memori, status port, dan trafik switch/router.',
  },
];

export const ALL_QUIZ_QUESTIONS: QuizQuestion[] = [...QUIZ_BANK, ...EXTRA_QUIZ_QUESTIONS];

export function getMaterialsByElement(elementId: 1 | 2 | 3 | 4 | 5): MaterialSection[] {
  return ELEMENT_MATERIALS.filter((m) => m.elementId === elementId);
}

export function getQuizByElement(elementId: 1 | 2 | 3 | 4 | 5): QuizQuestion[] {
  return ALL_QUIZ_QUESTIONS.filter((q) => q.elementId === elementId);
}
