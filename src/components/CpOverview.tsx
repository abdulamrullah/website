import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Cable,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Network,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  CP_ELEMENTS,
  GRADUATE_DIMENSIONS,
  SKKNI_REFERENCES,
  SUBJECT_OBJECTIVES,
} from '../data/cpFaseF';
import { ALL_QUIZ_QUESTIONS, ELEMENT_MATERIALS } from '../data/elementMaterials';
import type { AppRoute, CpElementId, NetLabProgress } from '../types/tkj';

interface CpOverviewProps {
  progress: NetLabProgress;
  onNavigate: (route: AppRoute) => void;
  onToggleElementDone: (id: CpElementId) => void;
}

const ELEMENT_ICONS: Record<CpElementId, typeof Network> = {
  1: Network,
  2: Cable,
  3: ShieldCheck,
  4: Terminal,
  5: Server,
};

export function CpOverview({ progress, onNavigate, onToggleElementDone }: CpOverviewProps) {
  const [showSkkni, setShowSkkni] = useState(false);

  const completedCount = progress.completedElements.length;
  const completionPct = Math.round((completedCount / 5) * 100);
  const quizAnsweredCount = Object.keys(progress.quizAnswers).length;
  const quizCorrectCount = ALL_QUIZ_QUESTIONS.filter(
    (q) => progress.quizAnswers[q.id] === q.correctIndex
  ).length;
  const readCount = progress.readMaterialIds.length;

  return (
    <div className="space-y-14 pb-16">
      {/* Hero section */}
      <section className="grid gap-8 lg:grid-cols-12 items-stretch pt-2">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <p className="text-xs font-medium text-[#0369A1]">
            Capaian Pembelajaran Teknik Komputer dan Jaringan · Fase F SMK
          </p>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#0F172A] leading-[1.15]">
            Laboratorium Praktik Jaringan Komputer Interaktif
          </h1>
          <p className="text-base text-[#475569] leading-relaxed max-w-2xl">
            Pelajari seluruh 5 elemen CP Fase F melalui simulasi langsung: kalkulator CIDR & VLSM
            bitwise, pengkabelan RJ-45 & fiber optic, keamanan zona DMZ, konfigurasi VLAN/routing,
            layanan server, hingga terminal CLI yang terhubung ke topologi sekolah 2 lantai.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('element-1')}
              className="inline-flex items-center gap-2 rounded-md bg-[#0369A1] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#075985] transition-colors min-h-[44px] cursor-pointer"
            >
              <span>Mulai Elemen 1: VLSM</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('topology-cli')}
              className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] transition-colors min-h-[44px] cursor-pointer"
            >
              <Terminal className="h-4 w-4 text-[#0369A1]" />
              <span>Simulator Topologi & CLI</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569] pt-1">
            <span>Penyimpanan mandiri di browser (LocalStorage)</span>
            <span aria-hidden="true">·</span>
            <span>Selaras 11 rujukan SKKNI</span>
            <span aria-hidden="true">·</span>
            <span>Berpikir komputasional & PjBL/PBL</span>
          </div>
        </div>

        {/* Right visual summary panel (single elevation) */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Progres Belajar Lokal Anda
              </h2>
              <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
                {completionPct}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full bg-[#0369A1] transition-all duration-200"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-xs text-[#475569] tabular-nums">
              {completedCount} dari 5 elemen CP ditandai selesai
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-b border-[#E2E8F0] py-4">
            <div>
              <p className="text-xs text-[#475569]">Soal Objektif</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                {quizCorrectCount}/{ALL_QUIZ_QUESTIONS.length}
              </p>
              <p className="text-xs text-[#475569] tabular-nums">
                {quizAnsweredCount} soal dijawab
              </p>
            </div>
            <div>
              <p className="text-xs text-[#475569]">Materi Dibaca</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                {readCount}/{ELEMENT_MATERIALS.length}
              </p>
              <p className="text-xs text-[#475569] tabular-nums">
                {progress.portfolio.length} portofolio tersimpan
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0F172A]">
              Studi Kasus Utama Terintegrasi
            </p>
            <p className="text-sm text-[#475569] leading-relaxed">
              Jaringan Laboratorium Komputer Sekolah 2 Lantai dengan segmentasi VLAN 10 (Lab Lt.1),
              VLAN 11 (Lab Lt.2), VLAN 20 (Ruang Guru), VLAN 30 (Server Lokal), dan zona DMZ terpisah.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('assessment')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0369A1] hover:text-[#075985] cursor-pointer pt-1"
            >
              <span>Lihat asesmen pengetahuan, sikap & keterampilan</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 5 CP Elements Grid */}
      <section aria-labelledby="cp-elements-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 id="cp-elements-heading" className="text-2xl font-bold text-[#0F172A]">
              Peta 5 Elemen Resmi CP TKJ Fase F
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Pilih elemen untuk membuka ringkasan konsep, lab interaktif, studi kasus PBL, dan evaluasi.
            </p>
          </div>
          <p className="text-xs text-[#475569] whitespace-nowrap">
            Sistem Blok · Praktik Lab Sekolah
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CP_ELEMENTS.map((el) => {
            const Icon = ELEMENT_ICONS[el.id];
            const isDone = progress.completedElements.includes(el.id);

            return (
              <article
                key={el.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 hover:border-[#0369A1]/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 text-[#0369A1] shrink-0" />
                      <span className="text-xs font-medium text-[#475569]">
                        Elemen {el.id}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleElementDone(el.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        isDone ? 'text-[#047857]' : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                      title={isDone ? 'Batalkan tanda selesai' : 'Tandai elemen selesai'}
                    >
                      {isDone ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4 shrink-0" />
                          <span>Belum</span>
                        </>
                      )}
                    </button>
                  </div>

                  <h3 className="text-lg font-semibold text-[#0F172A] leading-snug">
                    {el.shortTitle}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {el.capaian}
                  </p>
                  <p className="text-xs text-[#64748B] leading-relaxed pt-1">
                    {el.scope.join(' · ')}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-xs text-[#475569]">
                    Rujukan SKKNI [{el.skkniIds.join(', ')}]
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(el.route)}
                    className="inline-flex items-center gap-1 text-sm font-medium text-[#0369A1] hover:text-[#075985] cursor-pointer whitespace-nowrap"
                  >
                    <span>Buka Lab</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}

          {/* 6th slot: Integrated Simulator card */}
          <article className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#0B1220] p-6 text-white">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-sky-300">
                <Terminal className="h-4 w-4" />
                <span>Lab Terpadu · Lintas Elemen</span>
              </div>
              <h3 className="text-lg font-semibold text-white leading-snug">
                Simulator Topologi SVG & Terminal CLI
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Klik perangkat untuk melihat IP, MAC, dan VLAN. Putuskan kabel backbone atau akses,
                lalu buktikan dampaknya secara langsung lewat perintah{' '}
                <code className="font-mono text-sky-300">ping</code>,{' '}
                <code className="font-mono text-sky-300">tracert</code>, dan{' '}
                <code className="font-mono text-sky-300">arp -a</code>.
              </p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="font-mono text-xs text-slate-400">9 node · 8 tautan</span>
              <button
                type="button"
                onClick={() => onNavigate('topology-cli')}
                className="inline-flex items-center gap-1 text-sm font-medium text-sky-300 hover:text-sky-200 cursor-pointer whitespace-nowrap"
              >
                <span>Jalankan CLI</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* 7 Subject Objectives & 8 Graduate Dimensions */}
      <section className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl font-bold text-[#0F172A]">
            7 Tujuan Mata Pelajaran (Hard & Soft Skills)
          </h2>
          <ol className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
            {SUBJECT_OBJECTIVES.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3.5 px-5 py-3.5 text-sm text-[#0F172A]">
                <span className="font-mono text-xs font-semibold text-[#0369A1] pt-0.5 tabular-nums w-5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="leading-relaxed text-[#334155]">{obj}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-xl font-bold text-[#0F172A]">
            8 Dimensi Profil Lulusan
          </h2>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5">
            {GRADUATE_DIMENSIONS.map((dim) => (
              <div key={dim.title} className="space-y-1">
                <h3 className="text-sm font-semibold text-[#0F172A]">{dim.title}</h3>
                <p className="text-xs text-[#475569] leading-relaxed">{dim.focus}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setShowSkkni((s) => !s)}
              className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-[#F6F8FA] transition-colors cursor-pointer min-h-[48px]"
            >
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-[#0369A1]" />
                <span className="text-sm font-semibold text-[#0F172A]">
                  11 Rujukan SKKNI & Peta Okupasi Nasional
                </span>
              </div>
              {showSkkni ? (
                <ChevronUp className="h-4 w-4 text-[#475569]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#475569]" />
              )}
            </button>
            {showSkkni && (
              <div className="border-t border-[#E2E8F0] divide-y divide-[#E2E8F0] max-h-80 overflow-y-auto thin-scroll">
                {SKKNI_REFERENCES.map((ref) => (
                  <div key={ref.id} className="px-5 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <span className="text-[#0F172A] font-medium">
                      [{ref.id}] {ref.title}
                    </span>
                    <span className="text-[#475569] shrink-0">{ref.regulation}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
