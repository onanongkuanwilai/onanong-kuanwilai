import { DEFAULT_DRONE_IMAGE_PATH, WORKSHEETS } from '../data/worksheets';
import {
  ImagePinTag,
  StudentProfile,
  TaggedImageItem,
  WorksheetAppState,
  WorksheetDefinition,
  WorksheetProgress,
  WorksheetResponse,
} from '../types/worksheet';

export const STATE_VERSION = 1;

export function createEmptyResponse(worksheetId?: string): WorksheetResponse {
  const mediaSlots: Record<string, TaggedImageItem | null> = {};
  if (worksheetId === 'ws-2-5') {
    mediaSlots.tech_photo = {
      id: 'preset-drone-2-5',
      dataUrl: DEFAULT_DRONE_IMAGE_PATH,
      caption: 'ภาพตัวอย่างเทคโนโลยี: อากาศยานไร้คนขับ (โดรน)',
      tags: ['โดรน', 'ตัวอย่างใบงาน'],
      pins: [],
      sourceType: 'preset',
      createdAt: 0,
    };
  }
  return {
    fields: {},
    mediaSlots,
    extraImages: [],
    updatedAt: null,
  };
}

export function createInitialState(): WorksheetAppState {
  const responses: Record<string, WorksheetResponse> = {};
  for (const ws of WORKSHEETS) {
    responses[ws.id] = createEmptyResponse(ws.id);
  }
  const today = new Date();
  const thaiDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear() + 543}`;
  return {
    version: STATE_VERSION,
    activeWorksheetId: WORKSHEETS[0].id,
    profile: {
      firstName: '',
      lastName: '',
      classroom: 'ม.3/1',
      studentNumber: '',
      schoolName: '',
      submittedDate: thaiDate,
    },
    responses,
    lastSavedAt: null,
  };
}

export function mergeLoadedState(raw: unknown): WorksheetAppState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') {
    return base;
  }
  const candidate = raw as Partial<WorksheetAppState>;

  const profile: StudentProfile = {
    ...base.profile,
    ...(candidate.profile && typeof candidate.profile === 'object' ? candidate.profile : {}),
  };

  const responses: Record<string, WorksheetResponse> = { ...base.responses };
  if (candidate.responses && typeof candidate.responses === 'object') {
    for (const ws of WORKSHEETS) {
      const savedResp = candidate.responses[ws.id];
      if (savedResp && typeof savedResp === 'object') {
        responses[ws.id] = {
          fields:
            savedResp.fields && typeof savedResp.fields === 'object' ? { ...savedResp.fields } : {},
          mediaSlots: {
            ...base.responses[ws.id].mediaSlots,
            ...(savedResp.mediaSlots && typeof savedResp.mediaSlots === 'object'
              ? savedResp.mediaSlots
              : {}),
          },
          extraImages: Array.isArray(savedResp.extraImages) ? savedResp.extraImages : [],
          updatedAt: typeof savedResp.updatedAt === 'number' ? savedResp.updatedAt : null,
        };
      }
    }
  }

  const validActive = WORKSHEETS.some((w) => w.id === candidate.activeWorksheetId)
    ? (candidate.activeWorksheetId as string)
    : base.activeWorksheetId;

  return {
    version: STATE_VERSION,
    activeWorksheetId: validActive,
    profile,
    responses,
    lastSavedAt: typeof candidate.lastSavedAt === 'number' ? candidate.lastSavedAt : null,
  };
}

function isMediaSlotFilled(item: TaggedImageItem | null | undefined): boolean {
  if (!item || !item.dataUrl) return false;
  if (item.sourceType === 'preset') {
    return item.pins.length > 0;
  }
  return true;
}

export function getWorksheetProgress(
  def: WorksheetDefinition,
  response?: WorksheetResponse
): WorksheetProgress {
  const safeResp = response ?? createEmptyResponse(def.id);
  const totalCount = def.requiredFieldKeys.length + def.requiredMediaKeys.length;

  let filledCount = 0;
  for (const key of def.requiredFieldKeys) {
    const val = safeResp.fields[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      filledCount += 1;
    }
  }

  for (const key of def.requiredMediaKeys) {
    if (isMediaSlotFilled(safeResp.mediaSlots[key])) {
      filledCount += 1;
    }
  }

  // Extra attached images or optional fields still count as started
  const hasAnyOtherWork =
    safeResp.extraImages.length > 0 ||
    Object.values(safeResp.fields).some((v) => typeof v === 'string' && v.trim().length > 0) ||
    Object.values(safeResp.mediaSlots).some((m) => isMediaSlotFilled(m));

  if (totalCount === 0) {
    return {
      status: hasAnyOtherWork ? 'completed' : 'not_started',
      filledCount: hasAnyOtherWork ? 1 : 0,
      totalCount: 1,
      percent: hasAnyOtherWork ? 100 : 0,
    };
  }

  const percent = Math.round((filledCount / totalCount) * 100);
  if (filledCount === 0 && !hasAnyOtherWork) {
    return { status: 'not_started', filledCount: 0, totalCount, percent: 0 };
  }
  if (filledCount >= totalCount) {
    return { status: 'completed', filledCount, totalCount, percent: 100 };
  }
  return {
    status: 'in_progress',
    filledCount,
    totalCount,
    percent: Math.max(percent, hasAnyOtherWork ? 5 : 0),
  };
}

export function getOverallProgress(state: WorksheetAppState): {
  completedCount: number;
  inProgressCount: number;
  startedCount: number;
  totalWorksheets: number;
  overallPercent: number;
} {
  let completedCount = 0;
  let inProgressCount = 0;
  let sumPercent = 0;

  for (const ws of WORKSHEETS) {
    const prog = getWorksheetProgress(ws, state.responses[ws.id]);
    if (prog.status === 'completed') completedCount += 1;
    if (prog.status === 'in_progress') inProgressCount += 1;
    sumPercent += prog.percent;
  }

  return {
    completedCount,
    inProgressCount,
    startedCount: completedCount + inProgressCount,
    totalWorksheets: WORKSHEETS.length,
    overallPercent: Math.round(sumPercent / WORKSHEETS.length),
  };
}

export interface ProfileValidationResult {
  valid: boolean;
  missingFields: Array<'firstName' | 'lastName' | 'classroom' | 'studentNumber'>;
  missingLabels: string[];
}

export function validateProfileForExport(profile: StudentProfile): ProfileValidationResult {
  const missingFields: ProfileValidationResult['missingFields'] = [];
  const missingLabels: string[] = [];

  if (!profile.firstName.trim()) {
    missingFields.push('firstName');
    missingLabels.push('ชื่อ');
  }
  if (!profile.lastName.trim()) {
    missingFields.push('lastName');
    missingLabels.push('นามสกุล');
  }
  if (!profile.classroom.trim()) {
    missingFields.push('classroom');
    missingLabels.push('ชั้น');
  }
  if (!profile.studentNumber.trim()) {
    missingFields.push('studentNumber');
    missingLabels.push('เลขที่');
  }

  return {
    valid: missingFields.length === 0,
    missingFields,
    missingLabels,
  };
}

export function sanitizeFilenamePart(value: string): string {
  return value
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '_');
}

export function buildPdfFileName(profile: StudentProfile, scopeLabel: string): string {
  const classroom = sanitizeFilenamePart(profile.classroom || 'ม3');
  const num = sanitizeFilenamePart(profile.studentNumber || '00');
  const first = sanitizeFilenamePart(profile.firstName || 'นักเรียน');
  const last = sanitizeFilenamePart(profile.lastName || '');
  const scope = sanitizeFilenamePart(scopeLabel || 'ใบงาน');
  const namePart = last ? `${first}_${last}` : first;
  return `${scope}_${classroom}_เลขที่${num}_${namePart}.pdf`;
}

export function addPinToImage(image: TaggedImageItem, pin: Omit<ImagePinTag, 'id'>): TaggedImageItem {
  const clampedX = Math.max(2, Math.min(98, Number(pin.x.toFixed(1))));
  const clampedY = Math.max(2, Math.min(98, Number(pin.y.toFixed(1))));
  const cleanLabel = pin.label.trim();
  if (!cleanLabel) return image;
  const newPin: ImagePinTag = {
    id: `pin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    x: clampedX,
    y: clampedY,
    label: cleanLabel,
    category: pin.category?.trim() || undefined,
  };
  return {
    ...image,
    pins: [...image.pins, newPin],
  };
}

export function removePinFromImage(image: TaggedImageItem, pinId: string): TaggedImageItem {
  return {
    ...image,
    pins: image.pins.filter((p) => p.id !== pinId),
  };
}

export function toggleTagOnImage(image: TaggedImageItem, tag: string): TaggedImageItem {
  const clean = tag.trim();
  if (!clean) return image;
  const exists = image.tags.includes(clean);
  return {
    ...image,
    tags: exists ? image.tags.filter((t) => t !== clean) : [...image.tags, clean],
  };
}
