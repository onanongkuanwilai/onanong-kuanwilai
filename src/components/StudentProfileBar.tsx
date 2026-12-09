import React from 'react';
import { Check, AlertCircle } from 'lucide-react';
import { CLASSROOM_OPTIONS } from '../data/worksheets';
import { StudentProfile } from '../types/worksheet';

interface StudentProfileBarProps {
  profile: StudentProfile;
  onChange: (patch: Partial<StudentProfile>) => void;
  missingFields: Array<'firstName' | 'lastName' | 'classroom' | 'studentNumber'>;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  lastSavedAt: number | null;
}

function formatThaiTime(ts: number | null): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const StudentProfileBar: React.FC<StudentProfileBarProps> = ({
  profile,
  onChange,
  missingFields,
  saveState,
  lastSavedAt,
}) => {
  const isCustomClass =
    profile.classroom.trim().length > 0 && !CLASSROOM_OPTIONS.includes(profile.classroom);

  const hasMissing = missingFields.length > 0;

  return (
    <section
      aria-label="ข้อมูลนักเรียน"
      className="no-print bg-white border-b border-slate-200"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 flex-1">
            <div className="col-span-1">
              <label
                htmlFor="student-first-name"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                ชื่อ <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-first-name"
                type="text"
                value={profile.firstName}
                onChange={(e) => onChange({ firstName: e.target.value })}
                placeholder="เช่น สมชาย"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  missingFields.includes('firstName')
                    ? 'border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-teal-600 focus:ring-teal-100'
                }`}
              />
            </div>

            <div className="col-span-1">
              <label
                htmlFor="student-last-name"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                นามสกุล <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-last-name"
                type="text"
                value={profile.lastName}
                onChange={(e) => onChange({ lastName: e.target.value })}
                placeholder="เช่น ใจดี"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                  missingFields.includes('lastName')
                    ? 'border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-teal-600 focus:ring-teal-100'
                }`}
              />
            </div>

            <div className="col-span-1">
              <label
                htmlFor="student-classroom"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                ชั้น <span className="text-rose-600">*</span>
              </label>
              {isCustomClass ? (
                <div className="flex gap-1">
                  <input
                    id="student-classroom"
                    type="text"
                    value={profile.classroom}
                    onChange={(e) => onChange({ classroom: e.target.value })}
                    placeholder="ม.3/..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                  <button
                    type="button"
                    onClick={() => onChange({ classroom: 'ม.3/1' })}
                    className="px-2 text-xs text-slate-500 hover:text-slate-800 border border-slate-300 rounded-lg cursor-pointer"
                    title="กลับไปเลือกรายการห้อง"
                  >
                    เลือก
                  </button>
                </div>
              ) : (
                <select
                  id="student-classroom"
                  value={profile.classroom}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      onChange({ classroom: 'ม.3/' });
                    } else {
                      onChange({ classroom: e.target.value });
                    }
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 transition-colors ${
                    missingFields.includes('classroom')
                      ? 'border-rose-500 focus:ring-rose-200'
                      : 'border-slate-300 focus:border-teal-600 focus:ring-teal-100'
                  }`}
                >
                  {CLASSROOM_OPTIONS.map((room) => (
                    <option key={room} value={room}>
                      {room}
                    </option>
                  ))}
                  <option value="__custom__">ระบุห้องเอง...</option>
                </select>
              )}
            </div>

            <div className="col-span-1">
              <label
                htmlFor="student-number"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                เลขที่ <span className="text-rose-600">*</span>
              </label>
              <input
                id="student-number"
                type="text"
                inputMode="numeric"
                value={profile.studentNumber}
                onChange={(e) => onChange({ studentNumber: e.target.value })}
                placeholder="เช่น 15"
                className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 tabular-nums transition-colors ${
                  missingFields.includes('studentNumber')
                    ? 'border-rose-500 focus:ring-rose-200'
                    : 'border-slate-300 focus:border-teal-600 focus:ring-teal-100'
                }`}
              />
            </div>

            <div className="col-span-1 sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="student-school"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                โรงเรียน (ไม่บังคับ)
              </label>
              <input
                id="student-school"
                type="text"
                value={profile.schoolName}
                onChange={(e) => onChange({ schoolName: e.target.value })}
                placeholder="ชื่อโรงเรียน"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="col-span-1 sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="student-date"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                วันที่ทำใบงาน
              </label>
              <input
                id="student-date"
                type="text"
                value={profile.submittedDate}
                onChange={(e) => onChange({ submittedDate: e.target.value })}
                placeholder="ว/ด/ป"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-slate-50 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-between lg:justify-end gap-3 text-xs text-slate-600 shrink-0 pb-1">
            {hasMissing && (
              <span className="inline-flex items-center gap-1.5 text-rose-700 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบก่อนส่งออก PDF
              </span>
            )}
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1.5 text-slate-500 whitespace-nowrap"
            >
              {saveState === 'error' ? (
                <span className="text-amber-700 font-medium">
                  พื้นที่เบราว์เซอร์ใกล้เต็ม รูปบางส่วนอาจไม่ถูกเก็บ
                </span>
              ) : saveState === 'saving' ? (
                <span>กำลังบันทึกอัตโนมัติ...</span>
              ) : lastSavedAt ? (
                <>
                  <Check className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    บันทึกอัตโนมัติแล้ว · {formatThaiTime(lastSavedAt)}
                  </span>
                </>
              ) : (
                <span>พร้อมบันทึกอัตโนมัติลงเครื่องนี้</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
