import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Wifi,
} from 'lucide-react';
import {
  CP_ELEMENTS,
  FIBER_CATALOG,
  FIBER_REPAIR_STEPS,
  T568_SEQUENCES,
  WIFI_STANDARDS,
  WIRE_COLORS,
} from '../data/cpFaseF';
import {
  ElementMaterialsView,
  ElementObjectiveQuiz,
} from './ElementMaterialPanel';
import type { CableMode, FiberItem, WireColorId } from '../types/tkj';

interface CableFiberLabProps {
  rj45Completed: { straight: boolean; crossover: boolean };
  onRj45Passed: (mode: CableMode) => void;
  fiberStepsChecked: string[];
  onToggleFiberStep: (stepId: string) => void;
  readMaterialIds: string[];
  onToggleReadMaterial: (id: string) => void;
  quizAnswers: Record<string, number>;
  onSelectQuizAnswer: (qId: string, optionIdx: number) => void;
  onResetElementQuiz: (questionIds: string[]) => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
}

type CableTab = 'materi' | 'rj45' | 'fiber' | 'wifi' | 'pbl' | 'quiz';

const ALL_WIRE_IDS = Object.keys(WIRE_COLORS) as WireColorId[];

function WireSwatch({ id }: { id: WireColorId }) {
  const c = WIRE_COLORS[id];
  return (
    <span
      className="inline-block h-4 w-4 rounded-xs border border-slate-300 shrink-0"
      style={
        c.stripeHex
          ? {
              backgroundImage: `repeating-linear-gradient(45deg, ${c.primaryHex}, ${c.primaryHex} 3px, ${c.stripeHex} 3px, ${c.stripeHex} 6px)`,
            }
          : { backgroundColor: c.primaryHex }
      }
      aria-hidden="true"
    />
  );
}

