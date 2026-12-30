import { useCallback, useEffect, useState } from 'react';
import { AssessmentStudio } from './components/AssessmentStudio';
import { CableFiberLab } from './components/CableFiberLab';
import { CpOverview } from './components/CpOverview';
import { Navbar } from './components/Navbar';
import { ReferenceLibrary } from './components/ReferenceLibrary';
import { SecurityServerLab } from './components/SecurityServerLab';
import { SubnetVlsmLab } from './components/SubnetVlsmLab';
import { TopologyCliLab } from './components/TopologyCliLab';
import { CP_ELEMENTS } from './data/cpFaseF';
import { loadProgress, resetProgress, saveProgress } from './lib/storage';
import type { AppRoute, CableMode, CpElementId, NetLabProgress } from './types/tkj';

const ELEMENT_ROUTES: AppRoute[] = [
  'element-1',
  'element-2',
  'element-3',
  'element-4',
  'element-5',
];

export default function App() {
  const [route, setRoute] = useState<AppRoute>('overview');
  const [progress, setProgress] = useState<NetLabProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const toggleElementDone = useCallback((id: CpElementId) => {
    setProgress((prev) => ({
      ...prev,
      completedElements: prev.completedElements.includes(id)
        ? prev.completedElements.filter((el) => el !== id)
        : [...prev.completedElements, id].sort((a, b) => a - b),
    }));
  }, []);

  const handleRj45Passed = useCallback((mode: CableMode) => {
    setProgress((prev) => ({
      ...prev,
      rj45Completed: { ...prev.rj45Completed, [mode]: true },
    }));
  }, []);

  const handleToggleFiberStep = useCallback((stepId: string) => {
    setProgress((prev) => ({
      ...prev,
      fiberStepsChecked: prev.fiberStepsChecked.includes(stepId)
        ? prev.fiberStepsChecked.filter((s) => s !== stepId)
        : [...prev.fiberStepsChecked, stepId],
    }));
  }, []);

  const handleToggleHardening = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      hardeningChecked: prev.hardeningChecked.includes(id)
        ? prev.hardeningChecked.filter((h) => h !== id)
        : [...prev.hardeningChecked, id],
    }));
  }, []);

  const handleToggleReadMaterial = useCallback((materialId: string) => {
    setProgress((prev) => ({
      ...prev,
      readMaterialIds: prev.readMaterialIds.includes(materialId)
        ? prev.readMaterialIds.filter((m) => m !== materialId)
        : [...prev.readMaterialIds, materialId],
    }));
  }, []);

  const handleSelectQuizAnswer = useCallback((qId: string, optionIdx: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: { ...prev.quizAnswers, [qId]: optionIdx },
    }));
  }, []);

  const handleResetElementQuiz = useCallback((questionIds: string[]) => {
    setProgress((prev) => {
      const next = { ...prev.quizAnswers };
      for (const id of questionIds) {
        delete next[id];
      }
      return { ...prev, quizAnswers: next };
    });
  }, []);

  const handleResetAll = useCallback(() => {
    const fresh = resetProgress();
    setProgress(fresh);
  }, []);

  const isElementRoute = ELEMENT_ROUTES.includes(route);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FA] text-[#0F172A]">
      <Navbar activeRoute={route} onNavigate={setRoute} />

      {/* Secondary element switcher strip when inside Materi CP */}
      {isElementRoute && (
        <div className="border-b border-[#E2E8F0] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 overflow-x-auto thin-scroll">
            <div className="flex items-center gap-1.5 min-w-max" role="navigation" aria-label="Pilih Elemen CP">
              {CP_ELEMENTS.map((el) => {
                const active = route === el.route;
                const done = progress.completedElements.includes(el.id);
                return (
                  <button
                    key={el.id}
                    type="button"
                    onClick={() => setRoute(el.route)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors min-h-[36px] ${
                      active
                        ? 'bg-[#0369A1] text-white'
                        : 'text-[#475569] hover:bg-[#F6F8FA] hover:text-[#0F172A]'
                    }`}
                  >
                    {el.id}. {el.shortTitle}
                    {done ? ' ✓' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 pt-8">
        {route === 'overview' && (
          <CpOverview
            progress={progress}
            onNavigate={setRoute}
            onToggleElementDone={toggleElementDone}
          />
        )}

        {route === 'element-1' && (
          <SubnetVlsmLab
            needsAnalysis={progress.needsAnalysis}
            onUpdateNeeds={(needsAnalysis) =>
              setProgress((prev) => ({ ...prev, needsAnalysis }))
            }
            readMaterialIds={progress.readMaterialIds}
            onToggleReadMaterial={handleToggleReadMaterial}
            quizAnswers={progress.quizAnswers}
            onSelectQuizAnswer={handleSelectQuizAnswer}
            onResetElementQuiz={handleResetElementQuiz}
            isCompleted={progress.completedElements.includes(1)}
            onToggleCompleted={() => toggleElementDone(1)}
          />
        )}

        {route === 'element-2' && (
          <CableFiberLab
            rj45Completed={progress.rj45Completed}
            onRj45Passed={handleRj45Passed}
            fiberStepsChecked={progress.fiberStepsChecked}
            onToggleFiberStep={handleToggleFiberStep}
            readMaterialIds={progress.readMaterialIds}
            onToggleReadMaterial={handleToggleReadMaterial}
            quizAnswers={progress.quizAnswers}
            onSelectQuizAnswer={handleSelectQuizAnswer}
            onResetElementQuiz={handleResetElementQuiz}
            isCompleted={progress.completedElements.includes(2)}
            onToggleCompleted={() => toggleElementDone(2)}
          />
        )}

        {route === 'element-3' && (
          <SecurityServerLab
            elementId={3}
            hardeningChecked={progress.hardeningChecked}
            onToggleHardening={handleToggleHardening}
            readMaterialIds={progress.readMaterialIds}
            onToggleReadMaterial={handleToggleReadMaterial}
            quizAnswers={progress.quizAnswers}
            onSelectQuizAnswer={handleSelectQuizAnswer}
            onResetElementQuiz={handleResetElementQuiz}
            isCompleted={progress.completedElements.includes(3)}
            onToggleCompleted={() => toggleElementDone(3)}
          />
        )}

        {route === 'element-4' && (
          <SecurityServerLab
            elementId={4}
            hardeningChecked={progress.hardeningChecked}
            onToggleHardening={handleToggleHardening}
            readMaterialIds={progress.readMaterialIds}
            onToggleReadMaterial={handleToggleReadMaterial}
            quizAnswers={progress.quizAnswers}
            onSelectQuizAnswer={handleSelectQuizAnswer}
            onResetElementQuiz={handleResetElementQuiz}
            isCompleted={progress.completedElements.includes(4)}
            onToggleCompleted={() => toggleElementDone(4)}
          />
        )}

        {route === 'element-5' && (
          <SecurityServerLab
            elementId={5}
            hardeningChecked={progress.hardeningChecked}
            onToggleHardening={handleToggleHardening}
            readMaterialIds={progress.readMaterialIds}
            onToggleReadMaterial={handleToggleReadMaterial}
            quizAnswers={progress.quizAnswers}
            onSelectQuizAnswer={handleSelectQuizAnswer}
            onResetElementQuiz={handleResetElementQuiz}
            isCompleted={progress.completedElements.includes(5)}
            onToggleCompleted={() => toggleElementDone(5)}
          />
        )}

        {route === 'topology-cli' && <TopologyCliLab />}
        {route === 'reference' && <ReferenceLibrary />}
        {route === 'assessment' && (
          <AssessmentStudio
            progress={progress}
            onUpdateProgress={setProgress}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>NetLab TJKT · Media Pembelajaran Praktik Teknik Komputer dan Jaringan Fase F SMK</span>
          <span>Data progres tersimpan lokal di perangkat Anda (LocalStorage)</span>
        </div>
      </footer>
    </div>
  );
}
