import React from 'react';
import { CheckCircle2, Circle, Clock, RotateCcw } from 'lucide-react';
import { WORKSHEETS } from '../data/worksheets';
import { WorksheetAppState } from '../types/worksheet';
import { getOverallProgress, getWorksheetProgress } from '../utils/worksheetLogic';

interface WorksheetSidebarProps {
  state: WorksheetAppState;
  onSelectWorksheet: (id: string) => void;
  onRequestReset: () => void;
}

export const WorksheetSidebar: React.FC<WorksheetSidebarProps> = ({
  state,
  onSelectWorksheet,
  onRequestReset,
}) => {
  const overall = getOverallProgress(state);
  const unit1 = WORKSHEETS.filter((w) => w.unitId === 'unit-1');
  const unit2 = WORKSHEETS.filter((w) => w.unitId === 'unit-2');

  const renderItem = (ws: (typeof WORKSHEETS)[number]) => {
    const isActive = state.activeWorksheetId === ws.id;
    const progress = getWorksheetProgress(ws, state.responses[ws.id]);

    return (
      <button
        key={ws.id}
        type="button"
        onClick={() => onSelectWorksheet(ws.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
          isActive
            ? 'bg-teal-50/90 border-teal-600 text-slate-900'
            : 'bg-white border-transparent hover:bg-slate-50 hover:border-slate-200 text-slate-700'
        }`}
      >
        <span className="mt-0.5 shrink-0" aria-hidden="true">
          {progress.status === 'completed' ? (
            <CheckCircle2 className="w-4 h-4 text-teal-700" />
          ) : progress.status === 'in_progress' ? (
            <Clock className="w-4 h-4 text-amber-600" />
          ) : (
            <Circle className="w-4 h-4 text-slate-300" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold text-teal-800">
            {ws.kind} {ws.code}
          </span>
          <span className="block text-sm font-medium text-slate-900 leading-snug mt-0.5">
            {ws.title.replace(/^เรื่อง\s*/, '')}
          </span>
          <span className="block text-xs text-slate-500 mt-1 tabular-nums">
            {progress.status === 'completed'
              ? 'ทำครบแล้ว'
              : progress.status === 'in_progress'
              ? `กำลังทำ · ${progress.filledCount}/${progress.totalCount} ช่อง`
              : 'ยังไม่เริ่ม'}
          </span>
        </span>
      </button>
    );
  };

  return (
    <aside
      aria-label="รายการใบงานทั้งหมด"
      className="no-print w-full lg:w-72 shrink-0 flex flex-col gap-4"
    >
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            ความคืบหน้าทั้งหมด
          </h2>
          <span className="text-xs font-semibold text-teal-800 tabular-nums">
            {overall.completedCount}/{overall.totalWorksheets} ใบงาน
          </span>
        </div>
        <div
          className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={overall.overallPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="ความคืบหน้ารวม"
        >
          <div
            className="h-full bg-teal-700 transition-all duration-200"
            style={{ width: `${overall.overallPercent}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-2 tabular-nums">
          ทำเสร็จแล้ว {overall.completedCount} · กำลังทำ {overall.inProgressCount} · เฉลี่ย {overall.overallPercent}%
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-4">
        <div>
          <h3 className="px-2 text-xs font-semibold text-slate-500 mb-1.5">
            หน่วยที่ 1 · เทคโนโลยีกับชีวิตและสิ่งแวดล้อม
          </h3>
          <div className="space-y-1">{unit1.map(renderItem)}</div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <h3 className="px-2 text-xs font-semibold text-slate-500 mb-1.5">
            หน่วยที่ 2 · การแก้ปัญหาและพัฒนาเทคโนโลยี
          </h3>
          <div className="space-y-1">{unit2.map(renderItem)}</div>
        </div>

        <div className="border-t border-slate-100 pt-3 px-1">
          <button
            type="button"
            onClick={onRequestReset}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50/60 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>ล้างข้อมูลใบงานที่บันทึกไว้</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
