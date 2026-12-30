import { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { CHEATSHEET_ENTRIES, CP_ELEMENTS } from '../data/cpFaseF';
import type { CheatsheetEntry, CpElementId } from '../types/tkj';

export function ReferenceLibrary() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Semua' | CheatsheetEntry['category']>('Semua');
  const [elementFilter, setElementFilter] = useState<'all' | CpElementId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHEATSHEET_ENTRIES.filter((entry) => {
      if (category !== 'Semua' && entry.category !== category) return false;
      if (elementFilter !== 'all' && entry.elementId !== elementFilter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        (entry.code?.toLowerCase().includes(q) ?? false) ||
        (entry.port?.toLowerCase().includes(q) ?? false) ||
        (entry.platform?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, category, elementFilter]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6 pb-16">
      <div className="space-y-1.5 border-b border-[#E2E8F0] pb-5">
        <p className="text-xs font-medium text-[#0369A1]">
          Referensi Cepat Praktik Lab · Selaras SKKNI
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Cheatsheet CLI, Port Layanan & Glosarium TKJ
        </h1>
        <p className="text-sm text-[#475569] max-w-3xl">
          Cari perintah konfigurasi Cisco IOS, MikroTik RouterOS, Linux Server, daftar port standar, serta istilah teknis Fase F dengan salin satu klik.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari perintah, port, atau istilah (mis. trunk, 443, DMZ)"
            className="w-full rounded-md border border-[#E2E8F0] bg-white pl-9 pr-3 py-2 text-sm text-[#0F172A] min-h-[42px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-lg bg-[#E2E8F0]/60 p-1">
            {(['Semua', 'CLI', 'Port', 'Glosarium'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium min-h-[34px] cursor-pointer ${
                  category === cat
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            value={elementFilter === 'all' ? 'all' : String(elementFilter)}
            onChange={(e) =>
              setElementFilter(
                e.target.value === 'all' ? 'all' : (Number(e.target.value) as CpElementId)
              )
            }
            aria-label="Filter berdasarkan Elemen CP"
            className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] min-h-[40px]"
          >
            <option value="all">Semua Elemen CP</option>
            {CP_ELEMENTS.map((el) => (
              <option key={el.id} value={el.id}>
                Elemen {el.id}: {el.shortTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-[#475569] tabular-nums">
        Menampilkan {filtered.length} entri referensi
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#475569]">
          Tidak ada referensi yang cocok dengan kata kunci &quot;{query}&quot;.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                  <span>
                    {entry.category}
                    {entry.platform ? ` · ${entry.platform}` : ''}
                    {entry.protocol ? ` · ${entry.protocol}` : ''}
                    {' · '}Elemen {entry.elementId}
                  </span>
                  {entry.port && (
                    <span className="font-mono font-semibold text-[#0369A1]">
                      Port {entry.port}
                    </span>
                  )}
                </div>
                <h2 className="text-base font-semibold text-[#0F172A]">{entry.title}</h2>
                <p className="text-sm text-[#475569] leading-relaxed">{entry.description}</p>
              </div>

              {entry.code && (
                <div className="rounded-lg bg-[#0B1220] p-3.5 space-y-2">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, entry.code!)}
                      className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 cursor-pointer min-h-[28px]"
                    >
                      {copiedId === entry.id ? (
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
                  <pre className="font-mono text-xs text-slate-200 overflow-x-auto terminal-scroll leading-relaxed">
                    {entry.code}
                  </pre>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
