import JSZip from 'jszip';
import { loadMediaBlob } from '@/src/services/mediaStorage';
import type { TripSnapItem } from '@/src/types/tripflex';

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function createScenicFallbackBlob(item: TripSnapItem): Blob {
  const safeCaption = item.caption.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E9DDC8"/>
        <stop offset="100%" stop-color="#173D32"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <circle cx="900" cy="180" r="70" fill="#F8F7F2" opacity="0.8"/>
    <path d="M0 520 Q320 380 620 470 T1200 430 L1200 800 L0 800 Z" fill="#287A5A"/>
    <path d="M0 640 Q420 550 860 620 T1200 590 L1200 800 L0 800 Z" fill="#173D32"/>
    <text x="64" y="715" font-family="Georgia, serif" font-size="36" fill="#F8F7F2">${safeCaption}</text>
    <text x="64" y="755" font-family="sans-serif" font-size="20" fill="#E9DDC8">TripFlex · Day ${item.dayNumber} · ${item.uploader}</text>
  </svg>`;
  return new Blob([svg], { type: 'image/svg+xml' });
}

export async function resolveSnapMediaUrl(src: string): Promise<string> {
  if (src.startsWith('idb://')) {
    const dataUrl = await loadMediaBlob(src.slice(6));
    return dataUrl || src;
  }
  return src;
}

export async function resolveSnapBlob(item: TripSnapItem): Promise<{ blob: Blob; ext: string }> {
  const resolved = await resolveSnapMediaUrl(item.url);

  if (resolved.startsWith('data:')) {
    const blob = dataUrlToBlob(resolved);
    const ext = blob.type.includes('video')
      ? 'mp4'
      : blob.type.includes('png')
        ? 'png'
        : 'jpg';
    return { blob, ext };
  }

  if (resolved.startsWith('scenic:') || resolved.startsWith('idb://')) {
    return { blob: createScenicFallbackBlob(item), ext: 'svg' };
  }

  try {
    const res = await fetch(resolved);
    if (!res.ok) throw new Error('Fetch failed');
    const blob = await res.blob();
    const ext = item.mediaType === 'video' ? 'mp4' : blob.type.includes('png') ? 'png' : 'jpg';
    return { blob, ext };
  } catch {
    return { blob: createScenicFallbackBlob(item), ext: 'svg' };
  }
}

export async function downloadSingleSnap(item: TripSnapItem, slug: string): Promise<void> {
  const { blob, ext } = await resolveSnapBlob(item);
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = `tripflex-${slug}-day${item.dayNumber}-${item.id}.${ext}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function downloadTripSnapsAsZip(
  items: TripSnapItem[],
  zipFileName: string,
  onProgress?: (done: number, total: number) => void
): Promise<number> {
  const zip = new JSZip();
  let added = 0;

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const { blob, ext } = await resolveSnapBlob(item);
    const cleanCaption = item.caption
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 32);
    const filename = `day-${String(item.dayNumber).padStart(2, '0')}/${String(i + 1).padStart(2, '0')}-${cleanCaption || item.id}.${ext}`;
    zip.file(filename, blob);
    added += 1;
    onProgress?.(i + 1, items.length);
  }

  const archive = await zip.generateAsync({ type: 'blob' });
  const objectUrl = URL.createObjectURL(archive);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = zipFileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  return added;
}
