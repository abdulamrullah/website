import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { CP_ELEMENTS, DEFAULT_VLSM_REQUIREMENTS } from '../data/cpFaseF';
import {
  ElementMaterialsView,
  ElementObjectiveQuiz,
} from './ElementMaterialPanel';
import {
  calculateCidr,
  calculateVlsm,
  generateSubnetPractice,
  intToRawBinary,
  type SubnetPracticeProblem,
} from '../lib/ipMath';
import type { NeedsAnalysisData, VlsmRequirement } from '../types/tkj';

interface SubnetVlsmLabProps {
  needsAnalysis: NeedsAnalysisData;
  onUpdateNeeds: (data: NeedsAnalysisData) => void;
  readMaterialIds: string[];
  onToggleReadMaterial: (id: string) => void;
  quizAnswers: Record<string, number>;
  onSelectQuizAnswer: (qId: string, optionIdx: number) => void;
  onResetElementQuiz: (questionIds: string[]) => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
}

type LabTab = 'materi' | 'cidr' | 'vlsm' | 'pjbl' | 'pbl' | 'quiz';

const SEGMENT_COLORS = [
  'bg-[#0369A1]',
  'bg-[#0284C7]',
  'bg-[#0D9488]',
  'bg-[#475569]',
  'bg-[#334155]',
  'bg-[#1D4ED8]',
];

