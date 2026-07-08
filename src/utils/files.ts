import { existsSync, readFileSync, statSync } from 'node:fs';

export type ImageFormat = 'jpeg' | 'png' | 'gif' | 'webp' | 'unknown';

export interface ImageInspection {
  /** Whether the file exists on disk. */
  exists: boolean;
  /** File size in bytes (0 when missing). */
  sizeBytes: number;
  /** Image format detected from the file's magic bytes. */
  format: ImageFormat;
}

/** Detect an image format from the leading bytes of a file. */
function detectFormat(header: Buffer): ImageFormat {
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return 'jpeg';
  }
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47
  ) {
    return 'png';
  }
  if (header.length >= 3 && header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46) {
    return 'gif';
  }
  if (
    header.length >= 12 &&
    header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return 'unknown';
}

/**
 * Inspect a downloaded file: confirm it exists, measure it, and identify the
 * image format from its magic bytes (not its extension).
 */
export function inspectImage(filePath: string): ImageInspection {
  if (!existsSync(filePath)) {
    return { exists: false, sizeBytes: 0, format: 'unknown' };
  }
  const sizeBytes = statSync(filePath).size;
  const header = readFileSync(filePath).subarray(0, 12);
  return { exists: true, sizeBytes, format: detectFormat(header) };
}

/** A file counts as a successfully downloaded image when it exists, is non-empty, and has a recognised image signature. */
export function isValidImage(inspection: ImageInspection): boolean {
  return inspection.exists && inspection.sizeBytes > 0 && inspection.format !== 'unknown';
}
