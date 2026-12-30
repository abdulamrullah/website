import type { NetLabProgress } from '../types/tkj';

const STORAGE_KEY = 'netlab_tjkt_fase_f_progress_v1';

export const DEFAULT_PROGRESS: NetLabProgress = {
  completedElements: [],
  readMaterialIds: [],
  quizAnswers: {},
  hardeningChecked: ['h-ssh-key', 'h-fw-default'],
  fiberStepsChecked: [],
  rj45Completed: {
    straight: false,
    crossover: false,
  },
  needsAnalysis: {
    clientName: 'SMK Negeri Contoh — Gedung Lab TJKT',
    buildingFloors: '2 Lantai (Lt.1 Lab Dasar & Server, Lt.2 Lab Jaringan & Ruang Guru)',
    userCount: '40 PC Siswa Lt.1, 40 PC Siswa Lt.2, 18 Perangkat Guru, 4 Server Lokal',
    internetBandwidthMbps: '200 Mbps Dedicated + Backup 50 Mbps',
    criticalServices: 'LMS Lokal, File Server Samba, DNS/DHCP Internal, Web Portal DMZ, VPN Guru',
    vlanRequirement: 'VLAN 10 Lab Lt.1, VLAN 11 Lab Lt.2, VLAN 20 Guru, VLAN 30 Server, VLAN 99 Manajemen',
    backupStrategy: 'Backup konfigurasi otomatis mingguan ke NAS + UPS 3000VA di rak server',
  },
  selfAssessment: {
    s1: 3,
    s2: 3,
    s3: 4,
    s4: 3,
  },
  peerAssessment: {
    p1: 3,
    p2: 3,
    p3: 4,
  },
  processRubric: {
    pr1: 3,
    pr2: 3,
    pr3: 4,
  },
  productRubric: {
    pd1: 3,
    pd2: 3,
    pd3: 3,
  },
  caseStudyChecks: [],
  nonTestReflection: '',
  anecdotalRecords: [
    {
      id: 'anec-1',
      date: '2026-12-15',
      studentName: 'Contoh — Kelompok 2',
      aspect: 'K3 & Disiplin',
      note: 'Selalu mengenakan kacamata pelindung dan menempatkan potongan inti fiber optic ke dalam wadah limbah khusus sebelum splicing.',
    },
  ],
  portfolio: [
    {
      id: 'port-1',
      date: '2026-12-10',
      elementId: 1,
      title: 'Dokumen Desain VLSM Lab Komputer 2 Lantai',
      summary: 'Pembagian blok 10.10.0.0/22 menjadi VLAN 10, 11, 20, 30 dan manajemen dengan efisiensi rata-rata di atas 65%.',
      evidenceUrlOrNote: 'File PDF tabel subnetting & diagram topologi terlampir di folder tugas kelas.',
      completed: true,
    },
  ],
};

export function loadProgress(): NetLabProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<NetLabProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      readMaterialIds: Array.isArray(parsed.readMaterialIds)
        ? parsed.readMaterialIds
        : [],
      rj45Completed: {
        ...DEFAULT_PROGRESS.rj45Completed,
        ...(parsed.rj45Completed ?? {}),
      },
      needsAnalysis: {
        ...DEFAULT_PROGRESS.needsAnalysis,
        ...(parsed.needsAnalysis ?? {}),
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: NetLabProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgress(): NetLabProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_PROGRESS;
}