export function SubnetVlsmLab({
  needsAnalysis,
  onUpdateNeeds,
  readMaterialIds,
  onToggleReadMaterial,
  quizAnswers,
  onSelectQuizAnswer,
  onResetElementQuiz,
  isCompleted,
  onToggleCompleted,
}: SubnetVlsmLabProps) {
  const elementInfo = CP_ELEMENTS[0];
  const [tab, setTab] = useState<LabTab>('materi');

  // CIDR state
  const [ipInput, setIpInput] = useState('10.10.10.15');
  const [prefix, setPrefix] = useState(26);

  // Practice problem state
  const [practice, setPractice] = useState<SubnetPracticeProblem>(() =>
    generateSubnetPractice()
  );
  const [userAnswer, setUserAnswer] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<{
    status: 'correct' | 'wrong';
    message: string;
  } | null>(null);

  // VLSM state
  const [baseNetworkIp, setBaseNetworkIp] = useState('10.10.10.0');
  const [basePrefix, setBasePrefix] = useState(24);
  const [reqs, setReqs] = useState<VlsmRequirement[]>(DEFAULT_VLSM_REQUIREMENTS);
  const [newSegName, setNewSegName] = useState('');
  const [newSegHosts, setNewSegHosts] = useState('14');
  const [newSegVlan, setNewSegVlan] = useState('');

  const cidrOutput = useMemo(() => calculateCidr(ipInput, prefix), [ipInput, prefix]);
  const vlsmOutput = useMemo(
    () => calculateVlsm(baseNetworkIp, basePrefix, reqs),
    [baseNetworkIp, basePrefix, reqs]
  );

  const checkPractice = () => {
    const clean = userAnswer.trim();
    if (!clean) return;
    if (clean === practice.expectedAnswer) {
      setPracticeFeedback({
        status: 'correct',
        message: `Benar. Jawaban tepat adalah ${practice.expectedAnswer}.`,
      });
    } else {
      setPracticeFeedback({
        status: 'wrong',
        message: `Belum tepat. Jawaban yang benar adalah ${practice.expectedAnswer} (Network: ${practice.cidr.networkAddress}, Broadcast: ${practice.cidr.broadcastAddress}).`,
      });
    }
  };

  const nextPractice = () => {
    setPractice(generateSubnetPractice());
    setUserAnswer('');
    setPracticeFeedback(null);
  };

  const addVlsmRow = () => {
    const name = newSegName.trim();
    const hosts = Number(newSegHosts);
    if (!name || !Number.isFinite(hosts) || hosts <= 0) return;
    setReqs((prev) => [
      ...prev,
      {
        id: `seg-${Date.now()}`,
        name,
        hostsNeeded: Math.floor(hosts),
        vlanId: newSegVlan ? Number(newSegVlan) : undefined,
      },
    ]);
    setNewSegName('');
    setNewSegHosts('14');
    setNewSegVlan('');
  };

  const removeVlsmRow = (id: string) => {
    setReqs((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRowHosts = (id: string, value: string) => {
    const n = Number(value);
    if (!Number.isFinite(n) || n < 0) return;
    setReqs((prev) =>
      prev.map((r) => (r.id === id ? { ...r, hostsNeeded: Math.floor(n) } : r))
    );
  };

  const rawIpBits = cidrOutput.result ? intToRawBinary(cidrOutput.result.ipInt) : '';

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#0369A1]">
            Elemen 1 CP TKJ Fase F · Bitwise Unsigned 32-bit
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

      {/* Segmented Tabs */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-[#E2E8F0]/60 p-1 w-fit max-w-full">
        {(
          [
            ['materi', 'Materi Lengkap'],
            ['cidr', 'Kalkulator CIDR Bitwise'],
            ['vlsm', 'Perencana VLSM Dinamis'],
            ['pjbl', 'Analisis Kebutuhan PjBL'],
            ['pbl', 'Studi Kasus & Konsep'],
            ['quiz', 'Latihan Soal Objektif'],
          ] as [LabTab, string][]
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
          elementId={1}
          readMaterialIds={readMaterialIds}
          onToggleRead={onToggleReadMaterial}
        />
      )}

      {/* TAB 1: CIDR CALCULATOR */}
      {tab === 'cidr' && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-12">
                <div className="sm:col-span-7 space-y-1.5">
                  <label
                    htmlFor="cidr-ip"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    Alamat IPv4
                  </label>
                  <input
                    id="cidr-ip"
                    type="text"
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    placeholder="Contoh: 192.168.10.0"
                    className="w-full rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#0369A1] min-h-[44px]"
                  />
                </div>
                <div className="sm:col-span-5 space-y-1.5">
                  <label
                    htmlFor="cidr-prefix"
                    className="flex items-center justify-between text-sm font-medium text-[#0F172A]"
                  >
                    <span>Prefiks CIDR</span>
                    <span className="font-mono text-[#0369A1] tabular-nums">/{prefix}</span>
                  </label>
                  <input
                    id="cidr-prefix"
                    type="range"
                    min={8}
                    max={30}
                    value={prefix}
                    onChange={(e) => setPrefix(Number(e.target.value))}
                    className="w-full accent-[#0369A1] h-11 cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-[#64748B]">
                    <span>/8</span>
                    <span>/16</span>
                    <span>/24</span>
                    <span>/30</span>
                  </div>
                </div>
              </div>

              {cidrOutput.error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{cidrOutput.error}</span>
                </div>
              ) : (
                cidrOutput.result && (
                  <>
                    {/* 32-bit binary visualization */}
                    <div className="space-y-3 border-t border-[#E2E8F0] pt-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-[#0F172A]">
                          Visualisasi 32-Bit Biner (Bit Jaringan vs Bit Host)
                        </h2>
                        <div className="flex items-center gap-4 text-xs text-[#475569]">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-xs bg-[#0369A1]" aria-hidden="true" />
                            <span>Jaringan ({prefix} bit)</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-xs bg-[#E2E8F0] border border-[#CBD5E1]" aria-hidden="true" />
                            <span>Host ({32 - prefix} bit)</span>
                          </span>
                        </div>
                      </div>

                      <div className="overflow-x-auto thin-scroll pb-1">
                        <div className="grid grid-cols-4 gap-3 min-w-[540px]">
                          {[0, 1, 2, 3].map((octetIdx) => {
                            const start = octetIdx * 8;
                            const octetBits = rawIpBits.slice(start, start + 8);
                            const decimalVal = parseInt(octetBits, 2);
                            return (
                              <div key={octetIdx} className="space-y-1.5">
                                <div className="flex items-center justify-between text-[11px] text-[#475569] font-mono">
                                  <span>Oktet {octetIdx + 1}</span>
                                  <span className="font-semibold text-[#0F172A]">{decimalVal}</span>
                                </div>
                                <div className="grid grid-cols-8 gap-0.5">
                                  {octetBits.split('').map((bit, bIdx) => {
                                    const absPos = start + bIdx;
                                    const isNet = absPos < prefix;
                                    return (
                                      <span
                                        key={bIdx}
                                        className={`flex h-8 items-center justify-center rounded-xs font-mono text-xs font-medium ${
                                          isNet
                                            ? 'bg-[#0369A1] text-white'
                                            : 'bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]'
                                        }`}
                                      >
                                        {bit}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Results table */}
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 border-t border-[#E2E8F0] pt-5">
                      {[
                        ['Network Address', cidrOutput.result.networkAddress],
                        ['Broadcast Address', cidrOutput.result.broadcastAddress],
                        ['Subnet Mask', cidrOutput.result.subnetMask],
                        ['Host Pertama', cidrOutput.result.firstUsable],
                        ['Host Terakhir', cidrOutput.result.lastUsable],
                        ['Wildcard Mask', cidrOutput.result.wildcardMask],
                        ['Total Alamat', cidrOutput.result.totalAddresses.toLocaleString('id-ID')],
                        ['Host Usable', cidrOutput.result.usableHosts.toLocaleString('id-ID')],
                        ['Kelas & Cakupan', `${cidrOutput.result.ipClass} · ${cidrOutput.result.addressScope}`],
                      ].map(([label, val]) => (
                        <div key={label} className="rounded-lg bg-[#F6F8FA] px-3.5 py-2.5">
                          <p className="text-xs text-[#475569]">{label}</p>
                          <p className="mt-0.5 font-mono text-sm font-semibold text-[#0F172A] tabular-nums break-all">
                            {val}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )
              )}
            </div>
          </div>

          {/* Random Practice Generator */}
          <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Latihan Subnetting Acak
              </h2>
              <button
                type="button"
                onClick={nextPractice}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369A1] hover:text-[#075985] cursor-pointer min-h-[36px]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Soal Baru</span>
              </button>
            </div>
            <p className="text-sm text-[#334155] leading-relaxed">{practice.prompt}</p>
            <div className="space-y-2">
              <input
                type="text"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') checkPractice();
                }}
                placeholder={
                  practice.targetField === 'usable'
                    ? 'Contoh: 62'
                    : 'Contoh: 192.168.1.0'
                }
                className="w-full rounded-md border border-[#E2E8F0] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] min-h-[44px]"
              />
              <button
                type="button"
                onClick={checkPractice}
                className="w-full rounded-md bg-[#0369A1] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#075985] transition-colors min-h-[44px] cursor-pointer"
              >
                Periksa Jawaban
              </button>
            </div>
            {practiceFeedback && (
              <div
                className={`flex items-start gap-2 rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
                  practiceFeedback.status === 'correct'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                {practiceFeedback.status === 'correct' ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                )}
                <span>{practiceFeedback.message}</span>
              </div>
            )}
            <p className="text-xs text-[#64748B] border-t border-[#E2E8F0] pt-3">
              Petunjuk Discovery Learning: {elementInfo.discoveryPrompt}
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: VLSM PLANNER */}
      {tab === 'vlsm' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="grid gap-4 sm:grid-cols-2 flex-1 max-w-xl">
                <div className="space-y-1.5">
                  <label htmlFor="vlsm-base-ip" className="block text-sm font-medium text-[#0F172A]">
                    Blok Jaringan Induk
                  </label>
                  <input
                    id="vlsm-base-ip"
                    type="text"
                    value={baseNetworkIp}
                    onChange={(e) => setBaseNetworkIp(e.target.value)}
                    className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm min-h-[42px]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="vlsm-prefix" className="block text-sm font-medium text-[#0F172A]">
                    Prefiks Induk (/{basePrefix})
                  </label>
                  <input
                    id="vlsm-prefix"
                    type="range"
                    min={16}
                    max={28}
                    value={basePrefix}
                    onChange={(e) => setBasePrefix(Number(e.target.value))}
                    className="w-full accent-[#0369A1] h-10 cursor-pointer"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBaseNetworkIp('10.10.10.0');
                  setBasePrefix(24);
                  setReqs(DEFAULT_VLSM_REQUIREMENTS);
                }}
                className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F6F8FA] min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                Muat Preset Lab Sekolah 2 Lantai
              </button>
            </div>

            {vlsmOutput.error ? (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{vlsmOutput.error}</span>
              </div>
            ) : (
              vlsmOutput.plan && (
                <>
                  {vlsmOutput.plan.hasOverflow && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>
                        Kapasitas blok induk {vlsmOutput.plan.baseNetwork}/{vlsmOutput.plan.basePrefix} tidak mencukupi seluruh kebutuhan. Perkecil prefiks induk (misalnya menjadi /23) atau kurangi kebutuhan host.
                      </span>
                    </div>
                  )}

                  {/* Address space usage bar */}
                  <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                      <span className="font-medium text-[#0F172A]">
                        Peta Alokasi Ruang Alamat ({vlsmOutput.plan.baseNetwork}/{vlsmOutput.plan.basePrefix})
                      </span>
                      <span className="font-mono tabular-nums">
                        Terpakai {vlsmOutput.plan.usedAddresses} / {vlsmOutput.plan.baseTotalAddresses} alamat · Sisa {vlsmOutput.plan.remainingAddresses}
                      </span>
                    </div>
                    <div className="flex h-6 w-full overflow-hidden rounded-md bg-[#E2E8F0]">
                      {vlsmOutput.plan.allocations
                        .filter((a) => !a.overflow)
                        .map((alloc, i) => {
                          const widthPct =
                            (alloc.totalAddresses / vlsmOutput.plan!.baseTotalAddresses) * 100;
                          return (
                            <div
                              key={alloc.id}
                              style={{ width: `${Math.max(widthPct, 2)}%` }}
                              className={`${SEGMENT_COLORS[i % SEGMENT_COLORS.length]} h-full border-r border-white flex items-center justify-center text-[10px] font-mono text-white truncate px-1`}
                              title={`${alloc.name}: ${alloc.networkAddress}/${alloc.prefix} (${alloc.totalAddresses} IP)`}
                            >
                              {widthPct >= 10 ? `/${alloc.prefix}` : ''}
                            </div>
                          );
                        })}
                    </div>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto thin-scroll">
                    <table className="w-full text-left text-xs border-collapse min-w-[780px]">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] text-[#475569]">
                          <th className="py-2.5 pr-3 font-medium">Segmen / VLAN</th>
                          <th className="py-2.5 px-2 font-medium">Butuh Host</th>
                          <th className="py-2.5 px-2 font-medium">Network / Prefiks</th>
                          <th className="py-2.5 px-2 font-medium">Subnet Mask</th>
                          <th className="py-2.5 px-2 font-medium">Rentang Host Usable</th>
                          <th className="py-2.5 px-2 font-medium">Broadcast</th>
                          <th className="py-2.5 px-2 font-medium">Efisiensi</th>
                          <th className="py-2.5 pl-2 font-medium text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0]">
                        {vlsmOutput.plan.allocations.map((alloc) => (
                          <tr
                            key={alloc.id}
                            className={alloc.overflow ? 'bg-red-50/70' : 'hover:bg-[#F6F8FA]'}
                          >
                            <td className="py-3 pr-3">
                              <div className="font-medium text-[#0F172A]">{alloc.name}</div>
                              {alloc.vlanId && (
                                <div className="text-[11px] text-[#64748B] font-mono">
                                  VLAN {alloc.vlanId}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-2">
                              <input
                                type="number"
                                min={1}
                                max={10000}
                                value={alloc.hostsNeeded}
                                onChange={(e) => updateRowHosts(alloc.id, e.target.value)}
                                aria-label={`Kebutuhan host ${alloc.name}`}
                                className="w-20 rounded border border-[#E2E8F0] bg-white px-2 py-1 font-mono text-xs tabular-nums min-h-[34px]"
                              />
                            </td>
                            <td className="py-3 px-2 font-mono font-medium text-[#0369A1] tabular-nums">
                              {alloc.networkAddress}/{alloc.prefix}
                            </td>
                            <td className="py-3 px-2 font-mono text-[#334155] tabular-nums">
                              {alloc.subnetMask}
                            </td>
                            <td className="py-3 px-2 font-mono text-[#334155] tabular-nums">
                              {alloc.overflow ? 'Melebihi blok induk' : `${alloc.firstUsable} – ${alloc.lastUsable}`}
                            </td>
                            <td className="py-3 px-2 font-mono text-[#334155] tabular-nums">
                              {alloc.broadcastAddress}
                            </td>
                            <td className="py-3 px-2 font-mono tabular-nums">
                              {alloc.overflow ? (
                                <span className="text-red-700">Overflow</span>
                              ) : (
                                <span className="text-[#0F172A]">
                                  {alloc.efficiencyPercent}% ({alloc.hostsNeeded}/{alloc.usableHosts})
                                </span>
                              )}
                            </td>
                            <td className="py-3 pl-2 text-right">
                              <button
                                type="button"
                                onClick={() => removeVlsmRow(alloc.id)}
                                aria-label={`Hapus segmen ${alloc.name}`}
                                className="inline-flex items-center justify-center rounded p-1.5 text-[#64748B] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )
            )}

            {/* Add new VLSM segment */}
            <div className="border-t border-[#E2E8F0] pt-4 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[180px] space-y-1">
                <label htmlFor="new-seg-name" className="block text-xs font-medium text-[#475569]">
                  Nama Segmen Baru
                </label>
                <input
                  id="new-seg-name"
                  type="text"
                  value={newSegName}
                  onChange={(e) => setNewSegName(e.target.value)}
                  placeholder="Contoh: Lab Multimedia"
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm min-h-[40px]"
                />
              </div>
              <div className="w-28 space-y-1">
                <label htmlFor="new-seg-hosts" className="block text-xs font-medium text-[#475569]">
                  Host Butuh
                </label>
                <input
                  id="new-seg-hosts"
                  type="number"
                  min={1}
                  value={newSegHosts}
                  onChange={(e) => setNewSegHosts(e.target.value)}
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm min-h-[40px]"
                />
              </div>
              <div className="w-24 space-y-1">
                <label htmlFor="new-seg-vlan" className="block text-xs font-medium text-[#475569]">
                  VLAN ID
                </label>
                <input
                  id="new-seg-vlan"
                  type="number"
                  min={2}
                  max={4094}
                  value={newSegVlan}
                  onChange={(e) => setNewSegVlan(e.target.value)}
                  placeholder="Opsional"
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 font-mono text-sm min-h-[40px]"
                />
              </div>
              <button
                type="button"
                onClick={addVlsmRow}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0369A1] px-4 py-2 text-sm font-medium text-white hover:bg-[#075985] min-h-[40px] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Segmen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PJBL NEEDS ANALYSIS FORM */}
      {tab === 'pjbl' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5 max-w-4xl">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Formulir Analisis Kebutuhan Teknis Pelanggan (PjBL)
            </h2>
            <p className="text-sm text-[#475569]">
              Seluruh data tersimpan otomatis di browser Anda untuk lampiran laporan desain topologi dan VLSM.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ['clientName', 'Nama Instansi / Pelanggan'],
                ['buildingFloors', 'Kondisi Gedung & Jumlah Lantai'],
                ['userCount', 'Jumlah Pengguna & Perangkat'],
                ['internetBandwidthMbps', 'Kebutuhan Bandwidth ISP'],
                ['criticalServices', 'Layanan Server Kritis'],
                ['vlanRequirement', 'Kebutuhan Segmentasi VLAN'],
              ] as [keyof NeedsAnalysisData, string][]
            ).map(([key, label]) => (
              <div key={key} className="space-y-1.5">
                <label htmlFor={`needs-${key}`} className="block text-xs font-medium text-[#334155]">
                  {label}
                </label>
                <input
                  id={`needs-${key}`}
                  type="text"
                  value={needsAnalysis[key]}
                  onChange={(e) =>
                    onUpdateNeeds({ ...needsAnalysis, [key]: e.target.value })
                  }
                  className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A] min-h-[42px]"
                />
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="needs-backup" className="block text-xs font-medium text-[#334155]">
              Strategi Backup, Redundansi & K3
            </label>
            <textarea
              id="needs-backup"
              rows={3}
              value={needsAnalysis.backupStrategy}
              onChange={(e) =>
                onUpdateNeeds({ ...needsAnalysis, backupStrategy: e.target.value })
              }
              className="w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-sm text-[#0F172A]"
            />
          </div>
          <p className="text-xs text-[#047857] inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            <span>Tersimpan otomatis di LocalStorage browser.</span>
          </p>
        </div>
      )}

      {/* TAB 4: PBL CASE STUDY */}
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
          elementId={1}
          quizAnswers={quizAnswers}
          onSelectAnswer={onSelectQuizAnswer}
          onResetElementQuiz={onResetElementQuiz}
        />
      )}
    </div>
  );
}
