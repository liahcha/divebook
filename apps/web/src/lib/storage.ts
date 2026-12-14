import { compressDivePhotoToWebP } from './image-compress';
import { supabase } from './supabase';

export interface UploadedPhotoRef {
  storageKey: string;
  provider: 'supabase' | 'r2' | 'local-demo';
  sizeBytes: number;
}

/**
 * Storage adapter abstraction:
 * - MVP (Option A, $0 no-card): Supabase Storage private bucket `dive-photos`
 * - Scale-up (Option B, >700MB): swap upload implementation to Cloudflare R2 presigned URL
 */
export async function uploadDivePhoto(
  userId: string,
  diveId: string,
  file: File,
): Promise<UploadedPhotoRef> {
  const compressed = await compressDivePhotoToWebP(file);
  const key = `${userId}/${diveId}/${crypto.randomUUID()}.webp`;

  if (!supabase) {
    return { storageKey: key, provider: 'local-demo', sizeBytes: compressed.size };
  }

  const { error } = await supabase.storage.from('dive-photos').upload(key, compressed, {
    contentType: 'image/webp',
    upsert: true,
  });
  if (error) throw error;

  return { storageKey: key, provider: 'supabase', sizeBytes: compressed.size };
}
