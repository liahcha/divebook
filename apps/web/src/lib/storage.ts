import { compressDivePhotoToWebP } from './image-compress';
import { isFirebaseConfigured } from './firebase';

export interface UploadedPhotoRef {
  storageKey: string;
  dataUrl?: string;
  provider: 'firebase-inline-webp' | 'r2' | 'local-demo';
  sizeBytes: number;
}

/**
 * Storage adapter abstraction (Spark $0 Free Tier safe):
 * - Compresses every dive photo client-side to WebP (~40-120KB) so it works offline & on $0 Spark Free Tier
 *   without requiring a Blaze billing card for Firebase Cloud Storage buckets.
 * - Scale-up: swap upload target to Firebase Storage or Cloudflare R2 presigned URL.
 */
export async function uploadDivePhoto(
  userId: string,
  diveId: string,
  file: File,
): Promise<UploadedPhotoRef> {
  const compressed = await compressDivePhotoToWebP(file, 960, 0.75);
  const key = `${userId}/${diveId}/${crypto.randomUUID()}.webp`;

  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(compressed);
  });

  return {
    storageKey: key,
    dataUrl,
    provider: isFirebaseConfigured ? 'firebase-inline-webp' : 'local-demo',
    sizeBytes: compressed.size,
  };
}
