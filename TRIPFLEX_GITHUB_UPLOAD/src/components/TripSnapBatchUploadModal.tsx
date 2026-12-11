
import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { isTripMember } from '@/src/services/tripflexService';

interface QueuedMediaFile {
  localId: string;
  file: File;
  name: string;
  previewObjectUrl: string;
  caption: string;
  status: 'ready' | 'failed';
  error?: string;
}

interface TripSnapBatchUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTripId?: string;
  lockTripSelection?: boolean;
}

const MAX_PHOTOS_PER_BATCH = 20;
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function TripSnapBatchUploadModal({
  isOpen,
  onClose,
  defaultTripId,
  lockTripSelection = false,
}: TripSnapBatchUploadModalProps) {
  const { store, uploadSnapBatch, showToast } = useTripFlex();

  const memberTrips = store.trips.filter((trip) =>
    isTripMember(trip, store.user)
  );

  const [selectedTripId, setSelectedTripId] = useState(
    defaultTripId || memberTrips[0]?.id || ''
  );

  const [dayNumber, setDayNumber] = useState('1');
  const [sharedCaption, setSharedCaption] = useState('');
  const [queue, setQueue] = useState<QueuedMediaFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [progress, setProgress] = useState({
    done: 0,
    total: 0,
  });

  const [finishedSummary, setFinishedSummary] = useState<{
    succeeded: number;
    failed: number;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedTripId(defaultTripId || memberTrips[0]?.id || '');
      setFinishedSummary(null);
      setProgress({ done: 0, total: 0 });
    }
  }, [isOpen, defaultTripId]);

  useEffect(() => {
    return () => {
      queue.forEach((item) => {
        if (item.previewObjectUrl) {
          URL.revokeObjectURL(item.previewObjectUrl);
        }
      });
    };
  }, [queue]);

  if (!isOpen) return null;

  const enqueueFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);

    if (incoming.length === 0) return;

    setFinishedSummary(null);

    setQueue((previous) => {
      let existingPhotos = previous.filter(
        (item) => item.file.type.startsWith('image/')
      ).length;

      const added: QueuedMediaFile[] = [];

      incoming.forEach((file, index) => {
        const localId = `q-${Date.now()}-${index}-${Math.random()
          .toString(36)
          .slice(2, 6)}`;

        const isImage = file.type.startsWith('image/');

        let error: string | undefined;

        if (!isImage) {
          error = 'Only image uploads are currently supported';
        } else if (
          !['image/jpeg', 'image/png', 'image/webp', 'image/heic'].includes(
            file.type
          )
        ) {
          error = 'Supported formats: JPG, PNG, WebP and HEIC';
        } else if (file.size > MAX_FILE_SIZE) {
          error = 'Image exceeds the 10 MB upload limit';
        } else if (existingPhotos >= MAX_PHOTOS_PER_BATCH) {
          error = `Maximum ${MAX_PHOTOS_PER_BATCH} photos per batch`;
        }

        if (isImage && !error) {
          existingPhotos += 1;
        }

        added.push({
          localId,
          file,
          name: file.name,
          previewObjectUrl: isImage
            ? URL.createObjectURL(file)
            : '',
          caption: sharedCaption.trim(),
          status: error ? 'failed' : 'ready',
          error,
        });
      });

      return [...previous, ...added];
    });
  };

  const removeQueueItem = (localId: string) => {
    setQueue((previous) => {
      const target = previous.find((item) => item.localId === localId);

      if (target?.previewObjectUrl) {
        URL.revokeObjectURL(target.previewObjectUrl);
      }

      return previous.filter((item) => item.localId !== localId);
    });
  };

  const clearQueue = () => {
    queue.forEach((item) => {
      if (item.previewObjectUrl) {
        URL.revokeObjectURL(item.previewObjectUrl);
      }
    });

    setQueue([]);
    setFinishedSummary(null);
  };

  const updateItemCaption = (localId: string, caption: string) => {
    setQueue((previous) =>
      previous.map((item) =>
        item.localId === localId ? { ...item, caption } : item
      )
    );
  };

  const processBatch = async (onlyFailedRetry = false) => {
    if (!selectedTripId) {
      showToast('Select an accessible trip album first');
      return;
    }

    const candidates = onlyFailedRetry
      ? queue.filter(
          (item) =>
            item.status === 'failed' &&
            item.file.type.startsWith('image/') &&
            !item.error?.includes('10 MB') &&
            !item.error?.includes('Supported formats')
        )
      : queue.filter((item) => item.status === 'ready');

    if (candidates.length === 0) {
      showToast('Add at least one valid photo to upload');
      return;
    }

    setUploading(true);
    setFinishedSummary(null);
    setProgress({
      done: 0,
      total: candidates.length,
    });

    const succeededIds = new Set<string>();
    const failedIds = new Set<string>();

    const preparedPayloads = candidates.map((item) => ({
      tripId: selectedTripId,
      dayNumber: Math.max(1, Number(dayNumber) || 1),
      mediaType: 'image' as const,
      file: item.file,
      caption:
        item.caption.trim() ||
        sharedCaption.trim() ||
        `Day ${dayNumber} moment · ${item.name.replace(/\.[^.]+$/, '')}`,
      uploader: store.user.name,
    }));

    try {
      await uploadSnapBatch(preparedPayloads);

      candidates.forEach((item) => succeededIds.add(item.localId));

      setProgress({
        done: candidates.length,
        total: candidates.length,
      });
    } catch (error) {
      console.error('TripSnap upload failed:', error);

      candidates.forEach((item) => failedIds.add(item.localId));

      showToast(
        error instanceof Error
          ? error.message
          : 'Photo upload failed. Please try again.'
      );
    }

    setQueue((previous) =>
      previous
        .filter((item) => !succeededIds.has(item.localId))
        .map((item) =>
          failedIds.has(item.localId)
            ? {
                ...item,
                status: 'failed',
                error: 'Upload failed — click retry',
              }
            : item
        )
    );

    candidates
      .filter((item) => succeededIds.has(item.localId))
      .forEach((item) => {
        if (item.previewObjectUrl) {
          URL.revokeObjectURL(item.previewObjectUrl);
        }
      });

    setFinishedSummary({
      succeeded: succeededIds.size,
      failed: failedIds.size,
    });

    setUploading(false);
  };

  const readyCount = queue.filter(
    (item) => item.status === 'ready'
  ).length;

  const failedCount = queue.filter(
    (item) => item.status === 'failed'
  ).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#202824]/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#F8F7F2] max-w-3xl w-full rounded-2xl border border-[#173D32]/15 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="px-6 py-4 bg-white border-b border-[#173D32]/10 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl text-[#173D32]">
              Upload to Private TripSnap
            </h2>

            <p className="text-xs text-[#202824]/65">
              Upload up to 20 photos directly to your private trip album.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            aria-label="Close batch uploader"
            className="w-8 h-8 rounded-lg hover:bg-[#E7EEE7] flex items-center justify-center cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto">
          {memberTrips.length === 0 ? (
            <div className="p-6 rounded-xl bg-white border border-[#173D32]/12 text-center text-sm text-[#202824]/75">
              You must be an approved member or Host of a trip to upload
              photos to its private TripSnap album.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#173D32] mb-1">
                    Trip Album
                  </label>

                  <select
                    value={selectedTripId}
                    disabled={lockTripSelection || uploading}
                    onChange={(event) =>
                      setSelectedTripId(event.target.value)
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#173D32]/15 text-sm disabled:opacity-75"
                  >
                    {memberTrips.map((trip) => (
                      <option key={trip.id} value={trip.id}>
                        {trip.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#173D32] mb-1">
                    Trip Day #
                  </label>

                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={dayNumber}
                    disabled={uploading}
                    onChange={(event) =>
                      setDayNumber(event.target.value)
                    }
                    className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#173D32]/15 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Shared Batch Caption (optional)
                </label>

                <input
                  type="text"
                  value={sharedCaption}
                  disabled={uploading}
                  onChange={(event) =>
                    setSharedCaption(event.target.value)
                  }
                  placeholder="e.g., Day 2 cliff sunset & beach walk"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                />
              </div>

              <label
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setIsDragging(false);
                  if (!uploading) {
                    enqueueFiles(event.dataTransfer.files);
                  }
                }}
                className={`block rounded-2xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#E06D53] bg-[#E06D53]/8'
                    : 'border-[#173D32]/25 bg-white hover:border-[#287A5A]'
                }`}
              >
                <ImagePlus className="w-8 h-8 text-[#287A5A] mx-auto mb-2" />

                <div className="text-sm font-bold text-[#173D32]">
                  Drop photos here, or click to browse
                </div>

                <div className="text-xs text-[#202824]/65 mt-1">
                  JPG, PNG, WebP and HEIC · Maximum 10 MB per photo ·
                  20 photos per batch
                </div>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic"
                  multiple
                  disabled={uploading}
                  onChange={(event) => {
                    if (event.target.files) {
                      enqueueFiles(event.target.files);
                    }

                    event.target.value = '';
                  }}
                  className="hidden"
                />
              </label>

              {uploading && (
                <div className="bg-white rounded-xl border border-[#287A5A]/30 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#173D32] tabular-nums">
                    <span>Uploading photos to private TripSnap storage...</span>

                    <span>
                      {progress.done} / {progress.total}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#E7EEE7] overflow-hidden">
                    <div
                      className="h-full bg-[#287A5A] transition-all duration-150"
                      style={{
                        width: `${
                          progress.total > 0
                            ? Math.round(
                                (progress.done / progress.total) * 100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {finishedSummary && (
                <div className="bg-white rounded-xl border border-[#173D32]/15 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-[#173D32] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-[#287A5A]" />

                    <span>
                      Batch complete: {finishedSummary.succeeded} uploaded
                      {finishedSummary.failed > 0
                        ? `, ${finishedSummary.failed} failed`
                        : ''}
                      .
                    </span>
                  </div>

                  {failedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => processBatch(true)}
                      disabled={uploading}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E06D53] text-white font-semibold cursor-pointer disabled:opacity-40"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry Failed</span>
                    </button>
                  )}
                </div>
              )}

              {queue.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#173D32] tabular-nums">
                      Upload Queue ({readyCount} ready
                      {failedCount > 0 ? ` · ${failedCount} failed` : ''})
                    </span>

                    <button
                      type="button"
                      onClick={clearQueue}
                      disabled={uploading}
                      className="text-[#E06D53] font-semibold hover:underline cursor-pointer disabled:opacity-40"
                    >
                      Clear Queue
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                    {queue.map((item) => (
                      <div
                        key={item.localId}
                        className={`p-2.5 rounded-xl border bg-white flex items-center gap-3 ${
                          item.status === 'failed'
                            ? 'border-[#E06D53]/50 bg-[#E06D53]/5'
                            : 'border-[#173D32]/12'
                        }`}
                      >
                        <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#173D32] shrink-0 flex items-center justify-center">
                          {item.previewObjectUrl ? (
                            <img
                              src={item.previewObjectUrl}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <AlertCircle className="w-5 h-5 text-[#E06D53]" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="text-[11px] font-semibold text-[#173D32] truncate">
                            {item.name}
                          </div>

                          {item.error ? (
                            <div className="text-[11px] text-[#E06D53] font-medium">
                              {item.error}
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={item.caption}
                              disabled={uploading}
                              onChange={(event) =>
                                updateItemCaption(
                                  item.localId,
                                  event.target.value
                                )
                              }
                              placeholder="Caption for this photo..."
                              className="w-full px-2 py-1 rounded bg-[#F8F7F2] border border-[#173D32]/10 text-[11px]"
                            />
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeQueueItem(item.localId)}
                          disabled={uploading}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 text-[#202824]/50 hover:text-[#E06D53] cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#173D32]/10">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={uploading}
                  className="px-4 py-2.5 rounded-lg bg-white border border-[#173D32]/15 text-xs font-semibold text-[#173D32] cursor-pointer disabled:opacity-40"
                >
                  Close
                </button>

                <button
                  type="button"
                  disabled={readyCount === 0 || uploading}
                  onClick={() => processBatch(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Upload className="w-4 h-4" />

                  <span>
                    {uploading
                      ? 'Uploading...'
                      : `Upload ${readyCount} Photo${
                          readyCount === 1 ? '' : 's'
                        }`}
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
