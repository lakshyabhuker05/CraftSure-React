import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const UPLOAD_DIR = path.resolve(
  process.cwd(),
  process.env.UPLOAD_DIR || 'public/uploads'
);

export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

function getExtensionFromMime(mimeType, originalName = '') {
  const map = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  if (map[mimeType]) return map[mimeType];
  const ext = path.extname(originalName).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return ext === '.jpeg' ? '.jpg' : ext;
  return '.jpg';
}

/**
 * Validates file type, magic bytes, and size before storing safely on disk.
 */
export async function saveUploadedImage(file, subfolder = 'analyses') {
  if (!file || typeof file.arrayBuffer !== 'function') {
    throw new Error('No valid image file was provided.');
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please upload JPG, JPEG, PNG, or WebP.');
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Image file size must be between 1 KB and 8 MB.');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isValidImageSignature(buffer)) {
    throw new Error('Uploaded file contents do not match a valid JPG, PNG, or WebP image.');
  }

  ensureUploadDir();
  const targetFolder = path.join(UPLOAD_DIR, subfolder);
  if (!fs.existsSync(targetFolder)) {
    fs.mkdirSync(targetFolder, { recursive: true });
  }

  const ext = getExtensionFromMime(file.type, file.name || '');
  const safeId = crypto.randomBytes(8).toString('hex');
  const filename = `${Date.now()}-${safeId}${ext}`;
  const fullPath = path.join(targetFolder, filename);

  fs.writeFileSync(fullPath, buffer);

  return {
    id: `img_${safeId}`,
    filename,
    originalName: (file.name || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_'),
    mimeType: file.type,
    sizeBytes: buffer.length,
    relativeUrl: `/uploads/${subfolder}/${filename}`,
    diskPath: fullPath,
    buffer,
  };
}

/**
 * Checks JPEG, PNG, or WebP magic bytes to prevent disguised non-image uploads.
 */
export function isValidImageSignature(buffer) {
  if (!buffer || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return true;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return true;
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}
