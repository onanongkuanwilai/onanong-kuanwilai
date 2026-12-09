import { WorksheetAppState } from '../types/worksheet';
import { createInitialState, mergeLoadedState } from './worksheetLogic';

export const STORAGE_KEY = 'm3_tech_online_worksheet_state_v1';
const IDB_NAME = 'm3_tech_worksheet_db';
const IDB_STORE = 'snapshots';
const IDB_RECORD_KEY = 'latest';

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveToIndexedDB(state: WorksheetAppState): Promise<boolean> {
  const db = await openDatabase();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(state, IDB_RECORD_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function loadFromIndexedDB(): Promise<WorksheetAppState | null> {
  const db = await openDatabase();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve(mergeLoadedState(req.result));
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function loadStateSync(): WorksheetAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return mergeLoadedState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export async function loadBestSavedState(): Promise<WorksheetAppState> {
  const local = loadStateSync();
  const idb = await loadFromIndexedDB();
  if (!idb) return local;
  const localTs = local.lastSavedAt ?? 0;
  const idbTs = idb.lastSavedAt ?? 0;
  return idbTs > localTs ? idb : local;
}

export async function saveStateAuto(
  state: WorksheetAppState
): Promise<{ ok: boolean; savedAt: number; via: 'local+idb' | 'idb' | 'none' }> {
  const savedAt = Date.now();
  const snapshot: WorksheetAppState = {
    ...state,
    lastSavedAt: savedAt,
  };

  let localOk = false;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    localOk = true;
  } catch {
    localOk = false;
  }

  const idbOk = await saveToIndexedDB(snapshot);

  if (localOk) {
    return { ok: true, savedAt, via: 'local+idb' };
  }
  if (idbOk) {
    return { ok: true, savedAt, via: 'idb' };
  }
  return { ok: false, savedAt, via: 'none' };
}

export async function clearAllSavedState(): Promise<WorksheetAppState> {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  const db = await openDatabase();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(IDB_RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return createInitialState();
}

export function compressImageFile(file: File, maxDimension = 1100, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('ข้อมูลรูปภาพไม่ถูกต้อง'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * ratio));
        const height = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('ไฟล์รูปภาพเสียหายหรือไม่รองรับ'));
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
