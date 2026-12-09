export type UnitId = 'unit-1' | 'unit-2';

export interface StudentProfile {
  firstName: string;
  lastName: string;
  classroom: string;
  studentNumber: string;
  schoolName: string;
  submittedDate: string;
}

export interface ImagePinTag {
  id: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  label: string;
  category?: string;
}

export interface TaggedImageItem {
  id: string;
  dataUrl: string;
  caption: string;
  tags: string[];
  pins: ImagePinTag[];
  sourceType: 'upload' | 'sketch' | 'preset';
  createdAt: number;
}

export interface WorksheetResponse {
  fields: Record<string, string>;
  mediaSlots: Record<string, TaggedImageItem | null>;
  extraImages: TaggedImageItem[];
  updatedAt: number | null;
}

export interface WorksheetAppState {
  version: number;
  activeWorksheetId: string;
  profile: StudentProfile;
  responses: Record<string, WorksheetResponse>;
  lastSavedAt: number | null;
}

export type WorksheetKind = 'ใบงานที่' | 'ใบกิจกรรมที่';

export type WorksheetLayoutType =
  | 'ws-1-1'
  | 'ws-1-2'
  | 'ws-1-3'
  | 'act-2-1'
  | 'act-2-2'
  | 'ws-2-1'
  | 'ws-2-2'
  | 'ws-2-3'
  | 'ws-2-4'
  | 'ws-2-5';

export interface WorksheetDefinition {
  id: WorksheetLayoutType;
  unitId: UnitId;
  unitTitle: string;
  kind: WorksheetKind;
  code: string;
  title: string;
  instruction: string;
  phaseBadge: 'ระหว่างทาง' | 'ปลายทาง';
  requiredFieldKeys: string[];
  requiredMediaKeys: string[];
  suggestedImageTags: string[];
}

export type CompletionStatus = 'not_started' | 'in_progress' | 'completed';

export interface WorksheetProgress {
  status: CompletionStatus;
  filledCount: number;
  totalCount: number;
  percent: number;
}
