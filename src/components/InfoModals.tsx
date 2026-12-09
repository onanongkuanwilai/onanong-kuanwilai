import React from 'react';
import { CheckCircle2, Clock, Circle, X } from 'lucide-react';
import { WORKSHEETS } from '../data/worksheets';
import { WorksheetAppState } from '../types/worksheet';
import { getOverallProgress, getWorksheetProgress } from '../utils/worksheetLogic';

interface OverviewModalProps {
  isOpen: boolean;
  state: WorksheetAppState;
  onSelectWorksheet: (id: string) => void;
  onClose: () => void;
}

export const OverviewModal: React.FC<OverviewModalProps> = ({
  isOpen,
  state,
  onSelectWorksheet,
  onClose,
}) => {
  if (!isOpen) return null;
  const overall = getOverallProgress(state);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="overview-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="overview-modal-title" className="font-display text-lg font-bold text-slate-900">
              สรุปความคืบหน้าใบงานทั้งหมด
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              ทำครบแล้ว {overall.completedCount} จาก {overall.totalWorksheets} ใบงาน (เฉลี่ย{' '}
              {overall.overallPercent}%)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างความคืบหน้า"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-2.5">
          {WORKSHEETS.map((ws) => {
            const prog = getWorksheetProgress(ws, state.responses[ws.id]);
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => {
                  onSelectWorksheet(ws.id);
                  onClose();
                }}
                className="w-full text-left rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {prog.status === 'completed' ? (
                    <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                  ) : prog.status === 'in_progress' ? (
                    <Clock className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {ws.kind} {ws.code} {ws.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{ws.unitTitle}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <span
                    className={`text-xs font-semibold ${
                      prog.status === 'completed'
                        ? 'text-teal-800'
                        : prog.status === 'in_progress'
                        ? 'text-amber-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {prog.percent}%
                  </span>
                  <p className="text-[11px] text-slate-500">
                    {prog.filledCount}/{prog.totalCount} ช่อง
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="help-modal-title" className="font-display text-lg font-bold text-slate-900">
            วิธีทำใบงานและส่งไฟล์ PDF ให้คุณครู
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างวิธีใช้งาน"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3.5 text-sm text-slate-700 leading-relaxed">
          <div>
            <p className="font-semibold text-slate-900">1. กรอกข้อมูลส่วนตัวด้านบน</p>
            <p className="text-xs text-slate-600 mt-0.5">
              กรอก ชื่อ นามสกุล ชั้น และเลขที่ ให้ครบถ้วน ข้อมูลจะแสดงบนหัวใบงานทุกแผ่นโดยอัตโนมัติ
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">2. ทำใบงาน แนบรูปภาพ และปักหมุดแท็ก</p>
            <p className="text-xs text-slate-600 mt-0.5">
              พิมพ์คำตอบ วาดผังวงจร/ร่างภาพ หรืออัปโหลดรูปภาพจากเครื่อง แล้วกดปุ่ม “ปักหมุดแท็กบนรูปภาพ” เพื่อชี้จุดสำคัญและใส่แท็กคำอธิบายได้
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">3. บันทึกอัตโนมัติ ทำต่อได้ทันที</p>
            <p className="text-xs text-slate-600 mt-0.5">
              ทุกคำตอบและรูปภาพจะถูกบันทึกลงในเบราว์เซอร์ของเครื่องนี้โดยอัตโนมัติ หากยังทำไม่เสร็จ สามารถปิดหน้าเว็บแล้วกลับมาเปิดทำต่อได้เหมือนเดิม
            </p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">4. บันทึกเป็นไฟล์ .PDF ส่งครู</p>
            <p className="text-xs text-slate-600 mt-0.5">
              เมื่อทำเสร็จแล้ว กดปุ่ม “บันทึกเป็น PDF” ด้านบนขวา เลือกส่งออกเฉพาะใบงานนี้หรือรวมทุกใบงานที่ทำแล้ว จากนั้นกด “ดาวน์โหลดไฟล์ .PDF” เพื่อนำไปส่งครู
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
          >
            เข้าใจแล้ว
          </button>
        </div>
      </div>
    </div>
  );
};

interface ResetConfirmModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-5 space-y-4">
        <h2 id="reset-modal-title" className="font-display text-base font-bold text-slate-900">
          ยืนยันการล้างข้อมูลใบงานทั้งหมด
        </h2>
        <p className="text-sm text-slate-600">
          คำตอบ รูปภาพ และแท็กทั้งหมดที่บันทึกไว้ในเครื่องนี้จะถูกลบออกทั้งหมด และไม่สามารถกู้คืนได้
        </p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-rose-700 text-white text-sm font-medium hover:bg-rose-800 cursor-pointer"
          >
            ล้างข้อมูลทั้งหมด
          </button>
        </div>
      </div>
    </div>
  );
};
