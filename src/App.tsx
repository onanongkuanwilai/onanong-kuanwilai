import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileDown, ListFilter } from 'lucide-react';
import { HelpModal, OverviewModal, ResetConfirmModal } from './components/InfoModals';
import { PdfExportModal } from './components/PdfExportModal';
import { StudentProfileBar } from './components/StudentProfileBar';
import { TopBar } from './components/TopBar';
import { WorksheetRenderer } from './components/WorksheetRenderer';
import { WorksheetSidebar } from './components/WorksheetSidebar';
import { getWorksheetById, WORKSHEETS } from './data/worksheets';
import { StudentProfile, TaggedImageItem, WorksheetAppState } from './types/worksheet';
import {
  clearAllSavedState,
  loadBestSavedState,
  loadStateSync,
  saveStateAuto,
} from './utils/storage';
import { createEmptyResponse, validateProfileForExport } from './utils/worksheetLogic';

export default function App() {
  const [state, setState] = useState<WorksheetAppState>(() => loadStateSync());
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>(() =>
    loadStateSync().lastSavedAt ? 'saved' : 'idle'
  );
  const [showMissingHighlight, setShowMissingHighlight] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const latestStateRef = useRef<WorksheetAppState>(state);
  latestStateRef.current = state;
  const hasUserEditedRef = useRef(false);

  // Hydrate richer IndexedDB snapshot if newer than localStorage
  useEffect(() => {
    let mounted = true;
    loadBestSavedState().then((best) => {
      if (!mounted || hasUserEditedRef.current) return;
      if ((best.lastSavedAt ?? 0) > (latestStateRef.current.lastSavedAt ?? 0)) {
        setState(best);
        setSaveState('saved');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Debounced auto-save on state edits
  useEffect(() => {
    if (!hasUserEditedRef.current) return;
    setSaveState('saving');
    const timer = window.setTimeout(async () => {
      const res = await saveStateAuto(latestStateRef.current);
      if (res.ok) {
        setSaveState('saved');
        setState((prev) => ({ ...prev, lastSavedAt: res.savedAt }));
      } else {
        setSaveState('error');
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    state.profile,
    state.responses,
    state.activeWorksheetId,
  ]);

  // Flush save synchronously on page hide / unload so unfinished work is never lost
  useEffect(() => {
    const flush = () => {
      if (!hasUserEditedRef.current) return;
      try {
        localStorage.setItem(
          'm3_tech_online_worksheet_state_v1',
          JSON.stringify({ ...latestStateRef.current, lastSavedAt: Date.now() })
        );
      } catch {
        // ignore quota fallback on unload
      }
    };
    window.addEventListener('beforeunload', flush);
    return () => window.removeEventListener('beforeunload', flush);
  }, []);

  const activeWorksheet = useMemo(
    () => getWorksheetById(state.activeWorksheetId),
    [state.activeWorksheetId]
  );

  const activeIndex = useMemo(
    () => WORKSHEETS.findIndex((w) => w.id === activeWorksheet.id),
    [activeWorksheet.id]
  );

  const activeResponse = useMemo(
    () => state.responses[activeWorksheet.id] ?? createEmptyResponse(activeWorksheet.id),
    [state.responses, activeWorksheet.id]
  );

  const validation = useMemo(
    () => validateProfileForExport(state.profile),
    [state.profile]
  );

  const handleProfileChange = useCallback((patch: Partial<StudentProfile>) => {
    hasUserEditedRef.current = true;
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const handleSelectWorksheet = useCallback((id: string) => {
    hasUserEditedRef.current = true;
    setState((prev) => ({ ...prev, activeWorksheetId: id }));
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectUnit = useCallback((unitId: 'unit-1' | 'unit-2') => {
    const first = WORKSHEETS.find((w) => w.unitId === unitId);
    if (first) {
      handleSelectWorksheet(first.id);
    }
  }, [handleSelectWorksheet]);

  const handleFieldChange = useCallback(
    (key: string, value: string) => {
      hasUserEditedRef.current = true;
      setState((prev) => {
        const current =
          prev.responses[activeWorksheet.id] ?? createEmptyResponse(activeWorksheet.id);
        return {
          ...prev,
          responses: {
            ...prev.responses,
            [activeWorksheet.id]: {
              ...current,
              fields: { ...current.fields, [key]: value },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [activeWorksheet.id]
  );

  const handleMediaChange = useCallback(
    (slotKey: string, value: TaggedImageItem | null) => {
      hasUserEditedRef.current = true;
      setState((prev) => {
        const current =
          prev.responses[activeWorksheet.id] ?? createEmptyResponse(activeWorksheet.id);
        return {
          ...prev,
          responses: {
            ...prev.responses,
            [activeWorksheet.id]: {
              ...current,
              mediaSlots: { ...current.mediaSlots, [slotKey]: value },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [activeWorksheet.id]
  );

  const handleExtraImagesChange = useCallback(
    (images: TaggedImageItem[]) => {
      hasUserEditedRef.current = true;
      setState((prev) => {
        const current =
          prev.responses[activeWorksheet.id] ?? createEmptyResponse(activeWorksheet.id);
        return {
          ...prev,
          responses: {
            ...prev.responses,
            [activeWorksheet.id]: {
              ...current,
              extraImages: images,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    [activeWorksheet.id]
  );

  const handleOpenExport = () => {
    if (!validation.valid) {
      setShowMissingHighlight(true);
    }
    setIsExportOpen(true);
  };

  const handleFocusProfile = () => {
    setShowMissingHighlight(true);
    const firstMissing = validation.missingFields[0];
    const targetId =
      firstMissing === 'firstName'
        ? 'student-first-name'
        : firstMissing === 'lastName'
        ? 'student-last-name'
        : firstMissing === 'classroom'
        ? 'student-classroom'
        : 'student-number';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById(targetId)?.focus();
    }, 150);
  };

  const handleConfirmReset = async () => {
    hasUserEditedRef.current = false;
    const fresh = await clearAllSavedState();
    setState(fresh);
    setSaveState('idle');
    setShowMissingHighlight(false);
    setIsResetOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8]">
      <TopBar
        activeUnitId={activeWorksheet.unitId}
        onSelectUnit={handleSelectUnit}
        onOpenOverview={() => setIsOverviewOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenExport={handleOpenExport}
      />

      <StudentProfileBar
        profile={state.profile}
        onChange={handleProfileChange}
        missingFields={showMissingHighlight ? validation.missingFields : []}
        saveState={saveState}
        lastSavedAt={state.lastSavedAt}
      />

      {/* Mobile Worksheet Switcher */}
      <div className="no-print lg:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <ListFilter className="w-4 h-4 text-teal-700" aria-hidden="true" />
          <span>
            เลือกใบงาน ({activeWorksheet.kind} {activeWorksheet.code})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setIsOverviewOpen(true)}
          className="text-xs font-medium text-teal-800 hover:underline cursor-pointer"
        >
          ดูความคืบหน้าทั้งหมด
        </button>
      </div>

      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 flex-1">
        <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
          <WorksheetSidebar
            state={state}
            onSelectWorksheet={handleSelectWorksheet}
            onRequestReset={() => setIsResetOpen(true)}
          />
        </div>

        <main className="flex-1 min-w-0 space-y-5">
          <WorksheetRenderer
            definition={activeWorksheet}
            response={activeResponse}
            profile={state.profile}
            onFieldChange={handleFieldChange}
            onMediaChange={handleMediaChange}
            onExtraImagesChange={handleExtraImagesChange}
          />

          {/* Worksheet Bottom Stepper */}
          <div className="no-print bg-white rounded-xl border border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) handleSelectWorksheet(WORKSHEETS[activeIndex - 1].id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>ใบงานก่อนหน้า</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenExport}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                <span>ตรวจทานและบันทึกเป็น PDF</span>
              </button>
            </div>

            <button
              type="button"
              disabled={activeIndex >= WORKSHEETS.length - 1}
              onClick={() => {
                if (activeIndex < WORKSHEETS.length - 1) {
                  handleSelectWorksheet(WORKSHEETS[activeIndex + 1].id);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>ใบงานถัดไป</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </main>
      </div>

      <PdfExportModal
        isOpen={isExportOpen}
        state={state}
        activeWorksheet={activeWorksheet}
        onClose={() => setIsExportOpen(false)}
        onFocusProfile={handleFocusProfile}
      />

      <OverviewModal
        isOpen={isOverviewOpen}
        state={state}
        onSelectWorksheet={handleSelectWorksheet}
        onClose={() => setIsOverviewOpen(false)}
      />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <ResetConfirmModal
        isOpen={isResetOpen}
        onCancel={() => setIsResetOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
