export type CpElementId = 1 | 2 | 3 | 4 | 5;

export type AppRoute =
  | 'overview'
  | 'element-1'
  | 'element-2'
  | 'element-3'
  | 'element-4'
  | 'element-5'
  | 'topology-cli'
  | 'reference'
  | 'assessment';

export interface PblCaseStudy {
  title: string;
  scenario: string;
  decomposition: string[];
  pattern: string;
  solutionSteps: string[];
}

export interface CpElementInfo {
  id: CpElementId;
  shortTitle: string;
  title: string;
  route: AppRoute;
  capaian: string;
  scope: string[];
  summary: string;
  skkniIds: number[];
  discoveryPrompt: string;
  pblCase: PblCaseStudy;
  pjblDeliverable: string;
}

export interface SkkniRef {
  id: number;
  regulation: string;
  title: string;
}

export interface CidrResult {
  inputIp: string;
  prefix: number;
  ipInt: number;
  maskInt: number;
  wildcardInt: number;
  networkInt: number;
  broadcastInt: number;
  firstUsableInt: number;
  lastUsableInt: number;
  networkAddress: string;
  broadcastAddress: string;
  subnetMask: string;
  wildcardMask: string;
  firstUsable: string;
  lastUsable: string;
  totalAddresses: number;
  usableHosts: number;
  ipBinary: string;
  maskBinary: string;
  networkBinary: string;
  ipClass: string;
  addressScope: 'Privat (RFC 1918)' | 'Loopback' | 'Link-Local (APIPA)' | 'Publik' | 'Multicast' | 'Eksperimental';
}

export interface VlsmRequirement {
  id: string;
  name: string;
  hostsNeeded: number;
  vlanId?: number;
  floor?: string;
}

export interface VlsmAllocation {
  id: string;
  name: string;
  hostsNeeded: number;
  vlanId?: number;
  floor?: string;
  prefix: number;
  subnetMask: string;
  networkAddress: string;
  firstUsable: string;
  lastUsable: string;
  broadcastAddress: string;
  usableHosts: number;
  totalAddresses: number;
  wastedHosts: number;
  efficiencyPercent: number;
  overflow: boolean;
}

export interface VlsmPlanResult {
  baseNetwork: string;
  basePrefix: number;
  baseTotalAddresses: number;
  usedAddresses: number;
  remainingAddresses: number;
  allocations: VlsmAllocation[];
  hasOverflow: boolean;
}

export type WireColorId =
  | 'white-orange'
  | 'orange'
  | 'white-green'
  | 'blue'
  | 'white-blue'
  | 'green'
  | 'white-brown'
  | 'brown';

export interface WireColorInfo {
  id: WireColorId;
  label: string;
  shortLabel: string;
  primaryHex: string;
  stripeHex?: string;
}

export type CableStandard = 'T568A' | 'T568B';
export type CableMode = 'straight' | 'crossover';

export interface FiberItem {
  id: string;
  category: 'kabel' | 'alat' | 'konektor';
  name: string;
  spec: string;
  function: string;
  tip: string;
}

export interface FiberRepairStep {
  id: string;
  step: number;
  title: string;
  detail: string;
  k3Note: string;
}

export interface WifiStandard {
  id: string;
  ieee: string;
  genName: string;
  band: string;
  maxSpeed: string;
  maxChannelWidth: string;
  typicalRangeM: number;
  notes: string;
}

export type DeviceType = 'isp' | 'router' | 'switch' | 'ap' | 'pc' | 'server';

export interface TopologyNode {
  id: string;
  hostname: string;
  label: string;
  type: DeviceType;
  x: number;
  y: number;
  ip: string;
  mask: string;
  gateway: string;
  vlan?: number;
  mac: string;
  floor: string;
  zone: 'WAN' | 'LAN' | 'DMZ' | 'Core';
  role: string;
  os: string;
}

export interface TopologyLink {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePort: string;
  targetPort: string;
  medium: 'Fiber' | 'Cat6' | 'Wi-Fi' | 'WAN';
  vlanMode: 'Access' | 'Trunk 802.1Q' | 'Routed';
  vlanId?: number;
  allowedVlans?: number[];
  active: boolean;
  label?: string;
}

export interface CliLine {
  id: string;
  kind: 'input' | 'output' | 'error' | 'success' | 'muted';
  text: string;
}

export interface FirewallRule {
  id: string;
  name: string;
  src: 'WAN' | 'LAN' | 'DMZ';
  dst: 'WAN' | 'LAN' | 'DMZ';
  protocol: 'TCP' | 'UDP' | 'ICMP';
  port: string;
  action: 'ALLOW' | 'DENY';
  enabled: boolean;
  description: string;
}

export interface HardeningItem {
  id: string;
  category: 'OS & Akses' | 'Layanan & Port' | 'Firewall & Log' | 'Pembaruan & Backup';
  title: string;
  detail: string;
  impact: 'Kritis' | 'Tinggi' | 'Sedang';
}

export interface IdsEvent {
  id: string;
  attackName: string;
  srcIp: string;
  dstIp: string;
  protocol: string;
  signature: string;
  severity: 'Tinggi' | 'Kritis' | 'Sedang';
  indicators: string[];
  mitigation: string;
}

export interface QuizQuestion {
  id: string;
  elementId: CpElementId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'Dasar' | 'Menengah' | 'Analitis';
}

export interface CheatsheetEntry {
  id: string;
  elementId: CpElementId;
  category: 'CLI' | 'Port' | 'Glosarium';
  title: string;
  platform?: 'Cisco IOS' | 'MikroTik' | 'Linux' | 'Umum';
  code?: string;
  port?: string;
  protocol?: string;
  description: string;
}

export interface PortfolioEntry {
  id: string;
  date: string;
  elementId: CpElementId;
  title: string;
  summary: string;
  evidenceUrlOrNote: string;
  completed: boolean;
}

export interface AnecdotalRecord {
  id: string;
  date: string;
  studentName: string;
  aspect: 'K3 & Disiplin' | 'Kerja Sama' | 'Tanggung Jawab' | 'Berpikir Kritis';
  note: string;
}

export interface NeedsAnalysisData {
  clientName: string;
  buildingFloors: string;
  userCount: string;
  internetBandwidthMbps: string;
  criticalServices: string;
  vlanRequirement: string;
  backupStrategy: string;
}

export interface MaterialTable {
  headers: string[];
  rows: string[][];
}

export interface MaterialSection {
  id: string;
  elementId: CpElementId;
  chapter: string;
  title: string;
  summary: string;
  keyPoints: string[];
  table?: MaterialTable;
  codeExample?: {
    label: string;
    code: string;
  };
  formula?: string;
  labTip: string;
}

export interface NetLabProgress {
  completedElements: CpElementId[];
  readMaterialIds: string[];
  quizAnswers: Record<string, number>;
  hardeningChecked: string[];
  fiberStepsChecked: string[];
  rj45Completed: {
    straight: boolean;
    crossover: boolean;
  };
  needsAnalysis: NeedsAnalysisData;
  selfAssessment: Record<string, number>;
  peerAssessment: Record<string, number>;
  processRubric: Record<string, number>;
  productRubric: Record<string, number>;
  caseStudyChecks: string[];
  nonTestReflection: string;
  anecdotalRecords: AnecdotalRecord[];
  portfolio: PortfolioEntry[];
}
