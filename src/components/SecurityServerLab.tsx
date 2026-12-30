import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  CP_ELEMENTS,
  DEFAULT_FIREWALL_RULES,
  HARDENING_ITEMS,
  IDS_EVENTS,
} from '../data/cpFaseF';
import {
  ElementMaterialsView,
  ElementObjectiveQuiz,
} from './ElementMaterialPanel';
import type { CpElementId, FirewallRule } from '../types/tkj';

interface SecurityServerLabProps {
  elementId: 3 | 4 | 5;
  hardeningChecked: string[];
  onToggleHardening: (id: string) => void;
  readMaterialIds: string[];
  onToggleReadMaterial: (id: string) => void;
  quizAnswers: Record<string, number>;
  onSelectQuizAnswer: (qId: string, optionIdx: number) => void;
  onResetElementQuiz: (questionIds: string[]) => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
}

function CopyButton({ text, label = 'Salin' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer min-h-[32px]"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Tersalin' : label}</span>
    </button>
  );
}

function PblPanel({ elementId }: { elementId: CpElementId }) {
  const el = CP_ELEMENTS.find((c) => c.id === elementId)!;
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#0F172A]">{el.pblCase.title}</h2>
        <p className="text-sm text-[#334155] leading-relaxed">{el.pblCase.scenario}</p>
        <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-sm font-semibold text-[#0F172A]">Dekomposisi Masalah</h3>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[#475569]">
            {el.pblCase.decomposition.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
          <h3 className="text-sm font-semibold text-[#0F172A]">Langkah Solusi Bertahap</h3>
          <ol className="list-decimal pl-5 space-y-1 text-sm text-[#334155]">
            {el.pblCase.solutionSteps.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      </div>
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">Pola Berpikir Komputasional</h3>
          <p className="text-sm text-[#475569] leading-relaxed">{el.pblCase.pattern}</p>
        </div>
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2">
          <h3 className="text-sm font-semibold text-[#0F172A]">Target Luaran PjBL</h3>
          <p className="text-sm text-[#475569] leading-relaxed">{el.pjblDeliverable}</p>
        </div>
      </div>
    </div>
  );
}

function caesarShift(input: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return input
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + s) % 26) + 65);
      if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + s) % 26) + 97);
      return ch;
    })
    .join('');
}

