import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 1920;
export const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

export type DetectedFileKind = 'jpeg' | 'png' | 'webp' | 'gif' | 'pdf';

export class UploadValidationError extends Error {
  status: number;

  constructor(message: string, status = 422) {
    super(message);
    this.name = 'UploadValidationError';
    this.status = status;
  }
}

export function detectFileKind(buf: Buffer): DetectedFileKind | null {
  if (!buf || buf.length < 4) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'webp';
  }

  // GIF: GIF87a or GIF89a
  if (
    buf.length >= 6 &&
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return 'gif';
  }

  // PDF: %PDF-
  if (
    buf.length >= 5 &&
    buf[0] === 0x25 &&
    buf[1] === 0x50 &&
    buf[2] === 0x44 &&
    buf[3] === 0x46 &&
    buf[4] === 0x2d
  ) {
    return 'pdf';
  }

  return null;
}

const IMAGE_MIME_MAP: Record<Exclude<DetectedFileKind, 'pdf'>, string[]> = {
  jpeg: ['image/jpeg', 'image/jpg'],
  png: ['image/png'],
  webp: ['image/webp'],
  gif: ['image/gif'],
};

export interface SavedUploadResult {
  url: string;
  filename: string;
  mimeType: 'image/webp' | 'application/pdf';
  size: number;
}

export async function processAndSaveUpload(input: {
  buffer: Buffer;
  mimeType?: string;
}): Promise<SavedUploadResult> {
  const { buffer, mimeType } = input;
  if (!buffer || buffer.length === 0) {
    throw new UploadValidationError('Fayl bo‘sh bo‘lmasligi kerak', 400);
  }

  const normalizedMime = mimeType?.trim().toLowerCase() || '';
  if (
    normalizedMime === 'image/svg+xml' ||
    normalizedMime === 'text/html' ||
    normalizedMime === 'application/javascript' ||
    normalizedMime === 'text/javascript' ||
    normalizedMime === 'application/x-msdownload'
  ) {
    throw new UploadValidationError('Ruxsat etilmagan fayl turi', 422);
  }

  const kind = detectFileKind(buffer);
  if (!kind) {
    throw new UploadValidationError(
      'Faqat JPEG, PNG, WebP, GIF rasmlar yoki PDF fayllar qabul qilinadi',
      422
    );
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  if (kind === 'pdf') {
    if (normalizedMime && normalizedMime !== 'application/pdf') {
      throw new UploadValidationError('PDF fayl MIME turi mos kelmadi', 422);
    }
    if (buffer.length > MAX_PDF_BYTES) {
      throw new UploadValidationError('PDF hajmi 5MB dan oshmasligi kerak', 413);
    }

    const filename = `${crypto.randomUUID()}.pdf`;
    const fullPath = path.join(UPLOAD_DIR, filename);
    await fs.writeFile(fullPath, buffer);

    return {
      url: `/uploads/${filename}`,
      filename,
      mimeType: 'application/pdf',
      size: buffer.length,
    };
  }

  if (normalizedMime) {
    const allowedMimes = IMAGE_MIME_MAP[kind];
    if (!allowedMimes.includes(normalizedMime)) {
      throw new UploadValidationError('Rasm MIME turi fayl tarkibiga mos kelmadi', 422);
    }
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new UploadValidationError('Rasm hajmi 2MB dan oshmasligi kerak', 413);
  }

  let webpBuffer: Buffer;
  try {
    webpBuffer = await sharp(buffer)
      .rotate()
      .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new UploadValidationError('Rasmni qayta ishlashda xatolik yuz berdi', 422);
  }

  const filename = `${crypto.randomUUID()}.webp`;
  const fullPath = path.join(UPLOAD_DIR, filename);
  await fs.writeFile(fullPath, webpBuffer);

  return {
    url: `/uploads/${filename}`,
    filename,
    mimeType: 'image/webp',
    size: webpBuffer.length,
  };
}
