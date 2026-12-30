import type {
  CidrResult,
  VlsmAllocation,
  VlsmPlanResult,
  VlsmRequirement,
} from '../types/tkj';

export function parseIpv4(ip: string): { valid: boolean; value: number; error?: string } {
  const trimmed = ip.trim();
  if (!trimmed) {
    return { valid: false, value: 0, error: 'Alamat IPv4 tidak boleh kosong.' };
  }
  const parts = trimmed.split('.');
  if (parts.length !== 4) {
    return {
      valid: false,
      value: 0,
      error: 'Format harus 4 oktet yang dipisahkan titik, misalnya 192.168.10.0.',
    };
  }
  let result = 0;
  for (let i = 0; i < 4; i++) {
    const part = parts[i];
    if (!/^\d+$/.test(part)) {
      return {
        valid: false,
        value: 0,
        error: `Oktet ke-${i + 1} ("${part}") harus berupa angka 0–255.`,
      };
    }
    const num = Number(part);
    if (!Number.isInteger(num) || num < 0 || num > 255) {
      return {
        valid: false,
        value: 0,
        error: `Oktet ke-${i + 1} (${num}) di luar rentang valid 0–255.`,
      };
    }
    result = ((result << 8) | num) >>> 0;
  }
  return { valid: true, value: result >>> 0 };
}

export function intToIp(intVal: number): string {
  const u = intVal >>> 0;
  return [
    (u >>> 24) & 255,
    (u >>> 16) & 255,
    (u >>> 8) & 255,
    u & 255,
  ].join('.');
}

export function intToBinary(intVal: number): string {
  const u = intVal >>> 0;
  const bits = u.toString(2).padStart(32, '0');
  return `${bits.slice(0, 8)}.${bits.slice(8, 16)}.${bits.slice(16, 24)}.${bits.slice(24, 32)}`;
}

export function intToRawBinary(intVal: number): string {
  return (intVal >>> 0).toString(2).padStart(32, '0');
}

export function prefixToMaskInt(prefix: number): number {
  const p = Math.min(32, Math.max(0, Math.floor(prefix)));
  if (p === 0) return 0;
  return (0xffffffff << (32 - p)) >>> 0;
}

export function getIpClass(firstOctet: number): string {
  if (firstOctet <= 127) return 'Kelas A';
  if (firstOctet <= 191) return 'Kelas B';
  if (firstOctet <= 223) return 'Kelas C';
  if (firstOctet <= 239) return 'Kelas D (Multicast)';
  return 'Kelas E (Eksperimental)';
}

export function getAddressScope(ipInt: number): CidrResult['addressScope'] {
  const o1 = (ipInt >>> 24) & 255;
  const o2 = (ipInt >>> 16) & 255;
  if (o1 === 10) return 'Privat (RFC 1918)';
  if (o1 === 172 && o2 >= 16 && o2 <= 31) return 'Privat (RFC 1918)';
  if (o1 === 192 && o2 === 168) return 'Privat (RFC 1918)';
  if (o1 === 127) return 'Loopback';
  if (o1 === 169 && o2 === 254) return 'Link-Local (APIPA)';
  if (o1 >= 224 && o1 <= 239) return 'Multicast';
  if (o1 >= 240) return 'Eksperimental';
  return 'Publik';
}

export function calculateCidr(ipStr: string, prefix: number): { result?: CidrResult; error?: string } {
  const parsed = parseIpv4(ipStr);
  if (!parsed.valid) {
    return { error: parsed.error };
  }
  const safePrefix = Math.floor(prefix);
  if (!Number.isFinite(safePrefix) || safePrefix < 8 || safePrefix > 30) {
    return { error: 'Prefiks CIDR harus berada pada rentang /8 hingga /30.' };
  }

  const ipInt = parsed.value >>> 0;
  const maskInt = prefixToMaskInt(safePrefix);
  const wildcardInt = (~maskInt) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | wildcardInt) >>> 0;
  const totalAddresses = Math.pow(2, 32 - safePrefix);
  const usableHosts = totalAddresses > 2 ? totalAddresses - 2 : 0;
  const firstUsableInt = usableHosts > 0 ? (networkInt + 1) >>> 0 : networkInt;
  const lastUsableInt = usableHosts > 0 ? (broadcastInt - 1) >>> 0 : broadcastInt;
  const firstOctet = (ipInt >>> 24) & 255;

  return {
    result: {
      inputIp: intToIp(ipInt),
      prefix: safePrefix,
      ipInt,
      maskInt,
      wildcardInt,
      networkInt,
      broadcastInt,
      firstUsableInt,
      lastUsableInt,
      networkAddress: intToIp(networkInt),
      broadcastAddress: intToIp(broadcastInt),
      subnetMask: intToIp(maskInt),
      wildcardMask: intToIp(wildcardInt),
      firstUsable: intToIp(firstUsableInt),
      lastUsable: intToIp(lastUsableInt),
      totalAddresses,
      usableHosts,
      ipBinary: intToBinary(ipInt),
      maskBinary: intToBinary(maskInt),
      networkBinary: intToBinary(networkInt),
      ipClass: getIpClass(firstOctet),
      addressScope: getAddressScope(ipInt),
    },
  };
}

