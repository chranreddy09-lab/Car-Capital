export const MAX_VEHICLE_IMAGES = 6;
export const MAX_IMAGE_DATA_URL_LENGTH = 340000;

export interface CompressedPhotoResult {
  dataUrl: string;
  sizeBytes: number;
  width: number;
  height: number;
}

const SUPPORTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

/**
 * Resizes and compresses a user-selected image file into a compact JPEG data URL
 * guaranteed to fit within Firestore's document and security-rule size budgets.
 */
export async function compressCarPhoto(file: File): Promise<CompressedPhotoResult> {
  if (!SUPPORTED_MIME_TYPES.has(file.type)) {
    throw new Error(`"${file.name}" is not supported. Please choose a JPG, PNG, or WebP photo.`);
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error(`"${file.name}" is larger than 15 MB. Please select a smaller image.`);
  }

  const image = await loadImageElement(file);
  const attempts: Array<{ maxWidth: number; quality: number }> = [
    { maxWidth: 1000, quality: 0.78 },
    { maxWidth: 880, quality: 0.68 },
    { maxWidth: 760, quality: 0.6 },
    { maxWidth: 640, quality: 0.52 },
  ];

  for (const { maxWidth, quality } of attempts) {
    const scale = Math.min(1, maxWidth / Math.max(1, image.naturalWidth));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize image compressor in this browser.');
    }

    // Subtle dark fill avoids transparent PNG areas turning harsh black unexpectedly
    ctx.fillStyle = '#0F0F12';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(image, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) {
      return {
        dataUrl,
        sizeBytes: Math.round((dataUrl.length * 3) / 4),
        width,
        height,
      };
    }
  }

  throw new Error(`"${file.name}" could not be compressed under 250 KB. Try cropping it first.`);
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read "${file.name}". Please pick another image file.`));
    };
    img.src = objectUrl;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}
