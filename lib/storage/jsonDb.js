import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), process.env.DATA_DIR || 'data');

const COLLECTIONS = [
  'users',
  'artisans',
  'products',
  'odopRecords',
  'giRecords',
  'uploadedImages',
  'imageAnalyses',
  'verificationHistory',
  'notifications',
  'adminLogs',
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function getFilePath(collection) {
  if (!COLLECTIONS.includes(collection)) {
    throw new Error(`Unknown collection: ${collection}`);
  }
  ensureDir(DATA_DIR);
  return path.join(DATA_DIR, `${collection}.json`);
}

/**
 * Reads a JSON collection safely. Returns an empty array if missing.
 */
export function readCollection(collection) {
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`Failed reading ${collection}.json:`, err);
    return [];
  }
}

/**
 * Atomically writes a JSON collection using a temp file + rename.
 */
export function writeCollection(collection, data) {
  const filePath = getFilePath(collection);
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, filePath);
  return data;
}

/**
 * Finds a single item by predicate or id.
 */
export function findById(collection, id) {
  const items = readCollection(collection);
  return items.find((item) => item.id === id) || null;
}

/**
 * Inserts a new record into a collection.
 */
export function insertRecord(collection, record) {
  const items = readCollection(collection);
  items.unshift(record);
  writeCollection(collection, items);
  return record;
}

/**
 * Updates an existing record by id.
 */
export function updateRecord(collection, id, patch) {
  const items = readCollection(collection);
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const updated = {
    ...items[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  items[idx] = updated;
  writeCollection(collection, items);
  return updated;
}

/**
 * Deletes a record by id.
 */
export function deleteRecord(collection, id) {
  const items = readCollection(collection);
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  writeCollection(collection, next);
  return true;
}

export function getDataDir() {
  ensureDir(DATA_DIR);
  return DATA_DIR;
}

export { COLLECTIONS };