export function CableFiberLab({
  rj45Completed,
  onRj45Passed,
  fiberStepsChecked,
  onToggleFiberStep,
  readMaterialIds,
  onToggleReadMaterial,
  quizAnswers,
  onSelectQuizAnswer,
  onResetElementQuiz,
  isCompleted,
  onToggleCompleted,
}: CableFiberLabProps) {
  const elementInfo = CP_ELEMENTS[1];
  const [tab, setTab] = useState<CableTab>('materi');

  // RJ-45 state
  const [mode, setMode] = useState<CableMode>('straight');
  const [endA, setEndA] = useState<WireColorId[]>([...T568_SEQUENCES.T568B]);
  const [endB, setEndB] = useState<WireColorId[]>([
    'white-orange',
    'orange',
    'green',
    'blue',
    'white-blue',
    'white-green',
    'white-brown',
    'brown',
  ]);
  const [testResult, setTestResult] = useState<{ passed: boolean; pins: boolean[] } | null>(null);

  // Fiber filter state
  const [fiberFilter, setFiberFilter] = useState<'semua' | FiberItem['category']>('semua');

  // Wi-Fi calculator state
  const [wifiBand, setWifiBand] = useState<'2.4' | '5' | '6'>('5');
  const [distanceM, setDistanceM] = useState(12);
  const [wallCount, setWallCount] = useState(1);

  const expectedA = T568_SEQUENCES.T568B;
  const expectedB = mode === 'straight' ? T568_SEQUENCES.T568B : T568_SEQUENCES.T568A;

  const runCableTester = () => {
    const pins = Array.from({ length: 8 }, (_, idx) => endA[idx] === expectedA[idx] && endB[idx] === expectedB[idx]);
    const passed = pins.every(Boolean);
    setTestResult({ passed, pins });
    if (passed) onRj45Passed(mode);
  };

  const applyCorrectSolution = () => {
    setEndA([...expectedA]);
    setEndB([...expectedB]);
    setTestResult(null);
  };

  const filteredFiber = useMemo(
    () =>
      fiberFilter === 'semua'
        ? FIBER_CATALOG
        : FIBER_CATALOG.filter((item) => item.category === fiberFilter),
    [fiberFilter]
  );

  // Educational indoor Wi-Fi signal attenuation calculation (Tx power 20 dBm)
  const wifiMetrics = useMemo(() => {
    const freqGhz = wifiBand === '2.4' ? 2.4 : wifiBand === '5' ? 5.2 : 6.0;
    const fspl = 20 * Math.log10(Math.max(1, distanceM)) + 20 * Math.log10(freqGhz) + 32.44;
    const wallLossPerWall = wifiBand === '2.4' ? 4 : wifiBand === '5' ? 7 : 9;
    const totalWallLoss = wallCount * wallLossPerWall;
    const rssi = Math.round(20 - (fspl + totalWallLoss));
    const quality =
      rssi >= -55
        ? 'Sangat Baik'
        : rssi >= -67
        ? 'Stabil (VoIP & Ujian CBT)'
        : rssi >= -75
        ? 'Cukup (Cenderung Melambat)'
        : 'Lemah (Perlu Tambah AP)';
    const estPct = Math.max(8, Math.min(100, Math.round(((rssi + 95) / 55) * 100)));
    return { rssi, quality, fspl: Math.round(fspl), totalWallLoss, estPct };
  }, [wifiBand, distanceM, wallCount]);

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#0369A1]">
            Elemen 2 CP TKJ Fase F · Twisted Pair, Fiber Optic & Nirkabel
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
        {(
          [
            ['materi', 'Materi Lengkap'],
            ['rj45', 'Simulator RJ-45'],
            ['fiber', 'Fiber Optic & Perbaikan'],
            ['wifi', 'Kalkulator Wi-Fi'],
            ['pbl', 'Studi Kasus & Konsep'],
            ['quiz', 'Latihan Soal Objektif'],
          ] as [CableTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer transition-colors min-h-[40px] ${
              tab === key
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB: MATERI LENGKAP */}
      {tab === 'materi' && (
        <ElementMaterialsView
          elementId={2}
          readMaterialIds={readMaterialIds}
          onToggleRead={onToggleReadMaterial}
        />
      )}

      {/* TAB 1: RJ-45 SIMULATOR */}
      {tab === 'rj45' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('straight');
                    setTestResult(null);
                  }}
                  className={`rounded-md px-4 py-2 text-sm font-medium border min-h-[40px] cursor-pointer ${
                    mode === 'straight'
                      ? 'bg-[#0369A1] text-white border-[#0369A1]'
                      : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F6F8FA]'
                  }`}
                >
                  Straight-Through (T568B–T568B)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('crossover');
                    setTestResult(null);
                  }}
                  className={`rounded-md px-4 py-2 text-sm font-medium border min-h-[40px] cursor-pointer ${
                    mode === 'crossover'
                      ? 'bg-[#0369A1] text-white border-[#0369A1]'
                      : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:bg-[#F6F8FA]'
                  }`}
                >
                  Cross-Over (T568B–T568A)
                </button>
              </div>
              <div className="text-xs text-[#475569] flex items-center gap-3">
                <span>
                  Lulus Straight: {rj45Completed.straight ? 'Ya' : 'Belum'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Lulus Cross: {rj45Completed.crossover ? 'Ya' : 'Belum'}
                </span>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {(
                [
                  ['Ujung A (Standar T568B)', endA, setEndA],
                  [
                    mode === 'straight'
                      ? 'Ujung B (Standar T568B)'
                      : 'Ujung B (Standar T568A)',
                    endB,
                    setEndB,
                  ],
                ] as [string, WireColorId[], React.Dispatch<React.SetStateAction<WireColorId[]>>][]
              ).map(([title, pins, setter]) => (
                <div key={title} className="space-y-3">
                  <h2 className="text-sm font-semibold text-[#0F172A]">{title}</h2>
                  <div className="space-y-2">
                    {pins.map((wireId, idx) => {
                      const pinStatus = testResult ? testResult.pins[idx] : null;
                      return (
                        <div
                          key={idx}
                          className="flex items-center gap-3 rounded-md border border-[#E2E8F0] bg-[#F6F8FA] px-3 py-2"
                        >
                          <span className="font-mono text-xs font-semibold text-[#0F172A] w-11 shrink-0">
                            Pin {idx + 1}
                          </span>
                          <WireSwatch id={wireId} />
                          <select
                            aria-label={`${title} Pin ${idx + 1}`}
                            value={wireId}
                            onChange={(e) => {
                              const next = [...pins];
                              next[idx] = e.target.value as WireColorId;
                              setter(next);
                              setTestResult(null);
                            }}
                            className="flex-1 rounded border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-sm text-[#0F172A] min-h-[38px]"
                          >
                            {ALL_WIRE_IDS.map((opt) => (
                              <option key={opt} value={opt}>
                                {WIRE_COLORS[opt].label}
                              </option>
                            ))}
                          </select>
                          {pinStatus !== null && (
                            <span
                              className={`text-xs font-medium shrink-0 inline-flex items-center gap-1 ${
                                pinStatus ? 'text-[#047857]' : 'text-red-700'
                              }`}
                            >
                              {pinStatus ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>OK</span>
                                </>
                              ) : (
                                <>
                                  <AlertCircle className="h-3.5 w-3.5" />
                                  <span>Salah</span>
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-5">
              <button
                type="button"
                onClick={runCableTester}
                className="inline-flex items-center gap-2 rounded-md bg-[#0369A1] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#075985] min-h-[44px] cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Uji dengan Cable Tester</span>
              </button>
              <button
                type="button"
                onClick={applyCorrectSolution}
                className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F6F8FA] min-h-[44px] cursor-pointer"
              >
                <span>Susun Urutan Standar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEndB([...T568_SEQUENCES.T568B].reverse());
                  setTestResult(null);
                }}
                className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] hover:bg-[#F6F8FA] min-h-[44px] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Acak Ujung B</span>
              </button>
            </div>

            {testResult && (
              <div
                className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${
                  testResult.passed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                {testResult.passed ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                )}
                <span>
                  {testResult.passed
                    ? `Lulus Uji! Seluruh 8 pin ${mode === 'straight' ? 'Straight-Through (T568B–T568B)' : 'Cross-Over (T568B–T568A)'} tepat.`
                    : `Terdapat ${testResult.pins.filter((p) => !p).length} pin belum sesuai urutan standar. Periksa baris bertanda "Salah" lalu uji kembali.`}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FIBER OPTIC */}
      {tab === 'fiber' && (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                Katalog Jenis Kabel, Alat Kerja & Konektor Fiber Optic
              </h2>
              <div className="flex gap-1 rounded-lg bg-[#E2E8F0]/60 p-1">
                {(['semua', 'kabel', 'alat', 'konektor'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFiberFilter(cat)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize min-h-[36px] cursor-pointer ${
                      fiberFilter === cat
                        ? 'bg-white text-[#0F172A] shadow-xs'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredFiber.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#0369A1] capitalize">
                      {item.category}
                    </p>
                    <h3 className="text-base font-semibold text-[#0F172A]">{item.name}</h3>
                    <p className="font-mono text-xs text-[#475569]">{item.spec}</p>
                    <p className="text-sm text-[#334155] leading-relaxed pt-1">
                      {item.function}
                    </p>
                  </div>
                  <p className="text-xs text-[#64748B] border-t border-[#E2E8F0] pt-2.5">
                    Catatan Lab: {item.tip}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Interactive repair checklist */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Panduan Sambungan & Perbaikan Fiber Optic (SKKNI 101/2018 & K3)
                </h2>
                <p className="text-sm text-[#475569]">
                  Centang setiap tahap praktik yang telah Anda pahami atau lakukan di lab.
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
                {fiberStepsChecked.length}/{FIBER_REPAIR_STEPS.length} tahap
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {FIBER_REPAIR_STEPS.map((st) => {
                const checked = fiberStepsChecked.includes(st.id);
                return (
                  <label
                    key={st.id}
                    className="flex items-start gap-3.5 py-3.5 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleFiberStep(st.id)}
                      className="mt-1 h-4 w-4 accent-[#0369A1] cursor-pointer"
                    />
                    <div className="space-y-1">
                      <p className={`text-sm font-semibold ${checked ? 'text-[#047857]' : 'text-[#0F172A]'}`}>
                        {st.step}. {st.title}
                      </p>
                      <p className="text-sm text-[#334155] leading-relaxed">{st.detail}</p>
                      <p className="text-xs text-[#64748B]">K3: {st.k3Note}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: WI-FI CALCULATOR */}
      {tab === 'wifi' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#0F172A] flex items-center gap-2">
              <Wifi className="h-5 w-5 text-[#0369A1]" />
              <span>Estimator Cakupan & Redaman Wi-Fi</span>
            </h2>

            <div className="space-y-2">
              <span className="text-sm font-medium text-[#0F172A] block">Pita Frekuensi</span>
              <div className="grid grid-cols-3 gap-2">
                {(['2.4', '5', '6'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setWifiBand(b)}
                    className={`rounded-md border px-3 py-2 text-sm font-mono font-medium min-h-[40px] cursor-pointer ${
                      wifiBand === b
                        ? 'bg-[#0369A1] text-white border-[#0369A1]'
                        : 'bg-white text-[#0F172A] border-[#E2E8F0]'
                    }`}
                  >
                    {b} GHz
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wifi-dist" className="flex justify-between text-sm font-medium text-[#0F172A]">
                <span>Jarak dari Access Point</span>
                <span className="font-mono text-[#0369A1] tabular-nums">{distanceM} meter</span>
              </label>
              <input
                id="wifi-dist"
                type="range"
                min={2}
                max={45}
                value={distanceM}
                onChange={(e) => setDistanceM(Number(e.target.value))}
                className="w-full accent-[#0369A1] h-10 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wifi-walls" className="flex justify-between text-sm font-medium text-[#0F172A]">
                <span>Jumlah Dinding Beton / Partisi</span>
                <span className="font-mono text-[#0369A1] tabular-nums">{wallCount} dinding</span>
              </label>
              <input
                id="wifi-walls"
                type="range"
                min={0}
                max={5}
                value={wallCount}
                onChange={(e) => setWallCount(Number(e.target.value))}
                className="w-full accent-[#0369A1] h-10 cursor-pointer"
              />
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-[#475569]">Estimasi Sinyal (RSSI)</p>
                  <p className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                    {wifiMetrics.rssi} dBm
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#0369A1]">
                  {wifiMetrics.quality}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className={`h-full transition-all duration-200 ${
                    wifiMetrics.rssi >= -67
                      ? 'bg-[#0369A1]'
                      : wifiMetrics.rssi >= -75
                      ? 'bg-amber-500'
                      : 'bg-red-600'
                  }`}
                  style={{ width: `${wifiMetrics.estPct}%` }}
                />
              </div>
              <p className="text-xs text-[#475569] font-mono tabular-nums">
                FSPL ≈ {wifiMetrics.fspl} dB · Redaman dinding ≈ {wifiMetrics.totalWallLoss} dB (Tx 20 dBm)
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Perbandingan Standar Jaringan Nirkabel IEEE 802.11
            </h2>
            <div className="overflow-x-auto thin-scroll">
              <table className="w-full text-left text-xs border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#475569]">
                    <th className="py-2.5 pr-3 font-medium">Generasi / IEEE</th>
                    <th className="py-2.5 px-2 font-medium">Pita</th>
                    <th className="py-2.5 px-2 font-medium">Laju Maks.</th>
                    <th className="py-2.5 px-2 font-medium">Lebar Kanal</th>
                    <th className="py-2.5 pl-2 font-medium">Catatan Lab</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {WIFI_STANDARDS.map((w) => (
                    <tr key={w.id}>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#0F172A]">{w.genName}</div>
                        <div className="font-mono text-[11px] text-[#0369A1]">{w.ieee}</div>
                      </td>
                      <td className="py-3 px-2 font-mono text-[#334155]">{w.band}</td>
                      <td className="py-3 px-2 font-mono text-[#0F172A]">{w.maxSpeed}</td>
                      <td className="py-3 px-2 font-mono text-[#334155]">{w.maxChannelWidth}</td>
                      <td className="py-3 pl-2 text-[#475569] leading-relaxed">{w.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PBL */}
      {tab === 'pbl' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#0F172A]">{elementInfo.pblCase.title}</h2>
            <p className="text-sm text-[#334155] leading-relaxed">{elementInfo.pblCase.scenario}</p>
            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">Dekomposisi Masalah</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-[#475569]">
                {elementInfo.pblCase.decomposition.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <h3 className="text-sm font-semibold text-[#0F172A]">Langkah Solusi Bertahap</h3>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-[#334155]">
                {elementInfo.pblCase.solutionSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">Pola Berpikir Komputasional</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{elementInfo.pblCase.pattern}</p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-2">
              <h3 className="text-sm font-semibold text-[#0F172A]">Target Luaran PjBL</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{elementInfo.pjblDeliverable}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB: LATIHAN SOAL OBJEKTIF */}
      {tab === 'quiz' && (
        <ElementObjectiveQuiz
          elementId={2}
          quizAnswers={quizAnswers}
          onSelectAnswer={onSelectQuizAnswer}
          onResetElementQuiz={onResetElementQuiz}
        />
      )}
    </div>
  );
}
