import type { CliLine, TopologyLink, TopologyNode } from '../types/tkj';

function findPathBfs(
  sourceId: string,
  targetId: string,
  nodes: TopologyNode[],
  links: TopologyLink[]
): TopologyNode[] | null {
  if (sourceId === targetId) {
    const self = nodes.find((n) => n.id === sourceId);
    return self ? [self] : null;
  }

  const activeLinks = links.filter((l) => l.active);
  const adjacency = new Map<string, string[]>();
  for (const n of nodes) {
    adjacency.set(n.id, []);
  }
  for (const l of activeLinks) {
    adjacency.get(l.sourceId)?.push(l.targetId);
    adjacency.get(l.targetId)?.push(l.sourceId);
  }

  const queue: string[][] = [[sourceId]];
  const visited = new Set<string>([sourceId]);

  while (queue.length > 0) {
    const path = queue.shift()!;
    const current = path[path.length - 1];
    const neighbors = adjacency.get(current) ?? [];

    for (const next of neighbors) {
      if (next === targetId) {
        const fullIds = [...path, next];
        return fullIds
          .map((id) => nodes.find((n) => n.id === id))
          .filter((n): n is TopologyNode => Boolean(n));
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

function getReachableNodes(
  sourceId: string,
  nodes: TopologyNode[],
  links: TopologyLink[]
): TopologyNode[] {
  const activeLinks = links.filter((l) => l.active);
  const visited = new Set<string>([sourceId]);
  const queue = [sourceId];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const l of activeLinks) {
      const neighbor = l.sourceId === curr ? l.targetId : l.targetId === curr ? l.sourceId : null;
      if (neighbor && !visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return nodes.filter((n) => visited.has(n.id) && n.id !== sourceId);
}

function findNodeByTarget(target: string, nodes: TopologyNode[]): TopologyNode | undefined {
  const norm = target.trim().toLowerCase();
  return nodes.find(
    (n) =>
      n.ip.toLowerCase() === norm ||
      n.hostname.toLowerCase() === norm ||
      n.id.toLowerCase() === norm
  );
}

function buildLine(kind: CliLine['kind'], text: string, idx: number): CliLine {
  return {
    id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    text,
  };
}

export function executeCliCommand(
  rawInput: string,
  sourceNodeId: string,
  nodes: TopologyNode[],
  links: TopologyLink[]
): { lines: CliLine[]; clear?: boolean } {
  const input = rawInput.trim();
  const source = nodes.find((n) => n.id === sourceNodeId);
  if (!source) {
    return { lines: [buildLine('error', 'Perangkat sumber tidak ditemukan.', 0)] };
  }
  if (!input) {
    return { lines: [] };
  }

  const tokens = input.split(/\s+/);
  const cmd = tokens[0].toLowerCase();
  const out: CliLine[] = [];
  let lineIdx = 0;
  const push = (kind: CliLine['kind'], text: string) => out.push(buildLine(kind, text, lineIdx++));

  if (cmd === 'clear' || cmd === 'cls') {
    return { lines: [], clear: true };
  }

  if (cmd === 'help' || cmd === '?') {
    push('output', 'Perintah CLI yang tersedia pada simulator NetLab TJKT:');
    push('muted', '  help                 Menampilkan daftar perintah ini');
    push('muted', '  ipconfig             Menampilkan konfigurasi IP/MAC perangkat aktif');
    push('muted', '  ping <ip|hostname>   Uji konektivitas ICMP melalui jalur kabel aktif');
    push('muted', '  tracert <ip|host>    Melacak hop perangkat menuju tujuan');
    push('muted', '  arp -a               Menampilkan tabel ARP dari perangkat yang terjangkau');
    push('muted', '  show ip route        Menampilkan tabel routing statis/terhubung');
    push('muted', '  show vlan            Menampilkan segmentasi VLAN & port trunk 802.1Q');
    push('muted', '  show interfaces      Menampilkan status tautan fisik (UP/DOWN)');
    push('muted', '  clear                Membersihkan layar terminal');
    return { lines: out };
  }

  if (cmd === 'ipconfig' || cmd === 'ifconfig') {
    push('output', `Konfigurasi Jaringan — ${source.hostname} (${source.label})`);
    push('muted', `  OS / Peran         : ${source.os} · ${source.role}`);
    push('muted', `  Zona / Lokasi      : ${source.zone} · ${source.floor}`);
    push('output', `  Alamat IPv4        : ${source.ip}`);
    push('output', `  Subnet Mask        : ${source.mask}`);
    push('output', `  Default Gateway    : ${source.gateway}`);
    push('output', `  Alamat MAC         : ${source.mac}`);
    if (source.vlan) {
      push('output', `  VLAN ID            : ${source.vlan}`);
    }
    return { lines: out };
  }

  if (cmd === 'ping') {
    const targetArg = tokens[1];
    if (!targetArg) {
      push('error', 'Sintaks: ping <alamat-ip atau hostname>. Contoh: ping 10.10.30.10');
      return { lines: out };
    }
    const target = findNodeByTarget(targetArg, nodes);
    if (!target) {
      push('output', `Ping request could not find host "${targetArg}".`);
      push('error', 'Cek kembali IP atau hostname perangkat pada kanvas topologi.');
      return { lines: out };
    }

    const path = findPathBfs(source.id, target.id, nodes, links);
    push('output', `Pinging ${target.ip} (${target.hostname}) with 32 bytes of data:`);

    if (!path) {
      for (let i = 0; i < 4; i++) {
        push('error', `Request timed out. (Tidak ada jalur kabel aktif menuju ${target.hostname})`);
      }
      push('muted', `Ping statistics for ${target.ip}:`);
      push('error', '    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)');
      push('muted', 'Petunjuk: Periksa kabel berstatus PUTUS (merah) pada topologi SVG.');
      return { lines: out };
    }

    const hopCount = Math.max(1, path.length - 1);
    const hasWifi = links.some(
      (l) =>
        l.active &&
        l.medium === 'Wi-Fi' &&
        path.some((p) => p.id === l.sourceId) &&
        path.some((p) => p.id === l.targetId)
    );
    const baseMs = target.id === source.id ? 0 : hopCount * 2 + (hasWifi ? 6 : 0);

    for (let i = 0; i < 4; i++) {
      const ms = target.id === source.id ? '<1' : String(baseMs + (i % 2));
      const ttl = Math.max(1, 64 - (hopCount - 1));
      push('success', `Reply from ${target.ip}: bytes=32 time=${ms}ms TTL=${ttl}`);
    }
    push('muted', `Ping statistics for ${target.ip}:`);
    push('success', `    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss), Hops = ${hopCount}`);
    return { lines: out };
  }

  if (cmd === 'tracert' || cmd === 'traceroute') {
    const targetArg = tokens[1];
    if (!targetArg) {
      push('error', 'Sintaks: tracert <alamat-ip atau hostname>. Contoh: tracert 203.0.113.1');
      return { lines: out };
    }
    const target = findNodeByTarget(targetArg, nodes);
    if (!target) {
      push('error', `Unable to resolve target system name "${targetArg}".`);
      return { lines: out };
    }

    push('output', `Tracing route to ${target.hostname} [${target.ip}]`);
    push('muted', 'over a maximum of 15 hops:');

    const path = findPathBfs(source.id, target.id, nodes, links);
    if (!path) {
      const reachable = getReachableNodes(source.id, nodes, links);
      const localGateway = reachable.find((n) => n.type === 'router' || n.type === 'switch');
      if (localGateway) {
        push('output', `  1     2 ms     2 ms     1 ms  ${localGateway.ip} [${localGateway.hostname}]`);
        push('error', `  2     *        *        *     Request timed out. Jalur menuju ${target.hostname} terputus.`);
      } else {
        push('error', '  1     *        *        *     Destination host unreachable (Antarmuka terputus).');
      }
      push('muted', 'Trace incomplete — perbaiki tautan fisik yang putus lalu ulangi perintah.');
      return { lines: out };
    }

    const hops = path.slice(1);
    if (hops.length === 0) {
      push('success', `  1    <1 ms    <1 ms    <1 ms  ${source.ip} [${source.hostname}]`);
    } else {
      hops.forEach((hop, i) => {
        const ms = (i + 1) * 2;
        push('success', `  ${i + 1}     ${ms} ms     ${ms + 1} ms     ${ms} ms  ${hop.ip} [${hop.hostname}]`);
      });
    }
    push('muted', 'Trace complete.');
    return { lines: out };
  }

  if (cmd === 'arp') {
    const reachable = getReachableNodes(source.id, nodes, links);
    push('output', `Interface: ${source.ip} --- ${source.hostname}`);
    push('muted', '  Internet Address      Physical Address      Type        Node');
    if (reachable.length === 0) {
      push('error', '  (Entri ARP kosong — perangkat terisolasi dari jaringan)');
    } else {
      reachable.forEach((n) => {
        const ipPad = n.ip.padEnd(21, ' ');
        const macPad = n.mac.padEnd(21, ' ');
        push('output', `  ${ipPad} ${macPad} dynamic     ${n.hostname}`);
      });
    }
    return { lines: out };
  }

  if (cmd === 'show') {
    const sub = tokens.slice(1).join(' ').toLowerCase();
    if (sub === 'ip route' || sub === 'route') {
      const ispLinkUp = links.some((l) => l.active && (l.sourceId === 'isp' || l.targetId === 'isp'));
      const srvLinkUp = links.some((l) => l.active && (l.sourceId === 'srv-lokal' || l.targetId === 'srv-lokal'));
      const dmzLinkUp = links.some((l) => l.active && (l.sourceId === 'srv-dmz' || l.targetId === 'srv-dmz'));
      push('output', 'Codes: C - connected, S - static, * - candidate default');
      push('output', 'C    10.10.10.0/26   is directly connected, Vlan10 (Lab Siswa Lt.1)');
      push('output', 'C    10.10.10.64/26  is directly connected, Vlan11 (Lab Siswa Lt.2)');
      push('output', 'C    10.10.20.0/27   is directly connected, Vlan20 (Ruang Guru)');
      push(srvLinkUp ? 'success' : 'error', `C    10.10.30.0/28   is ${srvLinkUp ? 'active' : 'DOWN'}, Vlan30 (Server Lokal)`);
      push(dmzLinkUp ? 'success' : 'error', `C    172.16.50.0/28  is ${dmzLinkUp ? 'active' : 'DOWN'}, ether3-DMZ`);
      push(
        ispLinkUp ? 'success' : 'error',
        `S*   0.0.0.0/0       [1/0] via 203.0.113.1 (${ispLinkUp ? 'REACHABLE' : 'UNREACHABLE'})`
      );
      return { lines: out };
    }

    if (sub === 'vlan' || sub === 'vlan brief') {
      push('output', 'VLAN  Name                  Status    Subnet            Mode');
      push('muted', '----  --------------------  --------  ----------------  ----------');
      push('output', '10    Lab-Siswa-Lt1         active    10.10.10.0/26     Access');
      push('output', '11    Lab-Siswa-Lt2         active    10.10.10.64/26    Access');
      push('output', '20    Ruang-Guru            active    10.10.20.0/27     Access');
      push('output', '30    Server-Lokal          active    10.10.30.0/28     Access');
      push('output', '99    Management-Trunk      active    10.10.99.0/28     802.1Q');
      return { lines: out };
    }

    if (sub === 'interfaces' || sub === 'int' || sub === 'interface') {
      push('output', 'Link ID             Jalur                  Media    Mode          Status');
      push('muted', '------------------  ---------------------  -------  ------------  ------');
      links.forEach((l) => {
        const src = nodes.find((n) => n.id === l.sourceId)?.hostname ?? l.sourceId;
        const dst = nodes.find((n) => n.id === l.targetId)?.hostname ?? l.targetId;
        const idPad = l.id.padEnd(18, ' ');
        const pairPad = `${src}<->${dst}`.padEnd(21, ' ');
        const medPad = l.medium.padEnd(7, ' ');
        const modePad = l.vlanMode.padEnd(12, ' ');
        push(l.active ? 'success' : 'error', `${idPad}  ${pairPad}  ${medPad}  ${modePad}  ${l.active ? 'UP' : 'DOWN'}`);
      });
      return { lines: out };
    }

    push('error', 'Sub-perintah tidak dikenali. Gunakan: show ip route | show vlan | show interfaces');
    return { lines: out };
  }

  push('error', `Perintah "${cmd}" tidak dikenali. Ketik "help" untuk daftar perintah.`);
  return { lines: out };
}
