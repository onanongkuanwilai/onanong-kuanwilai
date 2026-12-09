import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FileDown, Loader2, Printer, X } from 'lucide-react';
import { WORKSHEETS } from '../data/worksheets';
import { WorksheetAppState, WorksheetDefinition } from '../types/worksheet';
import { exportPrintContainerToPdf } from '../utils/pdfExporter';
import {
  buildPdfFileName,
  getWorksheetProgress,
  validateProfileForExport,
} from '../utils/worksheetLogic';
import { PdfPrintView } from './PdfPrintView';

interface PdfExportModalProps {
  isOpen: boolean;
  state: WorksheetAppState;
  activeWorksheet: WorksheetDefinition;
  onClose: () => void;
  onFocusProfile: () => void;
}

export const PdfExportModal: React.FC<PdfExportModalProps> = ({
  isOpen,
  state,
  activeWorksheet,
  onClose,
  onFocusProfile,
}) => {
  const [scope, setScope] = useState<'current' | 'started' | 'all'>('current');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessName, setExportSuccessName] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const printRootRef = useRef<HTMLDivElement | null>(null);

  if (!isOpen) return null;

  const validation = validateProfileForExport(state.profile);
  const startedWorksheets = WORKSHEETS.filter(
    (w) => getWorksheetProgress(w, state.responses[w.id]).status !== 'not_started'
  );

  const selectedWorksheets =
    scope === 'current'
      ? [activeWorksheet]
      : scope === 'started'
      ? startedWorksheets.length > 0
        ? startedWorksheets
        : [activeWorksheet]
      : WORKSHEETS;

  const scopeLabel =
    scope === 'current'
      ? `${activeWorksheet.kind}_${activeWorksheet.code}`
      : scope === 'started'
      ? 'รวมใบงานที่ทำแล้ว'
      : 'รวมใบงานทั้งหมด';

  const outputFileName = buildPdfFileName(state.profile, scopeLabel);

  const handleDownloadPdf = async () => {
    if (!validation.valid) {
      onClose();
      onFocusProfile();
      return;
    }
    if (!printRootRef.current) return;
    setIsExporting(true);
    setExportError(null);
    setExportSuccessName(null);
    try {
      await exportPrintContainerToPdf(printRootRef.current, outputFileName);
      setExportSuccessName(outputFileName);
    } catch (err) {
      setExportError(
        err instanceof Error
          ? err.message
          : 'เกิดข้อผิดพลาดในการสร้างไฟล์ PDF กรุณาลองใหม่อีกครั้ง'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="pdf-modal-title" className="font-display text-lg font-bold text-slate-900">
              บันทึกใบงานเป็นไฟล์ PDF ส่งครู
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ตรวจสอบตัวอย่างเอกสาร A4 และชื่อไฟล์ก่อนดาวน์โหลด
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างส่งออก PDF"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 space-y-3">
          {!validation.valid && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-900"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                <span>
                  กรุณากรอกข้อมูลนักเรียนให้ครบก่อนบันทึก PDF (ยังขาด:{' '}
                  <strong>{validation.missingLabels.join(', ')}</strong>)
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onFocusProfile();
                }}
                className="px-3 py-1 rounded-md bg-rose-700 text-white text-xs font-medium hover:bg-rose-800 cursor-pointer"
              >
                ไปกรอกข้อมูล
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="เลือกขอบเขตใบงาน">
              <button
                type="button"
                onClick={() => setScope('current')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  scope === 'current'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                เฉพาะใบงานนี้ ({activeWorksheet.code})
              </button>
              <button
                type="button"
                onClick={() => setScope('started')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer tabular-nums ${
                  scope === 'started'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                ใบงานที่ทำแล้วทั้งหมด ({startedWorksheets.length})
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer tabular-nums ${
                  scope === 'all'
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                ทุกใบงาน ({WORKSHEETS.length})
              </button>
            </div>

            <div className="text-xs text-slate-600 truncate max-w-full">
              ชื่อไฟล์: <span className="font-semibold text-slate-900">{outputFileName}</span>
            </div>
          </div>

          {exportSuccessName && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-medium text-emerald-900"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>บันทึกไฟล์ {exportSuccessName} สำเร็จแล้ว สามารถนำไปส่งครูได้เลย</span>
            </div>
          )}

          {exportError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-900"
            >
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
              <span>{exportError}</span>
            </div>
          )}
        </div>

        {/* Scrollable A4 Preview */}
        <div className="flex-1 overflow-y-auto bg-slate-200/70 p-4 sm:p-6">
          <div ref={printRootRef} className="overflow-x-auto">
            <PdfPrintView
              worksheets={selectedWorksheets}
              responses={state.responses}
              profile={state.profile}
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>สั่งพิมพ์ / Save PDF ผ่านเบราว์เซอร์</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              กลับไปแก้ไข
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>กำลังสร้างไฟล์ PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" aria-hidden="true" />
                  <span>ดาวน์โหลดไฟล์ .PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
