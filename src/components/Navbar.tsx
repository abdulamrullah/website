import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute } from '../types/tkj';

interface NavbarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { label: string; route: AppRoute; match: AppRoute[] }[] = [
  { label: 'Beranda', route: 'overview', match: ['overview'] },
  {
    label: 'Materi CP',
    route: 'element-1',
    match: ['element-1', 'element-2', 'element-3', 'element-4', 'element-5'],
  },
  { label: 'Topologi CLI', route: 'topology-cli', match: ['topology-cli'] },
  { label: 'Referensi', route: 'reference', match: ['reference'] },
  { label: 'Asesmen', route: 'assessment', match: ['assessment'] },
];

export function Navbar({ activeRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          NetLab TJKT
        </button>

        {/* Zone 2: 5 single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#475569]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.match.includes(activeRoute);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'text-[#0369A1] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-[#0369A1]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('topology-cli')}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#0369A1] px-4 py-2 text-sm font-medium text-white hover:bg-[#075985] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Buka Simulator
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex md:hidden items-center justify-center rounded-md border border-[#E2E8F0] bg-white p-2 text-[#0F172A] hover:bg-[#F6F8FA] min-h-[40px] min-w-[40px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.match.includes(activeRoute);
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium min-h-[44px] ${
                  isActive
                    ? 'bg-[#F0F9FF] text-[#0369A1] font-semibold'
                    : 'text-[#0F172A] hover:bg-[#F6F8FA]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSelect('topology-cli')}
            className="mt-2 flex w-full items-center justify-center rounded-md bg-[#0369A1] px-4 py-2.5 text-sm font-medium text-white min-h-[44px]"
          >
            Buka Simulator CLI
          </button>
        </nav>
      )}
    </header>
  );
}
