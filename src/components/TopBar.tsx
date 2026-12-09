import React from 'react';
import { FileDown } from 'lucide-react';

interface TopBarProps {
  onSelectUnit: (unitId: 'unit-1' | 'unit-2') => void;
  onOpenOverview: () => void;
  onOpenHelp: () => void;
  onOpenExport: () => void;
  activeUnitId: 'unit-1' | 'unit-2';
}

export const TopBar: React.FC<TopBarProps> = ({
  onSelectUnit,
  onOpenOverview,
  onOpenHelp,
  onOpenExport,
  activeUnitId,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          ใบงานออนไลน์ ม.3
        </a>

        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onSelectUnit('unit-1')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeUnitId === 'unit-1'
                ? 'text-teal-700 border-teal-700 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            หน่วยที่ 1
          </button>
          <button
            type="button"
            onClick={() => onSelectUnit('unit-2')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeUnitId === 'unit-2'
                ? 'text-teal-700 border-teal-700 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            หน่วยที่ 2
          </button>
          <button
            type="button"
            onClick={onOpenOverview}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
          >
            ความคืบหน้า
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors cursor-pointer"
          >
            วิธีส่งงานครู
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>บันทึกเป็น PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