export function requiredPrefixForHosts(hostsNeeded: number): number {
  const safeHosts = Math.max(1, Math.ceil(hostsNeeded));
  // Need usable hosts >= safeHosts => 2^h - 2 >= safeHosts => 2^h >= safeHosts + 2
  let hostBits = 2;
  while (Math.pow(2, hostBits) - 2 < safeHosts && hostBits < 24) {
    hostBits++;
  }
  return Math.max(8, Math.min(30, 32 - hostBits));
}

export function calculateVlsm(
  baseIpStr: string,
  basePrefix: number,
  requirements: VlsmRequirement[]
): { plan?: VlsmPlanResult; error?: string } {
  const baseCidr = calculateCidr(baseIpStr, basePrefix);
  if (!baseCidr.result) {
    return { error: baseCidr.error };
  }

  const base = baseCidr.result;
  const cleanReqs = requirements.filter((r) => r.name.trim().length > 0 && r.hostsNeeded > 0);
  if (cleanReqs.length === 0) {
    return { error: 'Tambahkan minimal 1 segmen jaringan dengan kebutuhan host > 0.' };
  }

  // Sort strictly descending by host count so largest subnets allocate first on clean boundaries
  const sorted = [...cleanReqs].sort((a, b) => b.hostsNeeded - a.hostsNeeded);
  const baseEnd = base.broadcastInt >>> 0;
  let cursor = base.networkInt >>> 0;
  let usedAddresses = 0;
  let hasOverflow = false;
  const allocations: VlsmAllocation[] = [];

  for (const req of sorted) {
    const prefix = requiredPrefixForHosts(req.hostsNeeded);
    const blockSize = Math.pow(2, 32 - prefix);
    const maskInt = prefixToMaskInt(prefix);

    // Align cursor to blockSize boundary
    const remainder = cursor % blockSize;
    if (remainder !== 0) {
      cursor = (cursor + (blockSize - remainder)) >>> 0;
    }

    const netInt = cursor >>> 0;
    const bcastInt = (netInt + blockSize - 1) >>> 0;
    const overflow =
      netInt < base.networkInt ||
      bcastInt > baseEnd ||
      netInt + blockSize - 1 > 0xffffffff;

    if (overflow) {
      hasOverflow = true;
    } else {
      usedAddresses += blockSize;
    }

    const usableHosts = blockSize > 2 ? blockSize - 2 : 0;
    const wastedHosts = Math.max(0, usableHosts - req.hostsNeeded);
    const efficiencyPercent = usableHosts > 0 ? Math.round((req.hostsNeeded / usableHosts) * 100) : 0;

    allocations.push({
      id: req.id,
      name: req.name,
      hostsNeeded: req.hostsNeeded,
      vlanId: req.vlanId,
      floor: req.floor,
      prefix,
      subnetMask: intToIp(maskInt),
      networkAddress: intToIp(netInt),
      firstUsable: overflow ? '—' : intToIp((netInt + 1) >>> 0),
      lastUsable: overflow ? '—' : intToIp((bcastInt - 1) >>> 0),
      broadcastAddress: overflow ? 'Melebihi blok' : intToIp(bcastInt),
      usableHosts,
      totalAddresses: blockSize,
      wastedHosts,
      efficiencyPercent,
      overflow,
    });

    cursor = (bcastInt + 1) >>> 0;
  }

  return {
    plan: {
      baseNetwork: base.networkAddress,
      basePrefix: base.prefix,
      baseTotalAddresses: base.totalAddresses,
      usedAddresses,
      remainingAddresses: Math.max(0, base.totalAddresses - usedAddresses),
      allocations,
      hasOverflow,
    },
  };
}

export interface SubnetPracticeProblem {
  ip: string;
  prefix: number;
  cidr: CidrResult;
  prompt: string;
  targetField: 'network' | 'broadcast' | 'usable' | 'mask';
  expectedAnswer: string;
}

export function generateSubnetPractice(): SubnetPracticeProblem {
  const octetsA = [192, 172, 10];
  const o1 = octetsA[Math.floor(Math.random() * octetsA.length)];
  const o2 = o1 === 192 ? 168 : o1 === 172 ? 16 + Math.floor(Math.random() * 16) : Math.floor(Math.random() * 100);
  const o3 = Math.floor(Math.random() * 250);
  const o4 = 1 + Math.floor(Math.random() * 250);
  const prefixes = [24, 25, 26, 27, 28, 29, 30];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const ip = `${o1}.${o2}.${o3}.${o4}`;
  const res = calculateCidr(ip, prefix).result!;
  const fields: SubnetPracticeProblem['targetField'][] = ['network', 'broadcast', 'usable', 'mask'];
  const targetField = fields[Math.floor(Math.random() * fields.length)];

  const promptMap: Record<SubnetPracticeProblem['targetField'], string> = {
    network: `Tentukan alamat Network dari ${ip}/${prefix}`,
    broadcast: `Tentukan alamat Broadcast dari ${ip}/${prefix}`,
    usable: `Berapa jumlah host usable pada blok /${prefix}?`,
    mask: `Tentukan Subnet Mask desimal untuk prefiks /${prefix}`,
  };

  const answerMap: Record<SubnetPracticeProblem['targetField'], string> = {
    network: res.networkAddress,
    broadcast: res.broadcastAddress,
    usable: String(res.usableHosts),
    mask: res.subnetMask,
  };

  return {
    ip,
    prefix,
    cidr: res,
    prompt: promptMap[targetField],
    targetField,
    expectedAnswer: answerMap[targetField],
  };
}
