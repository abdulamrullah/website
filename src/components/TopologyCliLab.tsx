import { useEffect, useRef, useState } from 'react';
import {
  Globe,
  Laptop,
  Network,
  RotateCcw,
  Router,
  Scissors,
  Server,
  Terminal,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  INITIAL_TOPOLOGY_LINKS,
  INITIAL_TOPOLOGY_NODES,
} from '../data/cpFaseF';
import { executeCliCommand } from '../lib/cliEngine';
import type { CliLine, DeviceType, TopologyLink, TopologyNode } from '../types/tkj';

function NodeGlyph({ type }: { type: DeviceType }) {
  const cls = 'h-4 w-4';
  switch (type) {
    case 'isp':
      return <Globe className={cls} />;
    case 'router':
      return <Router className={cls} />;
    case 'switch':
      return <Network className={cls} />;
    case 'ap':
      return <Wifi className={cls} />;
    case 'server':
      return <Server className={cls} />;
    default:
      return <Laptop className={cls} />;
  }
}

export function TopologyCliLab() {
  const [nodes] = useState<TopologyNode[]>(INITIAL_TOPOLOGY_NODES);
  const [links, setLinks] = useState<TopologyLink[]>(INITIAL_TOPOLOGY_LINKS);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('pc-lab1');
  const [cliSourceId, setCliSourceId] = useState<string>('pc-lab1');
  const [commandInput, setCommandInput] = useState('');
  const [history, setHistory] = useState<CliLine[]>([
    {
      id: 'init-1',
      kind: 'output',
      text: 'Terminal Simulator NetLab TJKT — Lab Sekolah 2 Lantai siap digunakan.',
    },
    {
      id: 'init-2',
      kind: 'muted',
      text: 'Ketik "help" untuk daftar perintah, atau klik kabel pada kanvas SVG untuk menguji gangguan putus koneksi.',
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];
  const cliSourceNode = nodes.find((n) => n.id === cliSourceId) ?? nodes[0];
  const downLinkCount = links.filter((l) => !l.active).length;

  const toggleLink = (linkId: string) => {
    setLinks((prev) =>
      prev.map((l) => (l.id === linkId ? { ...l, active: !l.active } : l))
    );
  };

  const resetAllLinks = () => {
    setLinks(INITIAL_TOPOLOGY_LINKS);
  };

  const runCommand = (rawCmd: string) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    const promptLine: CliLine = {
      id: `in-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind: 'input',
      text: `${cliSourceNode.hostname}> ${trimmed}`,
    };
    const res = executeCliCommand(trimmed, cliSourceId, nodes, links);
    if (res.clear) {
      setHistory([]);
    } else {
      setHistory((prev) => [...prev, promptLine, ...res.lines]);
    }
    setCommandInput('');
  };

  const quickCommands = [
    'help',
    'ipconfig',
    'ping 10.10.30.10',
    'ping 203.0.113.1',
    'tracert 10.10.10.80',
    'arp -a',
    'show ip route',
    'show vlan',
    'show interfaces',
    'clear',
  ];

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#0369A1]">
            Simulator Terpadu · Topologi Sekolah 2 Lantai & VLAN 802.1Q
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Simulator Topologi SVG & Terminal CLI
          </h1>
          <p className="text-sm text-[#475569] max-w-3xl">
            Klik perangkat untuk inspeksi IP, MAC, dan VLAN. Klik kabel di kanvas atau tombol status untuk memutus/menyambung tautan lalu uji dampaknya langsung di terminal CLI.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-medium text-[#475569]">
            {downLinkCount === 0
              ? 'Semua 8 tautan aktif'
              : `${downLinkCount} tautan terputus`}
          </span>
          <button
            type="button"
            onClick={resetAllLinks}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F1F5F9] min-h-[40px] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Pulihkan Semua Kabel</span>
          </button>
        </div>
      </div>

      {/* Main 2-Zone Sandbox */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left/Main SVG Canvas */}
        <div className="lg:col-span-8 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
            <span>Klik node untuk inspeksi · Klik garis kabel untuk memutus/menyambung</span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#0369A1] inline-block" aria-hidden="true" />
                <span>Fiber / Trunk</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-[#475569] inline-block" aria-hidden="true" />
                <span>Cat6 / Akses</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-red-600 inline-block" aria-hidden="true" />
                <span>Putus</span>
              </span>
            </div>
          </div>

          <div className="overflow-x-auto thin-scroll rounded-lg border border-[#E2E8F0] bg-[#F6F8FA]">
            <svg
              viewBox="0 0 940 340"
              className="w-full min-w-[720px] h-auto select-none"
              role="img"
              aria-label="Diagram topologi jaringan laboratorium komputer sekolah 2 lantai"
            >
              {/* Zone shading labels */}
              <rect x="20" y="30" width="150" height="285" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeDasharray="4 4" />
              <text x="34" y="52" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">ZONA WAN</text>

              <rect x="190" y="205" width="160" height="110" rx="8" fill="#F0F9FF" stroke="#BAE6FD" strokeDasharray="4 4" />
              <text x="204" y="224" fontSize="11" fill="#0369A1" fontFamily="IBM Plex Mono">ZONA DMZ</text>

              <rect x="370" y="30" width="550" height="285" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeDasharray="4 4" />
              <text x="386" y="52" fontSize="11" fill="#64748B" fontFamily="IBM Plex Mono">JARINGAN SEKOLAH · LANTAI 1 & LANTAI 2 (VLAN 10, 11, 20, 30, 99)</text>

              {/* Links */}
              {links.map((link) => {
                const src = nodes.find((n) => n.id === link.sourceId);
                const dst = nodes.find((n) => n.id === link.targetId);
                if (!src || !dst) return null;
                const midX = (src.x + dst.x) / 2;
                const midY = (src.y + dst.y) / 2;
                const strokeColor = !link.active
                  ? '#DC2626'
                  : link.medium === 'Fiber'
                  ? '#0369A1'
                  : '#475569';

                return (
                  <g
                    key={link.id}
                    onClick={() => toggleLink(link.id)}
                    className="cursor-pointer"
                  >
                    {/* Wider invisible hit target */}
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={dst.x}
                      y2={dst.y}
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    <line
                      x1={src.x}
                      y1={src.y}
                      x2={dst.x}
                      y2={dst.y}
                      stroke={strokeColor}
                      strokeWidth={link.medium === 'Fiber' ? 3 : 2}
                      strokeDasharray={!link.active ? '6 5' : link.medium === 'Wi-Fi' ? '3 3' : undefined}
                    />
                    <rect
                      x={midX - 30}
                      y={midY - 10}
                      width={60}
                      height={18}
                      rx={4}
                      fill={!link.active ? '#FEE2E2' : '#FFFFFF'}
                      stroke={!link.active ? '#DC2626' : '#CBD5E1'}
                    />
                    <text
                      x={midX}
                      y={midY + 3}
                      fontSize="9.5"
                      textAnchor="middle"
                      fontFamily="IBM Plex Mono"
                      fontWeight={600}
                      fill={!link.active ? '#B91C1C' : '#334155'}
                    >
                      {!link.active ? 'PUTUS' : link.label ?? link.medium}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => {
                      setSelectedNodeId(node.id);
                      if (node.type === 'pc' || node.type === 'server' || node.type === 'router') {
                        setCliSourceId(node.id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={-48}
                      y={-28}
                      width={96}
                      height={56}
                      rx={8}
                      fill={isSelected ? '#F0F9FF' : '#FFFFFF'}
                      stroke={isSelected ? '#0369A1' : '#94A3B8'}
                      strokeWidth={isSelected ? 2.5 : 1.25}
                    />
                    <text
                      y={-5}
                      fontSize="11"
                      fontWeight={700}
                      textAnchor="middle"
                      fill="#0F172A"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {node.hostname}
                    </text>
                    <text
                      y={11}
                      fontSize="9.5"
                      textAnchor="middle"
                      fill="#475569"
                      fontFamily="IBM Plex Mono"
                    >
                      {node.ip}
                    </text>
                    {node.vlan && (
                      <text
                        y={22}
                        fontSize="8.5"
                        textAnchor="middle"
                        fill="#0369A1"
                        fontFamily="IBM Plex Mono"
                      >
                        VLAN {node.vlan}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Cable Cut/Restore Strip */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#475569]">Kontrol Cepat Status Kabel (Uji Troubleshooting):</p>
            <div className="flex flex-wrap gap-2">
              {links.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => toggleLink(l.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-mono min-h-[36px] cursor-pointer transition-colors ${
                    l.active
                      ? 'border-[#E2E8F0] bg-[#F6F8FA] text-[#0F172A] hover:border-[#0369A1]'
                      : 'border-red-300 bg-red-50 text-red-800'
                  }`}
                >
                  {l.active ? <Zap className="h-3 w-3 text-[#047857]" /> : <Scissors className="h-3 w-3 text-red-700" />}
                  <span>{l.label ?? l.id}: {l.active ? 'UP' : 'DOWN'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Node Inspector */}
        <div className="lg:col-span-4 rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#F0F9FF] text-[#0369A1]">
                <NodeGlyph type={selectedNode.type} />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#0F172A] leading-tight">
                  {selectedNode.hostname}
                </h2>
                <p className="text-xs text-[#64748B]">{selectedNode.label}</p>
              </div>
            </div>
            <span className="text-xs font-mono font-medium text-[#0369A1]">
              {selectedNode.zone}
            </span>
          </div>

          <dl className="divide-y divide-[#E2E8F0] text-xs">
            {[
              ['Alamat IPv4', selectedNode.ip, true],
              ['Subnet Mask', selectedNode.mask, true],
              ['Default Gateway', selectedNode.gateway, true],
              ['Alamat MAC', selectedNode.mac, true],
              ['VLAN ID', selectedNode.vlan ? `VLAN ${selectedNode.vlan}` : 'Routed / Native', true],
              ['Lokasi Fisik', selectedNode.floor, false],
              ['Sistem Operasi', selectedNode.os, false],
              ['Peran Perangkat', selectedNode.role, false],
            ].map(([lbl, val, isMono]) => (
              <div key={String(lbl)} className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-[#475569] shrink-0">{lbl}</dt>
                <dd
                  className={`text-right text-[#0F172A] font-medium break-all ${
                    isMono ? 'font-mono tabular-nums' : ''
                  }`}
                >
                  {val}
                </dd>
              </div>
            ))}
          </dl>

          <button
            type="button"
            onClick={() => setCliSourceId(selectedNode.id)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0369A1] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#075985] min-h-[42px] cursor-pointer"
          >
            <Terminal className="h-4 w-4" />
            <span>Gunakan sebagai Sumber CLI</span>
          </button>
        </div>
      </div>

      {/* Dark Interactive CLI Terminal */}
      <div className="rounded-xl border border-[#1E293B] bg-[#0B1220] text-slate-100 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-4 w-4 text-sky-400" />
            <span className="font-mono text-xs font-medium text-slate-200">
              Terminal CLI · Sumber: {cliSourceNode.hostname} ({cliSourceNode.ip})
            </span>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span>Ganti sumber:</span>
            <select
              value={cliSourceId}
              onChange={(e) => setCliSourceId(e.target.value)}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-xs text-slate-100 min-h-[34px]"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.hostname} ({n.ip})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Quick commands */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-800/80 px-4 py-2.5 bg-slate-950/50">
          {quickCommands.map((qc) => (
            <button
              key={qc}
              type="button"
              onClick={() => runCommand(qc)}
              className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-sky-500 hover:text-sky-300 cursor-pointer min-h-[30px]"
            >
              {qc}
            </button>
          ))}
        </div>

        {/* Output area */}
        <div className="h-72 overflow-y-auto p-4 font-mono text-xs leading-relaxed space-y-1 terminal-scroll">
          {history.map((line) => (
            <div
              key={line.id}
              className={`whitespace-pre-wrap break-words ${
                line.kind === 'input'
                  ? 'text-sky-300 font-semibold pt-1.5'
                  : line.kind === 'error'
                  ? 'text-red-400'
                  : line.kind === 'success'
                  ? 'text-emerald-400'
                  : line.kind === 'muted'
                  ? 'text-slate-400'
                  : 'text-slate-200'
              }`}
            >
              {line.text}
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>

        {/* Command Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCommand(commandInput);
          }}
          className="flex items-center gap-2 border-t border-slate-800 bg-slate-950 px-4 py-3"
        >
          <span className="font-mono text-xs font-semibold text-sky-400 shrink-0">
            {cliSourceNode.hostname}&gt;
          </span>
          <input
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder='Ketik perintah (mis. ping 10.10.30.10, tracert 203.0.113.1, show vlan)'
            className="flex-1 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none min-h-[36px]"
            aria-label="Input perintah terminal CLI"
          />
          <button
            type="submit"
            className="rounded-md bg-[#0369A1] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#075985] cursor-pointer min-h-[36px] shrink-0"
          >
            Jalankan
          </button>
        </form>
      </div>
    </div>
  );
}
