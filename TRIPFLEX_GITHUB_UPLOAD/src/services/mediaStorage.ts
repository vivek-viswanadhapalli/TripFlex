/**
 * Browser-local IndexedDB media vault for TripSnap batch photo/video uploads.
 * Avoids LocalStorage's 5 MB quota limit when storing up to 20 high-resolution files per batch.
 * Designed with a clean async interface so it can be replaced with Supabase Storage buckets later.
 */

const DB_NAME = 'tripflex_media_db';
const STORE_NAME = 'media_blobs';
const DB_VERSION = 1;

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open media database'));
  });
}

export async function saveMediaBlob(mediaKey: string, dataUrl: string): Promise<boolean> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, mediaKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadMediaBlob(mediaKey: string): Promise<string | null> {
  try {
    const db = await openMediaDB();
    return await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(mediaKey);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteMediaBlob(mediaKey: string): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(mediaKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cleanup errors
  }
}

/**
 * Compresses large uploaded images client-side (max 1400px, JPEG 0.82) for fast previews
 * and reliable browser storage persistence, while passing videos through directly.
 */
export function readFileForTripSnap(file: File): Promise<{ dataUrl: string; mediaType: 'image' | 'video' }> {
  const isVideo = file.type.startsWith('video/');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const rawUrl = reader.result;
      if (typeof rawUrl !== 'string') {
        reject(new Error(`Invalid file encoding for ${file.name}`));
        return;
      }
      if (isVideo) {
        resolve({ dataUrl: rawUrl, mediaType: 'video' });
        return;
      }
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: rawUrl, mediaType: 'image' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.82), mediaType: 'image' });
      };
      img.onerror = () => resolve({ dataUrl: rawUrl, mediaType: 'image' });
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
