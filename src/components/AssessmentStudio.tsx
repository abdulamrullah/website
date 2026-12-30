import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CASE_STUDY_CHECKLIST,
  CP_ELEMENTS,
  PEER_ASSESSMENT_ITEMS,
  PROCESS_RUBRIC_ITEMS,
  PRODUCT_RUBRIC_ITEMS,
  SELF_ASSESSMENT_ITEMS,
} from '../data/cpFaseF';
import { ALL_QUIZ_QUESTIONS } from '../data/elementMaterials';
import type {
  AnecdotalRecord,
  CpElementId,
  NetLabProgress,
  PortfolioEntry,
} from '../types/tkj';

interface AssessmentStudioProps {
  progress: NetLabProgress;
  onUpdateProgress: (updater: (prev: NetLabProgress) => NetLabProgress) => void;
  onResetAll: () => void;
}

type AspectTab = 'pengetahuan' | 'sikap' | 'keterampilan';

function RubricScale({
  items,
  values,
  onChange,
}: {
  items: { id: string; label: string }[];
  values: Record<string, number>;
  onChange: (id: string, score: number) => void;
}) {
  const avg = useMemo(() => {
    const scores = items.map((i) => values[i.id] ?? 0).filter((n) => n > 0);
    if (!scores.length) return 0;
    return Math.round((scores.reduce((a, b) => a + b, 0) / (items.length * 4)) * 100);
  }, [items, values]);

  return (
    <div className="space-y-4">
      <div className="divide-y divide-[#E2E8F0]">
        {items.map((item) => {
          const val = values[item.id] ?? 3;
          return (
            <div key={item.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#334155] flex-1 leading-relaxed">{item.label}</p>
              <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label={item.label}>
                {[1, 2, 3, 4].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => onChange(item.id, score)}
                    className={`h-9 w-9 rounded-md border font-mono text-xs font-semibold cursor-pointer transition-colors ${
                      val === score
                        ? 'bg-[#0369A1] text-white border-[#0369A1]'
                        : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F6F8FA]'
                    }`}
                    title={`Skor ${score} dari 4`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs font-mono text-[#0369A1] tabular-nums">
        Capaian rata-rata rubrik: {avg}% (skala 1=Perlu Bimbingan, 2=Cukup, 3=Baik, 4=Sangat Baik)
      </p>
    </div>
  );
}

export function AssessmentStudio({
  progress,
  onUpdateProgress,
  onResetAll,
}: AssessmentStudioProps) {
  const [aspectTab, setAspectTab] = useState<AspectTab>('pengetahuan');
  const [quizFilter, setQuizFilter] = useState<'all' | CpElementId>('all');

  // Anecdotal record form
  const [anecName, setAnecName] = useState('');
  const [anecAspect, setAnecAspect] = useState<AnecdotalRecord['aspect']>('K3 & Disiplin');
  const [anecNote, setAnecNote] = useState('');

  // Portfolio form
  const [portTitle, setPortTitle] = useState('');
  const [portEl, setPortEl] = useState<CpElementId>(1);
  const [portSummary, setPortSummary] = useState('');
  const [portEvidence, setPortEvidence] = useState('');

  const filteredQuestions = useMemo(
    () =>
      quizFilter === 'all'
        ? ALL_QUIZ_QUESTIONS
        : ALL_QUIZ_QUESTIONS.filter((q) => q.elementId === quizFilter),
    [quizFilter]
  );

  const quizStats = useMemo(() => {
    const answered = filteredQuestions.filter(
      (q) => progress.quizAnswers[q.id] !== undefined
    ).length;
    const correct = filteredQuestions.filter(
      (q) => progress.quizAnswers[q.id] === q.correctIndex
    ).length;
    return {
      answered,
      correct,
      total: filteredQuestions.length,
      pct: filteredQuestions.length ? Math.round((correct / filteredQuestions.length) * 100) : 0,
    };
  }, [filteredQuestions, progress.quizAnswers]);

  const handleAnswer = (qId: string, idx: number) => {
    onUpdateProgress((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [qId]: idx },
    }));
  };

  const handleAddAnecdotal = () => {
    if (!anecName.trim() || !anecNote.trim()) return;
    const item: AnecdotalRecord = {
      id: `anec-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      studentName: anecName.trim(),
      aspect: anecAspect,
      note: anecNote.trim(),
    };
    onUpdateProgress((prev) => ({
      ...prev,
      anecdotalRecords: [item, ...prev.anecdotalRecords],
    }));
    setAnecName('');
    setAnecNote('');
  };

  const handleAddPortfolio = () => {
    if (!portTitle.trim() || !portSummary.trim()) return;
    const item: PortfolioEntry = {
      id: `port-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      elementId: portEl,
      title: portTitle.trim(),
      summary: portSummary.trim(),
      evidenceUrlOrNote: portEvidence.trim() || 'Dokumentasi lokal.',
      completed: true,
    };
    onUpdateProgress((prev) => ({
      ...prev,
      portfolio: [item, ...prev.portfolio],
    }));
    setPortTitle('');
    setPortSummary('');
    setPortEvidence('');
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#0369A1]">
            Instrumen Penilaian Resmi · 3 Aspek Kurikulum SMK
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Asesmen Pengetahuan, Sikap & Keterampilan
          </h1>
          <p className="text-sm text-[#475569] max-w-3xl">
            Rekap skor kuis diagnostik, penilaian diri & antar teman, catatan guru, rubrik proses K3, kualitas produk, dan portofolio tersimpan otomatis di browser.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#475569] hover:text-red-700 hover:border-red-300 min-h-[40px] cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Progres Lokal</span>
        </button>
      </div>

      {/* 3 Aspect Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
        {(
          [
            ['pengetahuan', '1. Pengetahuan (Tes & Non-Tes)'],
            ['sikap', '2. Sikap (Diri, Teman & Guru)'],
            ['keterampilan', '3. Keterampilan & Portofolio'],
          ] as [AspectTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setAspectTab(key)}
            className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px] ${
              aspectTab === key
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ================= PENGETAHUAN ================= */}
      {aspectTab === 'pengetahuan' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#0F172A]">
                Filter Soal per Elemen CP Fase F
              </p>
              <p className="font-mono text-xs text-[#475569] tabular-nums">
                Terjawab {quizStats.answered}/{quizStats.total} · Benar {quizStats.correct} · Skor {quizStats.pct}%
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={quizFilter === 'all' ? 'all' : String(quizFilter)}
                onChange={(e) =>
                  setQuizFilter(
                    e.target.value === 'all' ? 'all' : (Number(e.target.value) as CpElementId)
                  )
                }
                aria-label="Filter elemen soal kuis"
                className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium min-h-[40px]"
              >
                <option value="all">Semua 5 Elemen ({ALL_QUIZ_QUESTIONS.length} soal)</option>
                {CP_ELEMENTS.map((el) => (
                  <option key={el.id} value={el.id}>
                    Elemen {el.id}: {el.shortTitle}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  onUpdateProgress((prev) => ({ ...prev, quizAnswers: {} }))
                }
                className="rounded-md border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F6F8FA] min-h-[40px] cursor-pointer"
              >
                Ulangi Kuis
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuestions.map((q, qIdx) => {
              const selected = progress.quizAnswers[q.id];
              const isAnswered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;

              return (
                <article
                  key={q.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#64748B]">
                      Soal {qIdx + 1} · Elemen {q.elementId} · Tingkat {q.difficulty}
                    </p>
                    <h2 className="text-base font-semibold text-[#0F172A] leading-snug">
                      {q.question}
                    </h2>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const chosen = selected === idx;
                      const isRightOpt = idx === q.correctIndex;
                      let cls =
                        'border-[#E2E8F0] bg-[#F6F8FA] text-[#0F172A] hover:border-[#0369A1]';
                      if (isAnswered) {
                        if (isRightOpt) {
                          cls = 'border-[#047857] bg-[#ECFDF5] text-[#065F46] font-medium';
                        } else if (chosen && !isRightOpt) {
                          cls = 'border-red-400 bg-red-50 text-red-900';
                        } else {
                          cls = 'border-[#E2E8F0] bg-white text-[#64748B]';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(q.id, idx)}
                          className={`text-left rounded-lg border px-4 py-3 text-sm cursor-pointer transition-colors min-h-[44px] ${cls}`}
                        >
                          <span className="font-mono text-xs mr-2 opacity-75">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-xs leading-relaxed ${
                        isCorrect
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-red-200 bg-red-50 text-red-900'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <strong className="mr-1">
                          {isCorrect ? 'Jawaban Benar:' : 'Pembahasan:'}
                        </strong>
                        {q.explanation}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* Non-Tes Reflection */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Evaluasi Non-Tes: Refleksi & Peta Konsep Jaringan Sekolah
            </h2>
            <p className="text-xs text-[#475569]">
              Tuliskan ringkasan alur pemecahan masalah (dekomposisi → pola gangguan → langkah solusi) dari salah satu praktikum yang paling menantang.
            </p>
            <textarea
              rows={4}
              value={progress.nonTestReflection}
              onChange={(e) =>
                onUpdateProgress((prev) => ({ ...prev, nonTestReflection: e.target.value }))
              }
              placeholder="Contoh: Saat kabel FO menuju Lt.2 putus, saya memisahkan cek SFP dan kabel menggunakan VFL/OTDR..."
              className="w-full rounded-md border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A]"
            />
          </div>
        </div>
      )}

      {/* ================= SIKAP ================= */}
      {aspectTab === 'sikap' && (
        <div className="grid gap-6 lg:grid-cols-2 items-start">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Lembar Penilaian Diri Digital
            </h2>
            <RubricScale
              items={SELF_ASSESSMENT_ITEMS}
              values={progress.selfAssessment}
              onChange={(id, score) =>
                onUpdateProgress((prev) => ({
                  ...prev,
                  selfAssessment: { ...prev.selfAssessment, [id]: score },
                }))
              }
            />
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Rubrik Kerja Sama Tim (Antar Teman)
            </h2>
            <RubricScale
              items={PEER_ASSESSMENT_ITEMS}
              values={progress.peerAssessment}
              onChange={(id, score) =>
                onUpdateProgress((prev) => ({
                  ...prev,
                  peerAssessment: { ...prev.peerAssessment, [id]: score },
                }))
              }
            />
          </div>

          <div className="lg:col-span-2 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Catatan Kejadian Menonjol Guru (Anecdotal Record)
              </h2>
              <p className="text-xs text-[#475569]">
                Catat perilaku positif maupun hal yang memerlukan pembinaan selama praktik lab.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-12 items-end">
              <div className="md:col-span-3 space-y-1">
                <label htmlFor="anec-name" className="text-xs font-medium text-[#475569] block">
                  Nama Siswa / Kelompok
                </label>
                <input
                  id="anec-name"
                  type="text"
                  value={anecName}
                  onChange={(e) => setAnecName(e.target.value)}
                  placeholder="Mis. Budi / Kelompok 1"
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm min-h-[40px]"
                />
              </div>
              <div className="md:col-span-3 space-y-1">
                <label htmlFor="anec-aspect" className="text-xs font-medium text-[#475569] block">
                  Aspek Sikap
                </label>
                <select
                  id="anec-aspect"
                  value={anecAspect}
                  onChange={(e) => setAnecAspect(e.target.value as AnecdotalRecord['aspect'])}
                  className="w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm min-h-[40px]"
                >
                  <option value="K3 & Disiplin">K3 & Disiplin</option>
                  <option value="Kerja Sama">Kerja Sama</option>
                  <option value="Tanggung Jawab">Tanggung Jawab</option>
                  <option value="Berpikir Kritis">Berpikir Kritis</option>
                </select>
              </div>
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="anec-note" className="text-xs font-medium text-[#475569] block">
                  Catatan Kejadian
                </label>
                <input
                  id="anec-note"
                  type="text"
                  value={anecNote}
                  onChange={(e) => setAnecNote(e.target.value)}
                  placeholder="Ringkasan observasi guru..."
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm min-h-[40px]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleAddAnecdotal}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0369A1] px-4 py-2 text-sm font-medium text-white hover:bg-[#075985] min-h-[40px] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Simpan</span>
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {progress.anecdotalRecords.map((rec) => (
                <div key={rec.id} className="py-3 flex items-start justify-between gap-4">
                  <div className="space-y-0.5 text-sm">
                    <p className="font-semibold text-[#0F172A]">
                      {rec.studentName}{' '}
                      <span className="font-normal text-xs text-[#64748B]">
                        · {rec.aspect} · {rec.date}
                      </span>
                    </p>
                    <p className="text-xs text-[#334155] leading-relaxed">{rec.note}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus catatan"
                    onClick={() =>
                      onUpdateProgress((prev) => ({
                        ...prev,
                        anecdotalRecords: prev.anecdotalRecords.filter((r) => r.id !== rec.id),
                      }))
                    }
                    className="p-1.5 text-[#64748B] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= KETERAMPILAN ================= */}
      {aspectTab === 'keterampilan' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2 items-start">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Rubrik Proses Kerja & K3
              </h2>
              <RubricScale
                items={PROCESS_RUBRIC_ITEMS}
                values={progress.processRubric}
                onChange={(id, score) =>
                  onUpdateProgress((prev) => ({
                    ...prev,
                    processRubric: { ...prev.processRubric, [id]: score },
                  }))
                }
              />
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Rubrik Kualitas Produk & Dokumentasi
              </h2>
              <RubricScale
                items={PRODUCT_RUBRIC_ITEMS}
                values={progress.productRubric}
                onChange={(id, score) =>
                  onUpdateProgress((prev) => ({
                    ...prev,
                    productRubric: { ...prev.productRubric, [id]: score },
                  }))
                }
              />
            </div>
          </div>

          {/* Case study checklist */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Penyelesaian Studi Kasus: Lab Komputer Sekolah 2 Lantai
              </h2>
              <span className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
                {progress.caseStudyChecks.length}/{CASE_STUDY_CHECKLIST.length}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {CASE_STUDY_CHECKLIST.map((item) => {
                const checked = progress.caseStudyChecks.includes(item.id);
                return (
                  <label key={item.id} className="flex items-start gap-2.5 text-sm text-[#334155] cursor-pointer py-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onUpdateProgress((prev) => ({
                          ...prev,
                          caseStudyChecks: checked
                            ? prev.caseStudyChecks.filter((c) => c !== item.id)
                            : [...prev.caseStudyChecks, item.id],
                        }))
                      }
                      className="mt-1 h-4 w-4 accent-[#0369A1] shrink-0"
                    />
                    <span className={checked ? 'text-[#047857]' : ''}>{item.label}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Portfolio log */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Portofolio Laporan Lab Siswa
            </h2>
            <div className="grid gap-3 md:grid-cols-12 items-end">
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="port-title" className="text-xs font-medium text-[#475569] block">
                  Judul Laporan Praktik
                </label>
                <input
                  id="port-title"
                  type="text"
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="Mis. Uji Cable Tester & Splicing FO"
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm min-h-[40px]"
                />
              </div>
              <div className="md:col-span-2 space-y-1">
                <label htmlFor="port-el" className="text-xs font-medium text-[#475569] block">
                  Elemen CP
                </label>
                <select
                  id="port-el"
                  value={portEl}
                  onChange={(e) => setPortEl(Number(e.target.value) as CpElementId)}
                  className="w-full rounded-md border border-[#E2E8F0] bg-white px-2.5 py-2 text-sm min-h-[40px]"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>Elemen {n}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4 space-y-1">
                <label htmlFor="port-summary" className="text-xs font-medium text-[#475569] block">
                  Ringkasan Hasil
                </label>
                <input
                  id="port-summary"
                  type="text"
                  value={portSummary}
                  onChange={(e) => setPortSummary(e.target.value)}
                  placeholder="Apa yang berhasil dikonfigurasi/diuji?"
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm min-h-[40px]"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleAddPortfolio}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0369A1] px-4 py-2 text-sm font-medium text-white hover:bg-[#075985] min-h-[40px] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Tambah</span>
                </button>
              </div>
            </div>
            <input
              type="text"
              value={portEvidence}
              onChange={(e) => setPortEvidence(e.target.value)}
              placeholder="Catatan bukti / tautan dokumentasi (opsional)"
              className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-xs min-h-[38px]"
            />

            <div className="divide-y divide-[#E2E8F0]">
              {progress.portfolio.map((entry) => (
                <div key={entry.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {entry.title}{' '}
                      <span className="font-normal text-xs text-[#64748B]">
                        · Elemen {entry.elementId} · {entry.date}
                      </span>
                    </p>
                    <p className="text-xs text-[#334155] leading-relaxed">{entry.summary}</p>
                    <p className="text-xs text-[#64748B]">{entry.evidenceUrlOrNote}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus portofolio"
                    onClick={() =>
                      onUpdateProgress((prev) => ({
                        ...prev,
                        portfolio: prev.portfolio.filter((p) => p.id !== entry.id),
                      }))
                    }
                    className="p-1.5 text-[#64748B] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