export function SecurityServerLab({
  elementId,
  hardeningChecked,
  onToggleHardening,
  readMaterialIds,
  onToggleReadMaterial,
  quizAnswers,
  onSelectQuizAnswer,
  onResetElementQuiz,
  isCompleted,
  onToggleCompleted,
}: SecurityServerLabProps) {
  const elementInfo = CP_ELEMENTS.find((c) => c.id === elementId)!;

  // Sub-tabs keyed per element
  const [secTab, setSecTab] = useState<'materi' | 'dmz' | 'hardening' | 'ids' | 'crypto' | 'pbl' | 'quiz'>('materi');
  const [devTab, setDevTab] = useState<'materi' | 'cli' | 'vlan' | 'nat' | 'bw' | 'proxy' | 'pbl' | 'quiz'>('materi');
  const [srvTab, setSrvTab] = useState<'materi' | 'dora' | 'services' | 'hosting' | 'vpn' | 'pbl' | 'quiz'>('materi');

  // --- Elemen 3 state ---
  const [rules, setRules] = useState<FirewallRule[]>(DEFAULT_FIREWALL_RULES);
  const [pktSrc, setPktSrc] = useState<'WAN' | 'LAN' | 'DMZ'>('DMZ');
  const [pktDst, setPktDst] = useState<'WAN' | 'LAN' | 'DMZ'>('LAN');
  const [pktPort, setPktPort] = useState('3306');
  const [ipsMode, setIpsMode] = useState<'IDS' | 'IPS'>('IDS');
  const [selectedEventId, setSelectedEventId] = useState(IDS_EVENTS[0].id);
  const [cryptoText, setCryptoText] = useState('NetLab-TJKT-2026');
  const [caesarKey, setCaesarKey] = useState(5);
  const [sha256Hex, setSha256Hex] = useState('Menghitung hash...');

  useEffect(() => {
    let cancelled = false;
    async function computeHash() {
      try {
        const enc = new TextEncoder().encode(cryptoText);
        const buf = await window.crypto.subtle.digest('SHA-256', enc);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (!cancelled) setSha256Hex(hex);
      } catch {
        if (!cancelled) setSha256Hex('Browser tidak mendukung Web Crypto Subtle API.');
      }
    }
    computeHash();
    return () => {
      cancelled = true;
    };
  }, [cryptoText]);

  const pktEvaluation = useMemo(() => {
    if (pktSrc === pktDst) {
      return {
        allowed: true,
        reason: `Lalu lintas intra-zona ${pktSrc} ke ${pktDst} tidak melewati firewall antar zona.`,
      };
    }
    const matched = rules.find(
      (r) =>
        r.enabled &&
        r.src === pktSrc &&
        r.dst === pktDst &&
        (r.port === '*' || r.port === pktPort)
    );
    if (!matched) {
      return {
        allowed: false,
        reason: `Tidak ada aturan ALLOW aktif untuk ${pktSrc} → ${pktDst} port ${pktPort}. Kebijakan default-deny menolak paket.`,
      };
    }
    return {
      allowed: matched.action === 'ALLOW',
      reason: `Cocok aturan "${matched.name}" (${matched.action}): ${matched.description}`,
    };
  }, [rules, pktSrc, pktDst, pktPort]);

  const hardeningScore = Math.round((hardeningChecked.length / HARDENING_ITEMS.length) * 100);

  // --- Elemen 4 state ---
  const [cliVendor, setCliVendor] = useState<'cisco' | 'mikrotik'>('cisco');
  const [allowedVlans, setAllowedVlans] = useState<number[]>([10, 11, 20, 30, 99]);
  const [testSrcVlan, setTestSrcVlan] = useState<number>(11);
  const [totalBwMbps, setTotalBwMbps] = useState(200);
  const [labWeight, setLabWeight] = useState(50);
  const [guruWeight, setGuruWeight] = useState(30);
  const [srvWeight, setSrvWeight] = useState(20);
  const [isp1Up, setIsp1Up] = useState(true);
  const [isp2Up, setIsp2Up] = useState(true);

  const bwCalc = useMemo(() => {
    const sum = Math.max(1, labWeight + guruWeight + srvWeight);
    const labCir = Math.round((totalBwMbps * labWeight) / sum);
    const guruCir = Math.round((totalBwMbps * guruWeight) / sum);
    const srvCir = Math.max(1, totalBwMbps - labCir - guruCir);
    return {
      labCir,
      labMir: Math.min(totalBwMbps, Math.round(labCir * 1.4)),
      guruCir,
      guruMir: Math.min(totalBwMbps, Math.round(guruCir * 1.5)),
      srvCir,
      srvMir: totalBwMbps,
    };
  }, [totalBwMbps, labWeight, guruWeight, srvWeight]);

  // --- Elemen 5 state ---
  const [doraStep, setDoraStep] = useState(1);
  const [dnsStep, setDnsStep] = useState(1);
  const [selectedService, setSelectedService] = useState<'ssh' | 'ftp' | 'web' | 'mail' | 'db'>('web');
  const [vpnEnabled, setVpnEnabled] = useState(true);
  const [cpuLoad, setCpuLoad] = useState(42);
  const [ramLoad, setRamLoad] = useState(58);

  const toggleAllowedVlan = (v: number) => {
    setAllowedVlans((prev) =>
      prev.includes(v) ? prev.filter((item) => item !== v) : [...prev, v].sort((a, b) => a - b)
    );
  };

  const ciscoCliSnippet = `! Switch Core & Distribusi Lab 2 Lantai
vlan 10
 name Lab-Siswa-Lt1
vlan 11
 name Lab-Siswa-Lt2
vlan 20
 name Ruang-Guru
vlan 30
 name Server-Lokal
vlan 99
 name Management

interface GigabitEthernet0/10
 switchport mode access
 switchport access vlan 10

interface TenGigabitEthernet1/1
 description Uplink-Trunk-Ke-Switch-Lt2
 switchport mode trunk
 switchport trunk allowed vlan ${allowedVlans.join(',') || 'none'}

ip route 0.0.0.0 0.0.0.0 203.0.113.1`;

  const mikrotikCliSnippet = `# RouterOS Lab Sekolah 2 Lantai
/interface vlan
add name=vlan10-lab1 vlan-id=10 interface=sfp1-TRK
add name=vlan11-lab2 vlan-id=11 interface=sfp1-TRK
add name=vlan20-guru vlan-id=20 interface=sfp1-TRK
add name=vlan30-srv vlan-id=30 interface=sfp1-TRK

/ip address
add address=10.10.10.1/26 interface=vlan10-lab1
add address=10.10.10.65/26 interface=vlan11-lab2
add address=10.10.20.1/27 interface=vlan20-guru
add address=10.10.30.1/28 interface=vlan30-srv

/ip firewall nat
add chain=srcnat out-interface=ether1-WAN action=masquerade

/queue simple
add name=Lab-Siswa target=10.10.10.0/25 limit-at=${bwCalc.labCir}M/${bwCalc.labCir}M max-limit=${bwCalc.labMir}M/${bwCalc.labMir}M
add name=Ruang-Guru target=10.10.20.0/27 limit-at=${bwCalc.guruCir}M/${bwCalc.guruCir}M max-limit=${bwCalc.guruMir}M/${bwCalc.guruMir}M`;

  const serviceGuides: Record<
    'ssh' | 'ftp' | 'web' | 'mail' | 'db',
    { title: string; port: string; summary: string; config: string }
  > = {
    ssh: {
      title: 'Remote Server SSH (OpenSSH)',
      port: 'TCP 22',
      summary: 'Administrasi command-line jarak jauh terenkripsi menggantikan Telnet plaintext.',
      config: `# /etc/ssh/sshd_config
Port 22
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers admin-tkj

sudo systemctl restart sshd`,
    },
    ftp: {
      title: 'File Transfer Server (vsftpd / SFTP)',
      port: 'TCP 21 / 22',
      summary: 'Distribusi modul praktik dan file tugas siswa. Gunakan FTPS/SFTP agar kredensial terenkripsi.',
      config: `# /etc/vsftpd.conf (ringkas aman)
anonymous_enable=NO
local_enable=YES
write_enable=YES
chroot_local_user=YES
ssl_enable=YES

sudo systemctl enable --now vsftpd`,
    },
    web: {
      title: 'Web Server Portal LMS (Nginx)',
      port: 'TCP 80 / 443',
      summary: 'Menyajikan aplikasi web sekolah dengan HTTPS TLS dan header keamanan dasar.',
      config: `# /etc/nginx/sites-available/lms.conf
server {
    listen 443 ssl;
    server_name lms.sekolah.sch.id;
    root /var/www/lms;
    ssl_certificate /etc/ssl/certs/lms.crt;
    ssl_certificate_key /etc/ssl/private/lms.key;
    server_tokens off;
}`,
    },
    mail: {
      title: 'Mail Server Internal (Postfix + Dovecot)',
      port: 'TCP 25 / 587 / 993',
      summary: 'Postfix menangani pengiriman SMTP/Submission, Dovecot melayani pengambilan IMAPS terenkripsi.',
      config: `# Verifikasi DNS & port email
dig MX sekolah.sch.id
# Record wajib: A mail.sekolah.sch.id, MX, SPF (TXT), DKIM, DMARC
sudo ss -tulnp | grep -E ':(25|587|993)'`,
    },
    db: {
      title: 'Basis Data Relasional (MariaDB)',
      port: 'TCP 3306 (Internal)',
      summary: 'Hanya boleh mendengarkan koneksi lokal/VLAN Server agar tidak terbuka langsung ke internet.',
      config: `# /etc/mysql/mariadb.conf.d/50-server.cnf
[mysqld]
bind-address = 10.10.30.10
# Jangan pernah gunakan 0.0.0.0 tanpa isolasi firewall LAN/VLAN

sudo mysql_secure_installation`,
    },
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Shared Element Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#0369A1]">
            Elemen {elementId} CP TKJ Fase F · {elementInfo.shortTitle}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            {elementInfo.title}
          </h1>
          <p className="text-sm text-[#475569] max-w-3xl">{elementInfo.capaian}</p>
        </div>
        <button
          type="button"
          onClick={onToggleCompleted}
          className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            isCompleted
              ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
              : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F1F5F9]'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isCompleted ? 'Elemen Selesai' : 'Tandai Selesai'}</span>
        </button>
      </div>

      {/* ================== ELEMEN 3: KEAMANAN JARINGAN ================== */}
      {elementId === 3 && (
        <>
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
            {(
              [
                ['materi', 'Materi Lengkap'],
                ['dmz', 'Visualizer DMZ & Firewall'],
                ['hardening', 'Checklist Host Hardening'],
                ['ids', 'IDS/IPS & Autentikasi'],
                ['crypto', 'Lab Kriptografi'],
                ['pbl', 'Studi Kasus & Konsep'],
                ['quiz', 'Latihan Soal Objektif'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSecTab(k)}
                className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px] ${
                  secTab === k ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {secTab === 'materi' && (
            <ElementMaterialsView
              elementId={3}
              readMaterialIds={readMaterialIds}
              onToggleRead={onToggleReadMaterial}
            />
          )}

          {secTab === 'dmz' && (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Arsitektur Zona WAN — Firewall — DMZ — LAN
                </h2>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F6F8FA] p-4 space-y-1">
                    <p className="font-semibold text-sm text-[#0F172A]">WAN (Publik)</p>
                    <p className="font-mono text-[11px] text-[#475569]">Internet</p>
                    <p className="text-xs text-[#64748B]">Tidak tepercaya</p>
                  </div>
                  <div className="rounded-lg border border-[#0369A1]/40 bg-[#F0F9FF] p-4 space-y-1">
                    <p className="font-semibold text-sm text-[#0369A1]">DMZ (Terisolasi)</p>
                    <p className="font-mono text-[11px] text-[#0369A1]">172.16.50.0/28</p>
                    <p className="text-xs text-[#475569]">Web Portal Sekolah</p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#ECFDF5]/60 p-4 space-y-1">
                    <p className="font-semibold text-sm text-[#047857]">LAN (Internal)</p>
                    <p className="font-mono text-[11px] text-[#047857]">10.10.0.0/16</p>
                    <p className="text-xs text-[#475569]">Lab, Guru & DB</p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
                  <h3 className="text-sm font-semibold text-[#0F172A]">Aturan Firewall Aktif (Klik untuk Toggle)</h3>
                  <div className="divide-y divide-[#E2E8F0]">
                    {rules.map((r) => (
                      <div key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                        <div className="space-y-0.5">
                          <p className="font-medium text-[#0F172A]">{r.name}</p>
                          <p className="font-mono text-[#475569]">
                            {r.src} → {r.dst} · {r.protocol}/{r.port} · {r.action}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setRules((prev) =>
                              prev.map((item) =>
                                item.id === r.id ? { ...item, enabled: !item.enabled } : item
                              )
                            )
                          }
                          className={`rounded-md border px-3 py-1.5 text-xs font-medium min-h-[34px] shrink-0 cursor-pointer ${
                            r.enabled
                              ? 'border-[#0369A1] bg-[#F0F9FF] text-[#0369A1]'
                              : 'border-[#E2E8F0] bg-[#F6F8FA] text-[#64748B]'
                          }`}
                        >
                          {r.enabled ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Uji Aliran Paket Antar Zona</h2>
                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1 text-xs font-medium text-[#475569]">
                    <span>Zona Sumber</span>
                    <select
                      value={pktSrc}
                      onChange={(e) => setPktSrc(e.target.value as 'WAN' | 'LAN' | 'DMZ')}
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] min-h-[40px]"
                    >
                      <option value="WAN">WAN</option>
                      <option value="DMZ">DMZ</option>
                      <option value="LAN">LAN</option>
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-medium text-[#475569]">
                    <span>Zona Tujuan</span>
                    <select
                      value={pktDst}
                      onChange={(e) => setPktDst(e.target.value as 'WAN' | 'LAN' | 'DMZ')}
                      className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#0F172A] min-h-[40px]"
                    >
                      <option value="LAN">LAN</option>
                      <option value="DMZ">DMZ</option>
                      <option value="WAN">WAN</option>
                    </select>
                  </label>
                </div>
                <label className="block space-y-1 text-xs font-medium text-[#475569]">
                  <span>Port / Layanan</span>
                  <select
                    value={pktPort}
                    onChange={(e) => setPktPort(e.target.value)}
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 font-mono text-sm text-[#0F172A] min-h-[40px]"
                  >
                    <option value="443">TCP/443 (HTTPS Web)</option>
                    <option value="3306">TCP/3306 (MariaDB / SQL)</option>
                    <option value="22">TCP/22 (SSH Admin)</option>
                    <option value="*">ICMP (Ping)</option>
                  </select>
                </label>

                <div
                  className={`flex items-start gap-2.5 rounded-lg border px-4 py-3.5 text-sm ${
                    pktEvaluation.allowed
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {pktEvaluation.allowed ? (
                    <ShieldCheck className="h-5 w-5 mt-0.5 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 mt-0.5 shrink-0" />
                  )}
                  <div className="space-y-1">
                    <p className="font-semibold">
                      {pktEvaluation.allowed ? 'Paket DIIZINKAN (ALLOW)' : 'Paket DITOLAK (DENY)'}
                    </p>
                    <p className="text-xs leading-relaxed">{pktEvaluation.reason}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {secTab === 'hardening' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#0F172A]">Checklist Interaktif Host Hardening</h2>
                  <p className="text-sm text-[#475569]">Tersimpan otomatis di browser Anda untuk evaluasi keamanan server.</p>
                </div>
                <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
                  {hardeningScore}% ({hardeningChecked.length}/{HARDENING_ITEMS.length})
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div className="h-full bg-[#0369A1] transition-all duration-200" style={{ width: `${hardeningScore}%` }} />
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {HARDENING_ITEMS.map((item) => {
                  const isChecked = hardeningChecked.includes(item.id);
                  return (
                    <label key={item.id} className="flex items-start gap-3.5 py-3.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleHardening(item.id)}
                        className="mt-1 h-4 w-4 accent-[#0369A1] cursor-pointer"
                      />
                      <div className="flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`text-sm font-semibold ${isChecked ? 'text-[#047857]' : 'text-[#0F172A]'}`}>
                            {item.title}
                          </span>
                          <span className="text-xs text-[#64748B]">
                            {item.category} · Dampak {item.impact}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] leading-relaxed">{item.detail}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {secTab === 'ids' && (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-[#0F172A]">Simulasi Deteksi Serangan (IDS / IPS)</h2>
                  <div className="flex gap-1 rounded-lg bg-[#E2E8F0]/60 p-1">
                    {(['IDS', 'IPS'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setIpsMode(m)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium min-h-[34px] cursor-pointer ${
                          ipsMode === m ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
                        }`}
                      >
                        Mode {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="divide-y divide-[#E2E8F0]">
                  {IDS_EVENTS.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      className={`w-full text-left py-3 px-2 rounded-md cursor-pointer transition-colors ${
                        selectedEventId === ev.id ? 'bg-[#F0F9FF]' : 'hover:bg-[#F6F8FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">{ev.attackName}</span>
                        <span className="text-xs font-medium text-[#0369A1]">
                          {ipsMode === 'IPS' ? 'Diblokir Otomatis' : 'Peringatan Log'}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-xs text-[#475569]">
                        {ev.srcIp} → {ev.dstIp} · {ev.protocol} · {ev.severity}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5 space-y-5">
                {(() => {
                  const ev = IDS_EVENTS.find((i) => i.id === selectedEventId) ?? IDS_EVENTS[0];
                  return (
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
                      <h3 className="text-base font-semibold text-[#0F172A]">Analisis Signature</h3>
                      <p className="font-mono text-xs bg-[#0B1220] text-sky-300 rounded px-3 py-2">{ev.signature}</p>
                      <ul className="list-disc pl-5 text-xs text-[#334155] space-y-1">
                        {ev.indicators.map((ind, i) => (
                          <li key={i}>{ind}</li>
                        ))}
                      </ul>
                      <p className="text-xs text-[#475569] border-t border-[#E2E8F0] pt-3">
                        <strong className="text-[#0F172A]">Mitigasi:</strong> {ev.mitigation}
                      </p>
                    </div>
                  );
                })()}
                <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2">
                  <h3 className="text-sm font-semibold text-[#0F172A] flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4 text-[#0369A1]" />
                    <span>Alur Server Autentikasi (AAA / RADIUS)</span>
                  </h3>
                  <ol className="list-decimal pl-5 text-xs text-[#475569] space-y-1 leading-relaxed">
                    <li>Supplicant (Laptop Guru) meminta akses Wi-Fi/VPN.</li>
                    <li>Authenticator (AP / Router) meneruskan kredensial ke server RADIUS (UDP 1812).</li>
                    <li>RADIUS memverifikasi akun di direktori lalu mengirim Access-Accept atau Reject.</li>
                    <li>Tahap Accounting (UDP 1813) mencatat durasi sesi dan trafik pengguna.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {secTab === 'crypto' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#0369A1]" />
                  <span>Hashing Satu Arah (SHA-256 Asli)</span>
                </h2>
                <p className="text-xs text-[#475569]">
                  Dihitung langsung dengan Web Crypto API browser. Mengubah satu huruf saja menghasilkan hash yang sepenuhnya berbeda (avalanche effect).
                </p>
                <input
                  type="text"
                  value={cryptoText}
                  onChange={(e) => setCryptoText(e.target.value)}
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] min-h-[42px]"
                  aria-label="Teks input kriptografi"
                />
                <div className="rounded-lg bg-[#0B1220] p-3.5 font-mono text-xs text-sky-300 break-all leading-relaxed">
                  {sha256Hex}
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Simulasi Enkripsi Simetris (Caesar)</h2>
                <label className="flex justify-between text-xs font-medium text-[#475569]">
                  <span>Kunci Pergeseran (Shift)</span>
                  <span className="font-mono text-[#0369A1]">{caesarKey}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={caesarKey}
                  onChange={(e) => setCaesarKey(Number(e.target.value))}
                  className="w-full accent-[#0369A1] h-9 cursor-pointer"
                />
                <div className="grid gap-3 text-xs">
                  <div className="rounded-lg bg-[#F6F8FA] p-3">
                    <p className="text-[#475569]">Ciphertext (Terenkripsi)</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#0F172A] break-all">
                      {caesarShift(cryptoText, caesarKey)}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#ECFDF5]/60 p-3">
                    <p className="text-[#047857]">Dekripsi Kembali dengan Kunci -{caesarKey}</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#047857] break-all">
                      {caesarShift(caesarShift(cryptoText, caesarKey), -caesarKey)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {secTab === 'pbl' && <PblPanel elementId={3} />}
          {secTab === 'quiz' && (
            <ElementObjectiveQuiz
              elementId={3}
              quizAnswers={quizAnswers}
              onSelectAnswer={onSelectQuizAnswer}
              onResetElementQuiz={onResetElementQuiz}
            />
          )}
        </>
      )}

      {/* ================== ELEMEN 4: KONFIGURASI PERANGKAT ================== */}
      {elementId === 4 && (
        <>
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
            {(
              [
                ['materi', 'Materi Lengkap'],
                ['cli', 'Cisco IOS vs MikroTik'],
                ['vlan', 'VLAN & Trunk 802.1Q'],
                ['nat', 'Routing & NAT'],
                ['bw', 'Kalkulator Bandwidth'],
                ['proxy', 'Proxy & Load Balancing'],
                ['pbl', 'Studi Kasus & Konsep'],
                ['quiz', 'Latihan Soal Objektif'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setDevTab(k)}
                className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px] ${
                  devTab === k ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {devTab === 'materi' && (
            <ElementMaterialsView
              elementId={4}
              readMaterialIds={readMaterialIds}
              onToggleRead={onToggleReadMaterial}
            />
          )}

          {devTab === 'cli' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#0B1220] text-slate-100 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3">
                <div className="flex gap-1 rounded-md bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setCliVendor('cisco')}
                    className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      cliVendor === 'cisco' ? 'bg-[#0369A1] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Cisco IOS
                  </button>
                  <button
                    type="button"
                    onClick={() => setCliVendor('mikrotik')}
                    className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      cliVendor === 'mikrotik' ? 'bg-[#0369A1] text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    MikroTik RouterOS
                  </button>
                </div>
                <CopyButton text={cliVendor === 'cisco' ? ciscoCliSnippet : mikrotikCliSnippet} label="Salin Skrip" />
              </div>
              <pre className="p-5 font-mono text-xs leading-relaxed overflow-x-auto terminal-scroll text-slate-200">
                {cliVendor === 'cisco' ? ciscoCliSnippet : mikrotikCliSnippet}
              </pre>
            </div>
          )}

          {devTab === 'vlan' && (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-lg font-semibold text-[#0F172A]">Simulasi Allowed VLAN pada Trunk 802.1Q</h2>
                <p className="text-sm text-[#475569]">
                  Aktifkan atau cabut tag VLAN pada kabel fiber uplink antara Switch Lantai 2 dan Core Switch untuk melihat dampaknya pada konektivitas.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 10, name: 'Lab Lt.1' },
                    { id: 11, name: 'Lab Lt.2' },
                    { id: 20, name: 'Ruang Guru' },
                    { id: 30, name: 'Server Lokal' },
                    { id: 99, name: 'Manajemen' },
                  ].map((v) => {
                    const active = allowedVlans.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => toggleAllowedVlan(v.id)}
                        className={`rounded-md border px-3.5 py-2 text-xs font-mono font-medium min-h-[40px] cursor-pointer ${
                          active
                            ? 'bg-[#0369A1] text-white border-[#0369A1]'
                            : 'bg-white text-[#475569] border-[#E2E8F0]'
                        }`}
                      >
                        VLAN {v.id} · {v.name} ({active ? 'ON' : 'OFF'})
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-lg bg-[#0B1220] p-4 font-mono text-xs text-sky-300">
                  switchport trunk allowed vlan {allowedVlans.length ? allowedVlans.join(',') : 'none'}
                </div>
              </div>
              <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h3 className="text-base font-semibold text-[#0F172A]">Uji Frame Tagging menuju Core Switch</h3>
                <select
                  value={testSrcVlan}
                  onChange={(e) => setTestSrcVlan(Number(e.target.value))}
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm min-h-[40px]"
                  aria-label="Pilih VLAN pengirim"
                >
                  <option value={10}>VLAN 10 (Lab Siswa Lt.1)</option>
                  <option value={11}>VLAN 11 (Lab Siswa Lt.2)</option>
                  <option value={20}>VLAN 20 (Ruang Guru)</option>
                  <option value={30}>VLAN 30 (Server Lokal)</option>
                  <option value={99}>VLAN 99 (Manajemen)</option>
                </select>
                {allowedVlans.includes(testSrcVlan) ? (
                  <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                    <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>
                      Frame dengan tag 802.1Q ID <strong>{testSrcVlan}</strong> LOLOS melintasi tautan Trunk menuju gateway router.
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>
                      Frame dengan tag <strong>{testSrcVlan}</strong> DIBUANG (drop) karena VLAN tersebut belum dimasukkan ke daftar Trunk allowed list.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {devTab === 'nat' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 overflow-x-auto">
                <h2 className="text-base font-semibold text-[#0F172A]">Inspector Tabel Routing</h2>
                <table className="w-full text-left text-xs border-collapse min-w-[420px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#475569]">
                      <th className="py-2 pr-2">Tipe</th>
                      <th className="py-2 px-2">Tujuan</th>
                      <th className="py-2 pl-2">Gateway / Antarmuka</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] font-mono">
                    <tr><td className="py-2.5 pr-2">C</td><td className="py-2.5 px-2">10.10.10.0/26</td><td className="py-2.5 pl-2">vlan10-lab1</td></tr>
                    <tr><td className="py-2.5 pr-2">C</td><td className="py-2.5 px-2">10.10.10.64/26</td><td className="py-2.5 pl-2">vlan11-lab2</td></tr>
                    <tr><td className="py-2.5 pr-2">C</td><td className="py-2.5 px-2">10.10.20.0/27</td><td className="py-2.5 pl-2">vlan20-guru</td></tr>
                    <tr><td className="py-2.5 pr-2">C</td><td className="py-2.5 px-2">10.10.30.0/28</td><td className="py-2.5 pl-2">vlan30-srv</td></tr>
                    <tr><td className="py-2.5 pr-2 text-[#0369A1]">S*</td><td className="py-2.5 px-2">0.0.0.0/0</td><td className="py-2.5 pl-2">via 203.0.113.1 (ether1-WAN)</td></tr>
                  </tbody>
                </table>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3 overflow-x-auto">
                <h2 className="text-base font-semibold text-[#0F172A]">Simulasi Translasi NAT (Masquerade)</h2>
                <table className="w-full text-left text-xs border-collapse min-w-[420px]">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#475569]">
                      <th className="py-2 pr-2">IP Privat LAN</th>
                      <th className="py-2 px-2">IP Publik NAT</th>
                      <th className="py-2 pl-2">Tujuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] font-mono">
                    <tr><td className="py-2.5 pr-2">10.10.10.15:52104</td><td className="py-2.5 px-2 text-[#0369A1]">203.0.113.2:41001</td><td className="py-2.5 pl-2">8.8.8.8:443</td></tr>
                    <tr><td className="py-2.5 pr-2">10.10.10.80:53011</td><td className="py-2.5 px-2 text-[#0369A1]">203.0.113.2:41002</td><td className="py-2.5 pl-2">1.1.1.1:53</td></tr>
                    <tr><td className="py-2.5 pr-2">10.10.20.14:49820</td><td className="py-2.5 px-2 text-[#0369A1]">203.0.113.2:41003</td><td className="py-2.5 pl-2">172.16.50.10:443</td></tr>
                  </tbody>
                </table>
                <p className="text-xs text-[#475569]">
                  Sumber NAT (SNAT/Masquerade) mencatat pasangan port agar balasan internet dikembalikan tepat ke PC siswa pengirim.
                </p>
              </div>
            </div>
          )}

          {devTab === 'bw' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5 max-w-4xl">
              <h2 className="text-lg font-semibold text-[#0F172A]">Kalkulator Pembagian Bandwidth Queue (CIR / MIR)</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1 text-xs font-medium text-[#475569]">
                  <span>Total ISP: <strong className="font-mono text-[#0369A1]">{totalBwMbps} Mbps</strong></span>
                  <input type="range" min={20} max={1000} step={10} value={totalBwMbps} onChange={(e) => setTotalBwMbps(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#475569]">
                  <span>Bobot Lab Siswa: <strong className="font-mono">{labWeight}</strong></span>
                  <input type="range" min={10} max={100} value={labWeight} onChange={(e) => setLabWeight(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#475569]">
                  <span>Bobot Ruang Guru: <strong className="font-mono">{guruWeight}</strong></span>
                  <input type="range" min={10} max={100} value={guruWeight} onChange={(e) => setGuruWeight(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
                <label className="space-y-1 text-xs font-medium text-[#475569]">
                  <span>Bobot Server: <strong className="font-mono">{srvWeight}</strong></span>
                  <input type="range" min={10} max={100} value={srvWeight} onChange={(e) => setSrvWeight(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 border-t border-[#E2E8F0] pt-4">
                {[
                  ['Lab Siswa (Lt.1 & Lt.2)', bwCalc.labCir, bwCalc.labMir],
                  ['Ruang Guru & TU', bwCalc.guruCir, bwCalc.guruMir],
                  ['Server Lokal / LMS', bwCalc.srvCir, bwCalc.srvMir],
                ].map(([name, cir, mir]) => (
                  <div key={String(name)} className="rounded-lg bg-[#F6F8FA] p-4 space-y-1">
                    <p className="text-xs font-medium text-[#475569]">{name}</p>
                    <p className="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                      CIR {cir} Mbps
                    </p>
                    <p className="font-mono text-xs text-[#0369A1] tabular-nums">
                      MIR Maks. {mir} Mbps
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {devTab === 'proxy' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Simulasi Load Balancing & Failover 2 ISP</h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setIsp1Up((v) => !v)}
                    className={`rounded-md border px-4 py-2 text-xs font-medium min-h-[40px] cursor-pointer ${
                      isp1Up ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]' : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    ISP-1 (200M): {isp1Up ? 'AKTIF' : 'PUTUS'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsp2Up((v) => !v)}
                    className={`rounded-md border px-4 py-2 text-xs font-medium min-h-[40px] cursor-pointer ${
                      isp2Up ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]' : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    ISP-2 (50M): {isp2Up ? 'AKTIF' : 'PUTUS'}
                  </button>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {isp1Up && isp2Up
                    ? 'Mode Load Balancing Aktif: trafik terbagi proporsional (80% ISP-1, 20% ISP-2) dengan total kapasitas efektif 250 Mbps.'
                    : isp1Up
                    ? 'Failover ke ISP-1 saja (200 Mbps). Periksa kabel fiber atau status PPPoE ISP-2.'
                    : isp2Up
                    ? 'Failover darurat ke ISP-2 (50 Mbps). Prioritaskan trafik Ruang Guru & CBT, batasi unduhan Lab Siswa.'
                    : 'Total Outage! Kedua jalur ISP putus. Cek modem ONT, catu daya, dan hubungi NOC ISP.'}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2.5">
                <h2 className="text-base font-semibold text-[#0F172A]">Konsep & Troubleshooting Proxy Server</h2>
                <ul className="list-disc pl-5 text-sm text-[#475569] space-y-1.5 leading-relaxed">
                  <li><strong>Forward Proxy (Squid):</strong> memfilter situs terlarang dan menyimpan cache konten berulang untuk klien LAN.</li>
                  <li><strong>Reverse Proxy (Nginx):</strong> meneruskan permintaan publik HTTPS ke server backend internal dan menyembunyikan IP asli server.</li>
                  <li><strong>Gejala error 502 Bad Gateway:</strong> proxy aktif tetapi layanan aplikasi backend berhenti atau salah port.</li>
                </ul>
              </div>
            </div>
          )}

          {devTab === 'pbl' && <PblPanel elementId={4} />}
          {devTab === 'quiz' && (
            <ElementObjectiveQuiz
              elementId={4}
              quizAnswers={quizAnswers}
              onSelectAnswer={onSelectQuizAnswer}
              onResetElementQuiz={onResetElementQuiz}
            />
          )}
        </>
      )}

      {/* ================== ELEMEN 5: ADMINISTRASI SERVER ================== */}
      {elementId === 5 && (
        <>
          <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
            {(
              [
                ['materi', 'Materi Lengkap'],
                ['dora', 'DHCP DORA & DNS'],
                ['services', 'Layanan Server'],
                ['hosting', 'Shared vs Dedicated vs VPS'],
                ['vpn', 'VPN & Monitoring'],
                ['pbl', 'Studi Kasus & Konsep'],
                ['quiz', 'Latihan Soal Objektif'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSrvTab(k)}
                className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px] ${
                  srvTab === k ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {srvTab === 'materi' && (
            <ElementMaterialsView
              elementId={5}
              readMaterialIds={readMaterialIds}
              onToggleRead={onToggleReadMaterial}
            />
          )}

          {srvTab === 'dora' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Alur Interaktif DHCP DORA</h2>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    [1, 'Discover'],
                    [2, 'Offer'],
                    [3, 'Request'],
                    [4, 'Ack'],
                  ].map(([n, label]) => (
                    <button
                      key={String(n)}
                      type="button"
                      onClick={() => setDoraStep(Number(n))}
                      className={`rounded-md border px-2 py-2 text-xs font-medium min-h-[40px] cursor-pointer ${
                        doraStep === n ? 'bg-[#0369A1] text-white border-[#0369A1]' : 'bg-[#F6F8FA] text-[#475569] border-[#E2E8F0]'
                      }`}
                    >
                      {n}. {label}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1 text-sm text-[#334155]">
                  {doraStep === 1 && (
                    <>
                      <p className="font-semibold text-[#0F172A]">1. DHCP Discover (Broadcast · UDP 68 → 67)</p>
                      <p className="text-xs leading-relaxed">PC klien baru belum memiliki IP sehingga mengirim broadcast ke 255.255.255.255 untuk mencari DHCP server.</p>
                    </>
                  )}
                  {doraStep === 2 && (
                    <>
                      <p className="font-semibold text-[#0F172A]">2. DHCP Offer (Server → Klien)</p>
                      <p className="text-xs leading-relaxed">Server 10.10.30.10 menawarkan alamat 10.10.10.22/26, gateway 10.10.10.1, DNS 10.10.30.10, dan masa sewa 8 jam.</p>
                    </>
                  )}
                  {doraStep === 3 && (
                    <>
                      <p className="font-semibold text-[#0F172A]">3. DHCP Request (Broadcast Persetujuan)</p>
                      <p className="text-xs leading-relaxed">Klien menerima tawaran tersebut dan memberi tahu seluruh jaringan bahwa IP 10.10.10.22 akan dipakainya.</p>
                    </>
                  )}
                  {doraStep === 4 && (
                    <>
                      <p className="font-semibold text-[#0F172A]">4. DHCP Acknowledge (Konfirmasi Akhir)</p>
                      <p className="text-xs leading-relaxed">Server mengesahkan pemakaian IP, mencatat MAC klien pada file lease, dan klien mulai dapat berkomunikasi di LAN.</p>
                    </>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Alur Resolusi DNS Rekursif</h2>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    [1, 'Cache'],
                    [2, 'Resolver'],
                    [3, 'Auth DNS'],
                    [4, 'Balas IP'],
                  ].map(([n, label]) => (
                    <button
                      key={String(n)}
                      type="button"
                      onClick={() => setDnsStep(Number(n))}
                      className={`rounded-md border px-2 py-2 text-xs font-medium min-h-[40px] cursor-pointer ${
                        dnsStep === n ? 'bg-[#0369A1] text-white border-[#0369A1]' : 'bg-[#F6F8FA] text-[#475569] border-[#E2E8F0]'
                      }`}
                    >
                      {n}. {label}
                    </button>
                  ))}
                </div>
                <div className="rounded-lg bg-[#F6F8FA] p-4 space-y-1 text-sm text-[#334155]">
                  {dnsStep === 1 && <p className="text-xs leading-relaxed">Browser memeriksa cache DNS lokal OS untuk <code className="font-mono">lms.sekolah.sch.id</code>.</p>}
                  {dnsStep === 2 && <p className="text-xs leading-relaxed">Jika tidak ditemukan, query UDP/53 dikirim ke DNS Resolver sekolah (<code className="font-mono">10.10.30.10</code>).</p>}
                  {dnsStep === 3 && <p className="text-xs leading-relaxed">Resolver mencari zona otoritatif internal (BIND9) atau meneruskan ke Root → TLD → Authoritative publik.</p>}
                  {dnsStep === 4 && <p className="text-xs leading-relaxed">Record A mengembalikan IP <code className="font-mono font-semibold text-[#0369A1]">10.10.30.10</code> ke klien dan disimpan sementara sesuai TTL.</p>}
                </div>
              </div>
            </div>
          )}

          {srvTab === 'services' && (
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-4 space-y-2">
                {(['ssh', 'ftp', 'web', 'mail', 'db'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setSelectedService(k)}
                    className={`w-full text-left rounded-lg border px-4 py-3 cursor-pointer min-h-[44px] ${
                      selectedService === k
                        ? 'border-[#0369A1] bg-[#F0F9FF] text-[#0369A1]'
                        : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F6F8FA]'
                    }`}
                  >
                    <p className="text-sm font-semibold">{serviceGuides[k].title}</p>
                    <p className="font-mono text-xs text-[#64748B]">{serviceGuides[k].port}</p>
                  </button>
                ))}
              </div>
              <div className="lg:col-span-8 rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <div className="p-5 space-y-2 border-b border-[#E2E8F0]">
                  <h2 className="text-base font-semibold text-[#0F172A]">{serviceGuides[selectedService].title}</h2>
                  <p className="text-sm text-[#475569]">{serviceGuides[selectedService].summary}</p>
                </div>
                <div className="bg-[#0B1220] p-4 space-y-2">
                  <div className="flex justify-end">
                    <CopyButton text={serviceGuides[selectedService].config} />
                  </div>
                  <pre className="font-mono text-xs text-slate-200 overflow-x-auto terminal-scroll leading-relaxed">
                    {serviceGuides[selectedService].config}
                  </pre>
                </div>
              </div>
            </div>
          )}

          {srvTab === 'hosting' && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 overflow-x-auto thin-scroll">
              <h2 className="text-lg font-semibold text-[#0F172A] mb-4">Perbandingan Arsitektur Hosting & Control Panel</h2>
              <table className="w-full text-left text-xs border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#475569]">
                    <th className="py-2.5 pr-3">Aspek</th>
                    <th className="py-2.5 px-2">Shared Hosting</th>
                    <th className="py-2.5 px-2">VPS (Virtual Private Server)</th>
                    <th className="py-2.5 pl-2">Dedicated Server</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[#334155]">
                  <tr><td className="py-3 pr-3 font-medium text-[#0F172A]">Sumber Daya</td><td className="py-3 px-2">Berbagi 1 OS & CPU/RAM bersama</td><td className="py-3 px-2">Partisi virtual terisolasi (KVM)</td><td className="py-3 pl-2">100% perangkat keras fisik sendiri</td></tr>
                  <tr><td className="py-3 pr-3 font-medium text-[#0F172A]">Hak Akses</td><td className="py-3 px-2">Terbatas lewat Control Panel</td><td className="py-3 px-2">Akses Root penuh (SSH)</td><td className="py-3 pl-2">Akses Root & IPMI fisik penuh</td></tr>
                  <tr><td className="py-3 pr-3 font-medium text-[#0F172A]">Control Panel Umum</td><td className="py-3 px-2">cPanel / DirectAdmin</td><td className="py-3 px-2">aaPanel / CyberPanel / CloudPanel</td><td className="py-3 pl-2">Proxmox / ESXi / Plesk</td></tr>
                  <tr><td className="py-3 pr-3 font-medium text-[#0F172A]">Cocok Untuk</td><td className="py-3 px-2">Profil sekolah statis ringan</td><td className="py-3 px-2">LMS Moodle, VPN & Mail sekolah</td><td className="py-3 pl-2">Ujian skala besar & multi-layanan berat</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {srvTab === 'vpn' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#0F172A]">Lab Terowongan VPN (WireGuard / OpenVPN)</h2>
                  <button
                    type="button"
                    onClick={() => setVpnEnabled((v) => !v)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer min-h-[36px] ${
                      vpnEnabled ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]' : 'border-red-300 bg-red-50 text-red-700'
                    }`}
                  >
                    Tunnel: {vpnEnabled ? 'TERHUBUNG' : 'TERPUTUS'}
                  </button>
                </div>
                <p className="text-sm text-[#334155] leading-relaxed">
                  {vpnEnabled
                    ? 'Trafik guru dari rumah dienkripsi di dalam terowongan UDP 51820 (WireGuard) menuju subnet internal 10.10.30.10 sehingga tidak perlu membuka port MariaDB atau SSH ke internet publik.'
                    : 'Tanpa VPN aktif, akses ke sumber daya internal VLAN 30 diblokir firewall demi mencegah penyadapan dan serangan brute force.'}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                <h2 className="text-base font-semibold text-[#0F172A]">Simulasi Ambang Monitoring Server</h2>
                <label className="block space-y-1 text-xs font-medium text-[#475569]">
                  <span>Beban CPU: <strong className="font-mono text-[#0F172A]">{cpuLoad}%</strong></span>
                  <input type="range" min={5} max={100} value={cpuLoad} onChange={(e) => setCpuLoad(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
                <label className="block space-y-1 text-xs font-medium text-[#475569]">
                  <span>Penggunaan RAM: <strong className="font-mono text-[#0F172A]">{ramLoad}%</strong></span>
                  <input type="range" min={10} max={100} value={ramLoad} onChange={(e) => setRamLoad(Number(e.target.value))} className="w-full accent-[#0369A1] h-9 cursor-pointer" />
                </label>
                <div className="text-xs text-[#334155] border-t border-[#E2E8F0] pt-3">
                  Status Ambang:{' '}
                  <strong className={cpuLoad > 85 || ramLoad > 85 ? 'text-red-700' : cpuLoad > 70 || ramLoad > 70 ? 'text-amber-700' : 'text-[#047857]'}>
                    {cpuLoad > 85 || ramLoad > 85
                      ? 'KRITIS — Skalakan resource / cek proses macet (htop)'
                      : cpuLoad > 70 || ramLoad > 70
                      ? 'WASPADA — Pantau tren lonjakan trafik ujian CBT'
                      : 'NORMAL — Kapasitas server sehat'}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {srvTab === 'pbl' && <PblPanel elementId={5} />}
          {srvTab === 'quiz' && (
            <ElementObjectiveQuiz
              elementId={5}
              quizAnswers={quizAnswers}
              onSelectAnswer={onSelectQuizAnswer}
              onResetElementQuiz={onResetElementQuiz}
            />
          )}
        </>
      )}
    </div>
  );
}
