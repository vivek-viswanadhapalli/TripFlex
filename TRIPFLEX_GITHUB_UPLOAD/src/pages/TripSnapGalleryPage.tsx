import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  CheckSquare,
  Download,
  Heart,
  Lock,
  MessageCircle,
  Send,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { TripSnapBatchUploadModal } from '@/src/components/TripSnapBatchUploadModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import type { TripSnapItem } from '@/src/types/tripflex';
import {
  downloadSingleSnap,
  downloadTripSnapsAsZip,
  resolveSnapMediaUrl,
} from '@/src/utils/zipDownload';

function SnapVideoPlayer({ src, className = '' }: { src: string; className?: string }) {
  const [resolved, setResolved] = useState(src);
  useEffect(() => {
    let active = true;
    resolveSnapMediaUrl(src).then((u) => {
      if (active) setResolved(u);
    });
    return () => {
      active = false;
    };
  }, [src]);
  return <video src={resolved} controls className={className} />;
}

export function TripSnapGalleryPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const {
    store,
    likeSnapMedia,
    commentSnapMedia,
    removeSnapMedia,
    showToast,
  } = useTripFlex();

  const trip = store.trips.find((t) => t.id === tripId);
  const albumItems = useMemo(
    () => store.tripSnaps.filter((s) => s.tripId === tripId),
    [store.tripSnaps, tripId]
  );

  const [dayFilter, setDayFilter] = useState<'all' | number>('all');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  // Multi-select & ZIP download state
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [zipBusy, setZipBusy] = useState(false);
  const [zipProgress, setZipProgress] = useState({ done: 0, total: 0 });

  const availableDays = useMemo(() => {
    const set = new Set<number>();
    albumItems.forEach((i) => set.add(i.dayNumber));
    return Array.from(set).sort((a, b) => a - b);
  }, [albumItems]);

  const groupedByDay = useMemo(() => {
    const filtered =
      dayFilter === 'all'
        ? albumItems
        : albumItems.filter((i) => i.dayNumber === dayFilter);
    const map = new Map<number, TripSnapItem[]>();
    filtered.forEach((item) => {
      const arr = map.get(item.dayNumber) || [];
      arr.push(item);
      map.set(item.dayNumber, arr);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [albumItems, dayFilter]);

  const lightboxItem = albumItems.find((i) => i.id === lightboxId) || null;

  if (!trip) {
    return (
      <SiteLayout compactHeader compactFooter>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#173D32]">Album not found</h1>
          <Link
            to="/trip-snap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to TripSnap</span>
          </Link>
        </div>
      </SiteLayout>
    );
  }

  const host = isTripHost(trip, store.user);
  const member = isTripMember(trip, store.user);

  if (!member) {
    return (
      <SiteLayout compactHeader compactFooter>
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
          <DemoAccessBanner onOpenJoinModal={() => setJoinOpen(true)} />
          <div className="bg-white rounded-2xl border border-[#173D32]/15 p-8 sm:p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E7EEE7] text-[#173D32] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-3xl text-[#173D32]">
              Access Denied · Private TripSnap Album
            </h1>
            <p className="text-sm text-[#202824]/75 max-w-md mx-auto leading-relaxed">
              Photos and videos inside <strong>{trip.name}</strong> are encrypted/restricted to approved trip members. Submit a join request using the Trip Group Code and sample ticket reference to gain access.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setJoinOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Join with Code ({trip.inviteCode})
              </button>
              <Link
                to="/trip-snap"
                className="px-5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-[#173D32] text-xs sm:text-sm font-semibold"
              >
                Back to TripSnap
              </Link>
            </div>
          </div>
        </div>
        <JoinTripModal
          isOpen={joinOpen}
          onClose={() => setJoinOpen(false)}
          initialGroupCode={trip.inviteCode}
        />
      </SiteLayout>
    );
  }

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkZip = async (itemsToZip: TripSnapItem[], label: string) => {
    if (itemsToZip.length === 0) {
      showToast('No photos selected for ZIP export');
      return;
    }
    setZipBusy(true);
    setZipProgress({ done: 0, total: itemsToZip.length });
    try {
      const count = await downloadTripSnapsAsZip(
        itemsToZip,
        `tripflex-${trip.destinationSlug}-${label}.zip`,
        (done, total) => setZipProgress({ done, total })
      );
      showToast(`Downloaded ZIP archive with ${count} trip file(s)`);
    } catch {
      showToast('Could not generate ZIP archive');
    } finally {
      setZipBusy(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lightboxItem || !commentText.trim()) return;
    commentSnapMedia(lightboxItem.id, commentText);
    setCommentText('');
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/trip-snap"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#287A5A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All TripSnap Albums</span>
          </Link>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Batch Upload (Up to 20 Photos)</span>
          </button>
        </div>

        <DemoAccessBanner />

        {/* Album Header + Bulk ZIP Download Controls */}
        <header className="bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287A5A]">
                <Lock className="w-3.5 h-3.5" />
                <span>Private Group Album · {trip.members.length} approved members</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">{trip.name}</h1>
              <p className="text-xs text-[#202824]/70 tabular-nums">
                {trip.destinationName} · {albumItems.length} captured memories
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDayFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  dayFilter === 'all'
                    ? 'bg-[#173D32] text-[#F8F7F2]'
                    : 'bg-[#F8F7F2] text-[#173D32] border border-[#173D32]/12'
                }`}
              >
                All Days
              </button>
              {availableDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDayFilter(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                    dayFilter === d
                      ? 'bg-[#173D32] text-[#F8F7F2]'
                      : 'bg-[#F8F7F2] text-[#173D32] border border-[#173D32]/12'
                  }`}
                >
                  Day {d}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk Selection & ZIP Bar */}
          {albumItems.length > 0 && (
            <div className="pt-4 border-t border-[#173D32]/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectMode((v) => !v);
                    setSelectedIds([]);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    selectMode
                      ? 'bg-[#173D32] text-white border-[#173D32]'
                      : 'bg-[#F8F7F2] text-[#173D32] border-[#173D32]/15'
                  }`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>{selectMode ? 'Done Selecting' : 'Select Multiple'}</span>
                </button>

                {selectMode && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedIds(albumItems.map((i) => i.id))}
                      className="px-3 py-1.5 rounded-lg bg-[#E7EEE7] text-[#173D32] text-xs font-semibold cursor-pointer"
                    >
                      Select All ({albumItems.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#173D32]/15 text-[#202824]/75 text-xs font-semibold cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {selectMode && selectedIds.length > 0 && (
                  <button
                    type="button"
                    disabled={zipBusy}
                    onClick={() =>
                      handleBulkZip(
                        albumItems.filter((i) => selectedIds.includes(i.id)),
                        'selected-photos'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      Download Selected ({selectedIds.length}) (.zip)
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={zipBusy}
                  onClick={() => handleBulkZip(albumItems, 'all-photos')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span className="tabular-nums">
                    {zipBusy
                      ? `Packaging ZIP (${zipProgress.done}/${zipProgress.total})...`
                      : `Download All Trip Photos (.zip)`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </header>

        {/* Day-Wise Photo & Video Grid */}
        {groupedByDay.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#173D32]/12 p-12 text-center space-y-3">
            <h2 className="font-serif text-2xl text-[#173D32]">
              This album is waiting for its first snap
            </h2>
            <p className="text-sm text-[#202824]/70">
              Batch upload up to 20 photos or short clips from your device to organize them by trip day.
            </p>
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-[#173D32] text-white text-xs font-semibold cursor-pointer"
            >
              Upload First Memories
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {groupedByDay.map(([day, items]) => (
              <section key={day} className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2 className="font-serif text-2xl text-[#173D32] tabular-nums">Day {day}</h2>
                  <span className="text-xs text-[#202824]/60 tabular-nums">
                    {items.length} item{items.length === 1 ? '' : 's'}
                  </span>
                  <span className="h-px flex-1 bg-[#173D32]/12" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => {
                    const checked = selectedIds.includes(item.id);
                    const canDelete =
                      host || item.uploader.toLowerCase() === store.user.name.toLowerCase();

                    return (
                      <article
                        key={item.id}
                        className={`bg-white rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                          checked ? 'border-[#E06D53] ring-2 ring-[#E06D53]/25' : 'border-[#173D32]/12'
                        }`}
                      >
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              selectMode ? toggleSelectItem(item.id) : setLightboxId(item.id)
                            }
                            className="block aspect-[4/3] w-full overflow-hidden bg-[#173D32] cursor-pointer text-left"
                          >
                            {item.mediaType === 'video' ? (
                              <SnapVideoPlayer
                                src={item.url}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <DestinationVisual
                                src={item.url}
                                alt={item.caption}
                                className="w-full h-full hover:scale-105 transition-transform duration-300"
                              />
                            )}
                          </button>

                          {selectMode && (
                            <button
                              type="button"
                              onClick={() => toggleSelectItem(item.id)}
                              aria-label={checked ? 'Deselect photo' : 'Select photo'}
                              className={`absolute top-3 left-3 w-7 h-7 rounded-lg flex items-center justify-center shadow-sm cursor-pointer ${
                                checked ? 'bg-[#E06D53] text-white' : 'bg-white/90 text-[#173D32]'
                              }`}
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>

                        <div className="p-4 space-y-3">
                          <p className="text-sm font-medium text-[#173D32] leading-snug">
                            {item.caption}
                          </p>
                          <div className="text-xs text-[#202824]/60">
                            Uploaded by <span className="font-semibold">{item.uploader}</span> ·{' '}
                            <span className="tabular-nums">{item.uploadedAt}</span>
                          </div>

                          <div className="pt-2 border-t border-[#173D32]/8 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => likeSnapMedia(item.id)}
                                className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                                  item.liked ? 'text-[#E06D53]' : 'text-[#202824]/70 hover:text-[#173D32]'
                                }`}
                              >
                                <Heart className={`w-4 h-4 ${item.liked ? 'fill-current' : ''}`} />
                                <span className="tabular-nums">{item.likes}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setLightboxId(item.id)}
                                className="inline-flex items-center gap-1 font-semibold text-[#202824]/70 hover:text-[#173D32] cursor-pointer"
                              >
                                <MessageCircle className="w-4 h-4" />
                                <span className="tabular-nums">{item.comments.length}</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => downloadSingleSnap(item, trip.destinationSlug)}
                                className="inline-flex items-center gap-1 font-semibold text-[#287A5A] hover:text-[#173D32] cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Save</span>
                              </button>
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => removeSnapMedia(item.id)}
                                  aria-label={`Delete ${item.caption}`}
                                  className="text-[#202824]/45 hover:text-[#E06D53] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Batch Upload Modal */}
      <TripSnapBatchUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultTripId={trip.id}
        lockTripSelection
      />

      {/* Lightbox Modal with Comments */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-[#202824]/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxId(null)}
        >
          <div
            className="bg-[#F8F7F2] max-w-4xl w-full rounded-2xl overflow-hidden border border-[#173D32]/15 shadow-2xl grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:col-span-7 bg-[#173D32] min-h-[260px] max-h-[540px] flex items-center justify-center">
              {lightboxItem.mediaType === 'video' ? (
                <SnapVideoPlayer
                  src={lightboxItem.url}
                  className="w-full h-full max-h-[540px]"
                />
              ) : (
                <DestinationVisual
                  src={lightboxItem.url}
                  alt={lightboxItem.caption}
                  className="w-full h-full max-h-[540px]"
                />
              )}
            </div>

            <div className="md:col-span-5 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-[#287A5A] tabular-nums">
                      Day {lightboxItem.dayNumber} · {lightboxItem.uploadedAt}
                    </div>
                    <div className="text-xs text-[#202824]/65">By {lightboxItem.uploader}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxId(null)}
                    className="w-8 h-8 rounded-lg hover:bg-[#E7EEE7] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm font-semibold text-[#173D32]">{lightboxItem.caption}</p>

                <div className="flex items-center gap-4 py-2 border-y border-[#173D32]/10 text-xs">
                  <button
                    type="button"
                    onClick={() => likeSnapMedia(lightboxItem.id)}
                    className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                      lightboxItem.liked ? 'text-[#E06D53]' : 'text-[#202824]/75'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${lightboxItem.liked ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">{lightboxItem.likes} likes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadSingleSnap(lightboxItem, trip.destinationSlug)}
                    className="inline-flex items-center gap-1 font-semibold text-[#287A5A] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-52 overflow-y-auto">
                  {lightboxItem.comments.length === 0 ? (
                    <p className="text-xs text-[#202824]/60">No comments yet.</p>
                  ) : (
                    lightboxItem.comments.map((cmt) => (
                      <div key={cmt.id} className="bg-white p-2.5 rounded-xl border border-[#173D32]/8 text-xs">
                        <span className="font-bold text-[#173D32]">{cmt.author}: </span>
                        <span className="text-[#202824]/85">{cmt.text}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-xs focus:outline-none focus:border-[#287A5A]"
                />
                <button
                  type="submit"
                  aria-label="Post comment"
                  className="px-3 py-2 rounded-lg bg-[#173D32] text-white cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}
