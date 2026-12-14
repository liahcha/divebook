/**
 * Browser-side WebP compressor to stay comfortably within Supabase Free 1GB Storage
 * and 5GB Egress (~4MB phone photo -> ~150KB WebP, ~96% savings).
 */
export async function compressDivePhotoToWebP(
  file: File,
  maxEdgePx = 1280,
  quality = 0.78,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdgePx / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('WebP compression failed'))),
      'image/webp',
      quality,
    );
  });
}
