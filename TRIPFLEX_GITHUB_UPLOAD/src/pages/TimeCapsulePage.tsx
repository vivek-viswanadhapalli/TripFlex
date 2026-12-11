import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Eye,
  Hourglass,
  Lock,
  LockOpen,
  Mic,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripMember } from '@/src/services/tripflexService';
import type { TimeCapsule } from '@/src/types/tripflex';
import { formatShortDate, getCountdownText } from '@/src/utils/formatters';

type CapsuleTab = 'unlocked' | 'locked' | 'create';

export function TimeCapsulePage() {
  const { store, sealTimeCapsule, toggleDemoUnlockCapsule, showToast } = useTripFlex();
  const [searchParams] = useSearchParams();
  const accessibleTrips = useMemo(
    () => store.trips.filter((t) => isTripMember(t, store.user)),
    [store.trips, store.user]
  );

  const initialTripId =
    searchParams.get('tripId') || accessibleTrips[0]?.id || store.trips[0]?.id || '';

  const [tab, setTab] = useState<CapsuleTab>('locked');
  const [revealCapsuleId, setRevealCapsuleId] = useState<string | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);

  // Create Capsule Form State
  const [title, setTitle] = useState('');
  const [tripId, setTripId] = useState(initialTripId);
  const [unlockDate, setUnlockDate] = useState('2027-12-10');
  const [letter, setLetter] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [mediaNoteLabel, setMediaNoteLabel] = useState('');
  const [mediaNoteUrl, setMediaNoteUrl] = useState('');

  const accessibleTripIds = useMemo(
    () => new Set(accessibleTrips.map((t) => t.id)),
    [accessibleTrips]
  );

  const { lockedCapsules, unlockedCapsules } = useMemo(() => {
    const locked: TimeCapsule[] = [];
    const unlocked: TimeCapsule[] = [];
    store.capsules.forEach((cap) => {
      if (cap.tripId !== 'trip-custom' && !accessibleTripIds.has(cap.tripId)) {
        return;
      }
      const { isDateReached } = getCountdownText(cap.unlockDate);
      if (isDateReached || cap.demoUnlocked) {
        unlocked.push(cap);
      } else {
        locked.push(cap);
      }
    });
    return { lockedCapsules: locked, unlockedCapsules: unlocked };
  }, [store.capsules, accessibleTripIds]);

  const activeRevealCapsule =
    unlockedCapsules.find((c) => c.id === revealCapsuleId) || unlockedCapsules[0] || null;

  const tripSnapPool = useMemo(() => {
    const forTrip = store.tripSnaps.filter(
      (s) => s.tripId === tripId && s.mediaType === 'image' && accessibleTripIds.has(s.tripId)
    );
    return forTrip.length > 0
      ? forTrip
      : store.tripSnaps.filter((s) => s.mediaType === 'image' && accessibleTripIds.has(s.tripId));
  }, [store.tripSnaps, tripId, accessibleTripIds]);

  const toggleLibraryPhoto = (url: string) => {
    setSelectedPhotos((prev) => {
      if (prev.includes(url)) return prev.filter((p) => p !== url);
      if (prev.length >= 5) {
        showToast('Maximum 5 photos per Time Capsule');
        return prev;
      }
      return [...prev, url];
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;
    const remaining = 5 - selectedPhotos.length;
    if (remaining <= 0) {
      showToast('Maximum 5 photos allowed per capsule');
      return;
    }
    files.slice(0, remaining).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedPhotos((prev) => (prev.length < 5 ? [...prev, reader.result as string] : prev));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleMediaNoteUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaNoteLabel(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setMediaNoteUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !letter.trim()) {
      showToast('Add a capsule title and personal letter');
      return;
    }
    const trip = accessibleTrips.find((t) => t.id === tripId);
    sealTimeCapsule({
      title: title.trim(),
      tripId: trip?.id || 'trip-custom',
      tripName: trip?.name || 'Personal Journey',
      photos:
        selectedPhotos.length > 0
          ? selectedPhotos
          : [trip?.coverImage || store.destinations[0].image],
      letter: letter.trim(),
      mediaNoteLabel: mediaNoteLabel || undefined,
      mediaNoteUrl: mediaNoteUrl || undefined,
      unlockDate,
    });
    setTitle('');
    setLetter('');
    setSelectedPhotos([]);
    setMediaNoteLabel('');
    setMediaNoteUrl('');
    setTab('locked');
  };

  const isGuestLockedOut = accessibleTrips.length === 0;

  return (
    <SiteLayout compactHeader compactFooter>
      {/* Emotional Signature Header */}
      <section className="bg-[#173D32] text-[#F8F7F2] py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E9DDC8]">
              <Hourglass className="w-4 h-4" />
              <span>Time Capsule · Private Memory Preservation</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl">
              Seal today’s journey for your future self.
            </h1>
            <p className="text-sm sm:text-base text-[#F8F7F2]/80">
              Bundle up to five photographs, a personal letter, and a voice note for a future unlock date. Trip capsules are private to approved trip members and include a Demo Unlock toggle.
            </p>
          </div>

          {/* Section Switcher */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab('locked')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === 'locked'
                  ? 'bg-[#E9DDC8] text-[#173D32]'
                  : 'bg-white/10 text-[#F8F7F2] hover:bg-white/15'
              }`}
            >
              Locked Capsules ({lockedCapsules.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('unlocked')}
              className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === 'unlocked'
                  ? 'bg-[#E9DDC8] text-[#173D32]'
                  : 'bg-white/10 text-[#F8F7F2] hover:bg-white/15'
              }`}
            >
              Unlocked Memories ({unlockedCapsules.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('create')}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === 'create'
                  ? 'bg-[#E06D53] text-white'
                  : 'bg-[#E06D53]/90 hover:bg-[#E06D53] text-white'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Create Capsule</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <DemoAccessBanner onOpenJoinModal={() => setJoinOpen(true)} />

        {isGuestLockedOut ? (
          <div className="bg-white rounded-2xl border border-[#173D32]/15 p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E7EEE7] text-[#173D32] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl text-[#173D32]">
              No Private Trip Capsules Accessible
            </h2>
            <p className="text-sm text-[#202824]/75 max-w-md mx-auto">
              Time Capsules are private to approved trip members. Switch demo role or join an existing trip with a Trip Group Code and sample ticket reference.
            </p>
            <button
              type="button"
              onClick={() => setJoinOpen(true)}
              className="px-5 py-2.5 rounded-lg bg-[#E06D53] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Join a Trip with Code
            </button>
          </div>
        ) : (
          <>
            {/* SUBSECTION 1: LOCKED CAPSULES */}
            {tab === 'locked' && (
              <div className="space-y-6">
                <div className="bg-[#E9DDC8]/45 rounded-xl border border-[#173D32]/12 px-4 py-3 text-xs text-[#173D32] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Demo Note:</strong> Capsules below are date-locked locally in browser storage for approved trip members. Use <strong>Demo Unlock</strong> to test the memory-reveal screen during live demonstrations.
                  </span>
                </div>

                {lockedCapsules.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#173D32]/12 p-12 text-center space-y-3">
                    <h2 className="font-serif text-2xl text-[#173D32]">No locked capsules right now</h2>
                    <p className="text-sm text-[#202824]/70">
                      Seal a new memory capsule for next year or check Unlocked Memories.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('create')}
                      className="px-5 py-2.5 rounded-lg bg-[#E06D53] text-white text-xs font-semibold cursor-pointer"
                    >
                      Create Time Capsule
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {lockedCapsules.map((cap) => {
                      const countdown = getCountdownText(cap.unlockDate);
                      return (
                        <article
                          key={cap.id}
                          className="bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative aspect-[16/10] overflow-hidden bg-[#173D32]">
                              <DestinationVisual
                                src={cap.photos[0]}
                                alt={cap.title}
                                className="w-full h-full blur-[2px] scale-105 opacity-75"
                              />
                              <div className="absolute inset-0 bg-[#173D32]/55 flex flex-col items-center justify-center text-[#F8F7F2] p-4 text-center">
                                <Lock className="w-7 h-7 text-[#E9DDC8] mb-2" />
                                <div className="text-sm font-bold tabular-nums">{countdown.label}</div>
                                <div className="text-[11px] text-[#E9DDC8]/85 mt-0.5 tabular-nums">
                                  Unlocks {formatShortDate(cap.unlockDate)}
                                </div>
                              </div>
                            </div>

                            <div className="p-5 space-y-2">
                              <div className="text-xs font-semibold text-[#287A5A]">
                                {cap.tripName}
                              </div>
                              <h2 className="font-serif text-xl text-[#173D32]">{cap.title}</h2>
                              <div className="text-xs text-[#202824]/65 tabular-nums">
                                Sealed {formatShortDate(cap.createdAt)} · {cap.photos.length} photo
                                {cap.photos.length === 1 ? '' : 's'} + personal letter
                              </div>
                            </div>
                          </div>

                          <div className="px-5 py-3.5 border-t border-[#173D32]/8 bg-[#F8F7F2]/60 flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[#202824]/60">Sealed until target date</span>
                            <button
                              type="button"
                              onClick={() => {
                                toggleDemoUnlockCapsule(cap.id);
                                setRevealCapsuleId(cap.id);
                                setTab('unlocked');
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Demo Unlock</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SUBSECTION 2: UNLOCKED MEMORIES (MEMORY-REVEAL INTERFACE) */}
            {tab === 'unlocked' && (
              <div className="space-y-8">
                {unlockedCapsules.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-[#173D32]/12 p-12 text-center space-y-3">
                    <h2 className="font-serif text-2xl text-[#173D32]">No unlocked capsules yet</h2>
                    <p className="text-sm text-[#202824]/70">
                      Wait for an unlock date or toggle Demo Unlock on any locked capsule.
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('locked')}
                      className="px-5 py-2.5 rounded-lg bg-[#173D32] text-white text-xs font-semibold cursor-pointer"
                    >
                      View Locked Capsules
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Capsule Selector List */}
                    <div className="lg:col-span-4 space-y-3">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
                        Ready to Revisit
                      </h2>
                      {unlockedCapsules.map((cap) => {
                        const isSelected = activeRevealCapsule?.id === cap.id;
                        return (
                          <button
                            key={cap.id}
                            type="button"
                            onClick={() => setRevealCapsuleId(cap.id)}
                            className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                              isSelected
                                ? 'bg-white border-[#287A5A] shadow-xs'
                                : 'bg-[#F8F7F2] border-[#173D32]/12 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs text-[#287A5A] font-semibold">
                              <span>{cap.tripName}</span>
                              {cap.demoUnlocked && (
                                <span className="text-[#E06D53]">Demo Unlocked</span>
                              )}
                            </div>
                            <div className="font-serif text-lg text-[#173D32]">{cap.title}</div>
                            <div className="text-xs text-[#202824]/60 tabular-nums">
                              Sealed {formatShortDate(cap.createdAt)}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Atmospheric Memory Reveal Card */}
                    {activeRevealCapsule && (
                      <article className="lg:col-span-8 bg-white rounded-3xl border border-[#173D32]/15 overflow-hidden shadow-sm">
                        <div className="bg-[#E9DDC8]/55 px-6 sm:px-10 py-6 border-b border-[#173D32]/10 flex flex-wrap items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287A5A]">
                              <LockOpen className="w-3.5 h-3.5" />
                              <span>
                                {activeRevealCapsule.tripName} · Sealed{' '}
                                {formatShortDate(activeRevealCapsule.createdAt)}
                              </span>
                            </div>
                            <h2 className="font-serif text-3xl text-[#173D32]">
                              {activeRevealCapsule.title}
                            </h2>
                          </div>
                          {activeRevealCapsule.demoUnlocked && (
                            <button
                              type="button"
                              onClick={() => toggleDemoUnlockCapsule(activeRevealCapsule.id)}
                              className="px-3.5 py-2 rounded-lg border border-[#173D32]/20 bg-[#F8F7F2] text-xs font-semibold text-[#173D32] hover:bg-[#E7EEE7] cursor-pointer"
                            >
                              Re-lock Capsule
                            </button>
                          )}
                        </div>

                        <div className="p-6 sm:p-10 space-y-8">
                          {/* Photo Keepsakes */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {activeRevealCapsule.photos.map((photo, idx) => (
                              <div
                                key={`${photo.slice(0, 24)}-${idx}`}
                                className={`rounded-2xl overflow-hidden border border-[#173D32]/10 ${
                                  idx === 0 && activeRevealCapsule.photos.length >= 2
                                    ? 'sm:col-span-2 aspect-[16/10]'
                                    : 'aspect-[4/3]'
                                }`}
                              >
                                <DestinationVisual
                                  src={photo}
                                  alt={`${activeRevealCapsule.title} memory ${idx + 1}`}
                                  className="w-full h-full"
                                />
                              </div>
                            ))}
                          </div>

                          {/* Personal Letter */}
                          <div className="bg-[#F8F7F2] rounded-2xl border border-[#173D32]/10 p-6 sm:p-8 space-y-3">
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
                              <Sparkles className="w-3.5 h-3.5 text-[#E06D53]" />
                              <span>Personal Letter</span>
                            </div>
                            <p className="font-serif text-lg sm:text-xl text-[#173D32] leading-relaxed">
                              “{activeRevealCapsule.letter}”
                            </p>
                          </div>

                          {/* Optional Voice / Video Message */}
                          {(activeRevealCapsule.mediaNoteUrl || activeRevealCapsule.mediaNoteLabel) && (
                            <div className="p-4 rounded-xl bg-[#E7EEE7]/60 border border-[#173D32]/12 space-y-2">
                              <div className="flex items-center gap-2 text-xs font-semibold text-[#173D32]">
                                <Mic className="w-4 h-4 text-[#287A5A]" />
                                <span>
                                  Attached Voice / Video Note:{' '}
                                  {activeRevealCapsule.mediaNoteLabel || 'Audio Keepsake'}
                                </span>
                              </div>
                              {activeRevealCapsule.mediaNoteUrl ? (
                                activeRevealCapsule.mediaNoteUrl.startsWith('data:video') ? (
                                  <video
                                    src={activeRevealCapsule.mediaNoteUrl}
                                    controls
                                    className="w-full max-h-60 rounded-lg"
                                  />
                                ) : (
                                  <audio
                                    src={activeRevealCapsule.mediaNoteUrl}
                                    controls
                                    className="w-full"
                                  />
                                )
                              ) : (
                                <p className="text-xs text-[#202824]/70">
                                  Demo audio attachment marker (upload an audio/video clip when creating a capsule to play it directly here).
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SUBSECTION 3: CREATE CAPSULE */}
            {tab === 'create' && (
              <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-10 space-y-6">
                <div>
                  <h2 className="font-serif text-3xl text-[#173D32]">Seal a New Time Capsule</h2>
                  <p className="text-sm text-[#202824]/70 mt-1">
                    Choose up to 5 photographs, write a letter, and set an unlock date.
                  </p>
                </div>

                <form onSubmit={handleSealSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1.5">
                      Capsule Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., After Final Exams — Read Before Leaving College"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#173D32] mb-1.5">
                        Associated Trip
                      </label>
                      <select
                        value={tripId}
                        onChange={(e) => setTripId(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm"
                      >
                        {accessibleTrips.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#173D32] mb-1.5">
                        Unlock Date
                      </label>
                      <div className="relative">
                        <Calendar className="w-4 h-4 text-[#202824]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="date"
                          value={unlockDate}
                          onChange={(e) => setUnlockDate(e.target.value)}
                          required
                          className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Select up to 5 photos */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#173D32]">
                        Select Up to 5 Photos ({selectedPhotos.length}/5 selected)
                      </label>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] text-xs font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload from Device</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {selectedPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {selectedPhotos.map((url, idx) => (
                          <div
                            key={`${url.slice(0, 20)}-${idx}`}
                            className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#287A5A]"
                          >
                            <DestinationVisual src={url} alt="Selected memory" className="w-full h-full" />
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedPhotos((prev) => prev.filter((_, i) => i !== idx))
                              }
                              aria-label="Remove photo"
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="text-xs text-[#202824]/65">
                      Or pick directly from TripSnap album photos:
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                      {tripSnapPool.slice(0, 5).map((snap) => {
                        const picked = selectedPhotos.includes(snap.url);
                        return (
                          <button
                            key={snap.id}
                            type="button"
                            onClick={() => toggleLibraryPhoto(snap.url)}
                            className={`relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer ${
                              picked ? 'border-[#E06D53]' : 'border-transparent opacity-80 hover:opacity-100'
                            }`}
                          >
                            <DestinationVisual
                              src={snap.url}
                              alt={snap.caption}
                              className="w-full h-full"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1.5">
                      Personal Letter
                    </label>
                    <textarea
                      rows={5}
                      placeholder="Write what this trip felt like right now, what you hope stays the same, and what you want to remember..."
                      value={letter}
                      onChange={(e) => setLetter(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1.5">
                      Optional Voice or Short Video Message
                    </label>
                    <input
                      type="file"
                      accept="audio/*,video/*"
                      onChange={handleMediaNoteUpload}
                      className="w-full text-xs text-[#202824] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#E7EEE7] file:text-[#173D32] file:font-semibold cursor-pointer"
                    />
                    {mediaNoteLabel && (
                      <p className="text-xs text-[#287A5A] mt-1 font-medium">
                        Attached: {mediaNoteLabel}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Seal Time Capsule
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>

      <JoinTripModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
    </SiteLayout>
  );
}
