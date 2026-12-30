import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  RotateCcw,
} from 'lucide-react';
import { getMaterialsByElement, getQuizByElement } from '../data/elementMaterials';
import type { CpElementId } from '../types/tkj';

interface ElementMaterialsViewProps {
  elementId: CpElementId;
  readMaterialIds: string[];
  onToggleRead: (materialId: string) => void;
}

export function ElementMaterialsView({
  elementId,
  readMaterialIds,
  onToggleRead,
}: ElementMaterialsViewProps) {
  const sections = useMemo(() => getMaterialsByElement(elementId), [elementId]);
  const [activeId, setActiveId] = useState<string>(() => sections[0]?.id ?? '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ensure valid active section when switching elements
  const activeSection =
    sections.find((s) => s.id === activeId) ?? sections[0];
  const readCount = sections.filter((s) => readMaterialIds.includes(s.id)).length;
  const pct = sections.length ? Math.round((readCount / sections.length) * 100) : 0;

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (!activeSection) return null;
  const isRead = readMaterialIds.includes(activeSection.id);

  return (
    <div className="space-y-6">
      {/* Progress & chapter selector */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
            <BookOpen className="h-4 w-4 text-[#0369A1]" />
            <span>Materi Lengkap Elemen {elementId} ({sections.length} Topik)</span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#0369A1] tabular-nums">
            {readCount}/{sections.length} dibaca ({pct}%)
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
          <div
            className="h-full bg-[#0369A1] transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((sec) => {
            const selected = sec.id === activeSection.id;
            const done = readMaterialIds.includes(sec.id);
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveId(sec.id)}
                className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-h-[44px] ${
                  selected
                    ? 'border-[#0369A1] bg-[#F0F9FF] text-[#0369A1]'
                    : 'border-[#E2E8F0] bg-[#F6F8FA] text-[#0F172A] hover:border-[#94A3B8]'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-[#047857]" />
                  ) : (
                    <Circle className="h-4 w-4 text-[#94A3B8]" />
                  )}
                </span>
                <span className="text-xs leading-snug">
                  <strong className="font-mono mr-1">{sec.chapter}</strong>
                  <span className="font-medium">{sec.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Chapter Reader */}
      <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div className="space-y-1">
            <p className="font-mono text-xs font-medium text-[#0369A1]">
              Subbab {activeSection.chapter} · Elemen {elementId} CP TKJ Fase F
            </p>
            <h2 className="text-xl font-bold text-[#0F172A] leading-snug">
              {activeSection.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onToggleRead(activeSection.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer transition-colors ${
              isRead
                ? 'border-[#047857] bg-[#ECFDF5] text-[#047857]'
                : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F6F8FA]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{isRead ? 'Sudah Dibaca' : 'Tandai Sudah Dibaca'}</span>
          </button>
        </div>

        <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed max-w-4xl">
          {activeSection.summary}
        </p>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[#0F172A]">Poin Kunci Konsep</h3>
          <ul className="list-disc pl-5 space-y-2 text-sm text-[#334155] leading-relaxed max-w-4xl">
            {activeSection.keyPoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        </div>

        {activeSection.formula && (
          <div className="rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-4 py-3 font-mono text-xs sm:text-sm text-[#075985] overflow-x-auto thin-scroll">
            {activeSection.formula}
          </div>
        )}

        {activeSection.table && (
          <div className="overflow-x-auto thin-scroll rounded-lg border border-[#E2E8F0]">
            <table className="w-full text-left text-xs border-collapse min-w-[540px]">
              <thead className="bg-[#F6F8FA]">
                <tr className="border-b border-[#E2E8F0] text-[#475569]">
                  {activeSection.table.headers.map((h) => (
                    <th key={h} className="py-2.5 px-3.5 font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {activeSection.table.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#F6F8FA]/60">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-3.5 leading-relaxed ${
                          cIdx === 0
                            ? 'font-medium text-[#0F172A]'
                            : 'text-[#334155]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeSection.codeExample && (
          <div className="rounded-lg bg-[#0B1220] overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-2.5">
              <span className="font-mono text-xs text-sky-300">
                {activeSection.codeExample.label}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(activeSection.id, activeSection.codeExample!.code)}
                className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer min-h-[28px]"
              >
                {copiedId === activeSection.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Salin</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 font-mono text-xs text-slate-200 leading-relaxed overflow-x-auto terminal-scroll">
              {activeSection.codeExample.code}
            </pre>
          </div>
        )}

        <div className="rounded-lg bg-[#F6F8FA] border border-[#E2E8F0] px-4 py-3 text-xs text-[#334155] leading-relaxed">
          <strong className="text-[#0F172A]">Catatan Praktik Lab:</strong> {activeSection.labTip}
        </div>
      </article>
    </div>
  );
}

interface ElementObjectiveQuizProps {
  elementId: CpElementId;
  quizAnswers: Record<string, number>;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onResetElementQuiz: (questionIds: string[]) => void;
}

export function ElementObjectiveQuiz({
  elementId,
  quizAnswers,
  onSelectAnswer,
  onResetElementQuiz,
}: ElementObjectiveQuizProps) {
  const questions = useMemo(() => getQuizByElement(elementId), [elementId]);
  const [filter, setFilter] = useState<'all' | 'unanswered' | 'wrong'>('all');

  const stats = useMemo(() => {
    const answered = questions.filter((q) => quizAnswers[q.id] !== undefined).length;
    const correct = questions.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const wrong = answered - correct;
    return {
      total: questions.length,
      answered,
      correct,
      wrong,
      scorePct: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    };
  }, [questions, quizAnswers]);

  const visibleQuestions = useMemo(() => {
    if (filter === 'unanswered') {
      return questions.filter((q) => quizAnswers[q.id] === undefined);
    }
    if (filter === 'wrong') {
      return questions.filter(
        (q) => quizAnswers[q.id] !== undefined && quizAnswers[q.id] !== q.correctIndex
      );
    }
    return questions;
  }, [questions, quizAnswers, filter]);

  return (
    <div className="space-y-5">
      {/* Quiz stats bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[#0F172A]">
            Latihan Soal Objektif — Elemen {elementId} ({stats.total} Soal Pilihan Ganda)
          </h2>
          <p className="font-mono text-xs text-[#475569] tabular-nums">
            Terjawab {stats.answered}/{stats.total} · Benar {stats.correct} · Salah {stats.wrong} · Skor {stats.scorePct}%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-lg bg-[#E2E8F0]/60 p-1">
            {(
              [
                ['all', `Semua (${stats.total})`],
                ['unanswered', `Belum (${stats.total - stats.answered})`],
                ['wrong', `Salah (${stats.wrong})`],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer min-h-[34px] whitespace-nowrap ${
                  filter === k
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onResetElementQuiz(questions.map((q) => q.id))}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F6F8FA] min-h-[36px] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulangi Elemen Ini</span>
          </button>
        </div>
      </div>

      {visibleQuestions.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#475569]">
          Tidak ada soal pada filter ini.
        </div>
      ) : (
        <div className="space-y-4">
          {visibleQuestions.map((q) => {
            const globalNo = questions.findIndex((item) => item.id === q.id) + 1;
            const selected = quizAnswers[q.id];
            const isAnswered = selected !== undefined;
            const isCorrect = selected === q.correctIndex;

            return (
              <article
                key={q.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-[#64748B]">
                    Soal {globalNo} dari {stats.total} · Tingkat {q.difficulty}
                  </p>
                  <h3 className="text-base font-semibold text-[#0F172A] leading-snug">
                    {q.question}
                  </h3>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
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
                        onClick={() => onSelectAnswer(q.id, idx)}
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
      )}
    </div>
  );
}
