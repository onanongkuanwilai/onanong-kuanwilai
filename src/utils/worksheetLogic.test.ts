import test from 'node:test';
import assert from 'node:assert/strict';
import { getWorksheetById } from '../data/worksheets';
import { TaggedImageItem } from '../types/worksheet';
import {
  addPinToImage,
  buildPdfFileName,
  createEmptyResponse,
  createInitialState,
  getOverallProgress,
  getWorksheetProgress,
  mergeLoadedState,
  removePinFromImage,
  toggleTagOnImage,
  validateProfileForExport,
} from './worksheetLogic';

test('initial state sets all 10 worksheets and preserves ws-2-5 drone preset without counting it as completed', () => {
  const state = createInitialState();
  assert.equal(Object.keys(state.responses).length, 10);
  const ws25 = getWorksheetById('ws-2-5');
  const prog25 = getWorksheetProgress(ws25, state.responses['ws-2-5']);
  assert.equal(prog25.status, 'not_started');
  assert.equal(prog25.percent, 0);
  assert.ok(state.responses['ws-2-5'].mediaSlots.tech_photo?.dataUrl);
});

test('worksheet progress transitions from not_started to in_progress to completed', () => {
  const ws11 = getWorksheetById('ws-1-1');
  const resp = createEmptyResponse('ws-1-1');
  assert.equal(getWorksheetProgress(ws11, resp).status, 'not_started');

  resp.fields.q1 = 'ถังหมักปุ๋ยชีวภาพอัจฉริยะ';
  const mid = getWorksheetProgress(ws11, resp);
  assert.equal(mid.status, 'in_progress');
  assert.equal(mid.filledCount, 1);
  assert.equal(mid.totalCount, 5);
  assert.equal(mid.percent, 20);

  resp.fields.q2_1 = 'ขยะอินทรีย์ล้นชุมชน';
  resp.fields.q2_2 = 'กลิ่นรบกวนหากปิดฝาไม่สนิท';
  resp.fields.q3_pros = 'ลดปริมาณขยะและได้ปุ๋ยใช้ในครัวเรือน';
  resp.fields.q3_cons = 'ต้องใช้เวลาในการย่อยสลาย';
  const done = getWorksheetProgress(ws11, resp);
  assert.equal(done.status, 'completed');
  assert.equal(done.percent, 100);
});

test('validateProfileForExport checks firstName, lastName, classroom, studentNumber', () => {
  const initial = createInitialState().profile;
  const bad = validateProfileForExport(initial);
  assert.equal(bad.valid, false);
  assert.deepEqual(bad.missingFields, ['firstName', 'lastName', 'studentNumber']);

  const ok = validateProfileForExport({
    ...initial,
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    classroom: 'ม.3/2',
    studentNumber: '15',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.missingFields.length, 0);
});

test('buildPdfFileName formats sanitized Thai filename with classroom, number, and full name', () => {
  const filename = buildPdfFileName(
    {
      firstName: 'สมชาย',
      lastName: 'ใจดี',
      classroom: 'ม.3/2',
      studentNumber: '15',
      schoolName: '',
      submittedDate: '',
    },
    'ใบงานที่ 1.1'
  );
  assert.equal(filename, 'ใบงานที่_1.1_ม.3-2_เลขที่15_สมชาย_ใจดี.pdf');
});

test('image pin tagging and tag toggling clamp coordinates and update cleanly', () => {
  const img: TaggedImageItem = {
    id: 'img-1',
    dataUrl: 'data:image/png;base64,abc',
    caption: '',
    tags: [],
    pins: [],
    sourceType: 'upload',
    createdAt: 1,
  };

  const withPin = addPinToImage(img, { x: 120, y: -5, label: 'มอเตอร์', category: 'กลไก' });
  assert.equal(withPin.pins.length, 1);
  assert.equal(withPin.pins[0].x, 98);
  assert.equal(withPin.pins[0].y, 2);
  assert.equal(withPin.pins[0].label, 'มอเตอร์');

  const withoutPin = removePinFromImage(withPin, withPin.pins[0].id);
  assert.equal(withoutPin.pins.length, 0);

  const tagged = toggleTagOnImage(withoutPin, 'พลาสติก');
  assert.deepEqual(tagged.tags, ['พลาสติก']);
  const untagged = toggleTagOnImage(tagged, 'พลาสติก');
  assert.deepEqual(untagged.tags, []);
});

test('mergeLoadedState safely recovers partial or malformed saved payloads and updates overall progress', () => {
  const merged = mergeLoadedState({
    activeWorksheetId: 'ws-1-2',
    profile: { firstName: 'กานดา', lastName: 'รักเรียน', classroom: 'ม.3/5', studentNumber: '7' },
    responses: {
      'ws-1-2': {
        fields: { q1: 'โดรนพ่นปุ๋ย', q2: 'ระบบเรียนออนไลน์', q3: 'หุ่นยนต์ผ่าตัด' },
        mediaSlots: {},
        extraImages: [],
        updatedAt: 123456,
      },
    },
  });

  assert.equal(merged.activeWorksheetId, 'ws-1-2');
  assert.equal(merged.profile.firstName, 'กานดา');
  const overall = getOverallProgress(merged);
  assert.equal(overall.completedCount, 1);
  assert.equal(overall.totalWorksheets, 10);
});
