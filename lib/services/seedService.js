import fs from 'fs';
import path from 'path';
import {
  COLLECTIONS,
  getDataDir,
  readCollection,
  writeCollection,
} from '@/lib/storage/jsonDb';
import { buildSeedDataset } from '@/lib/data/seedData';

let seededChecked = false;

/**
 * Ensures all JSON collections exist and are populated with initial demo records
 * if the database directory is empty or missing.
 */
export function ensureDatabaseSeeded(force = false) {
  if (seededChecked && !force) return;

  const dataDir = getDataDir();
  const usersPath = path.join(dataDir, 'users.json');
  const productsPath = path.join(dataDir, 'products.json');

  const needsSeed =
    force ||
    !fs.existsSync(usersPath) ||
    !fs.existsSync(productsPath) ||
    readCollection('products').length === 0;

  if (needsSeed) {
    const dataset = buildSeedDataset();
    for (const col of COLLECTIONS) {
      writeCollection(col, dataset[col] || []);
    }
  }

  seededChecked = true;
}
