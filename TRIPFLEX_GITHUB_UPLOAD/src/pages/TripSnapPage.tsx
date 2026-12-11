
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Lock, Plus, ShieldCheck, Upload } from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { TripSnapBatchUploadModal } from '@/src/components/TripSnapBatchUploadModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import { formatDateRange } from '@/src/utils/formatters';

export function TripSnapPage() {
  const { store, refreshTripSnaps, showToast } = useTripFlex();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState(store.trips[0]?.id || '');
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    refreshTripSnaps().catch((error) => {
      console.error('TripSnap loading failed:', error);
      showToast(error instanceof Error ? error.message : 'Could not load TripSnap photos');
    });
  }, [refreshTripSnaps, showToast]);

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="pb-6 border-b border-[#173D32]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
              <Lock className="w-3.5 h-3.5" />
              <span>Private Trip Albums · Member-Only Access</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">TripSnap</h1>
            <p className="text-sm text-[#202824]/70 max-w-xl">
              Private day-by-day digital albums exclusively for approved trip members. Batch upload up to 20 photos at once or export entire albums as ZIP archives.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const firstMemberTrip = store.trips.find((t) => isTripMember(t, store.user));
              setSelectedTripId(firstMemberTrip?.id || '');
              setUploadOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
          >
            <Upload className="w-4 h-4" />
            <span>Batch Upload (Up to 20)</span>
          </button>
        </div>

        <DemoAccessBanner
          onOpenJoinModal={() => {
            setJoinCode('');
            setJoinOpen(true);
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {store.trips.map((trip) => {
            const albumItems = store.tripSnaps.filter((s) => s.tripId === trip.id);
            const thumbs = albumItems.slice(0, 3);
            const host = isTripHost(trip, store.user);
            const member = isTripMember(trip, store.user);

            return (
              <article
                key={trip.id}
                className="bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {member ? (
                    <Link
                      to={`/trip-snap/${trip.id}`}
                      className="grid grid-cols-3 gap-1 bg-[#E7EEE7] h-44 overflow-hidden"
                    >
                      {thumbs.length === 0 ? (
                        <div className="col-span-3 flex flex-col items-center justify-center text-xs text-[#202824]/60 gap-2">
                          <Camera className="w-6 h-6 text-[#287A5A]" />
                          <span>No photos uploaded yet</span>
                        </div>
                      ) : thumbs.length === 1 ? (
                        <div className="col-span-3 h-full overflow-hidden">
                          <DestinationVisual
                            src={thumbs[0].url}
                            alt={thumbs[0].caption}
                            className="w-full h-full"
                          />
                        </div>
                      ) : (
                        thumbs.map((snap, idx) => (
                          <div
                            key={snap.id}
                            className={`${
                              thumbs.length === 2 && idx === 0 ? 'col-span-2' : 'col-span-1'
                            } h-full overflow-hidden`}
                          >
                            {snap.mediaType === 'video' ? (
                              <video src={snap.url} className="w-full h-full object-cover" muted />
                            ) : (
                              <DestinationVisual
                                src={snap.url}
                                alt={snap.caption}
                                className="w-full h-full"
                              />
                            )}
                          </div>
                        ))
                      )}
                    </Link>
                  ) : (
                    <div className="h-44 bg-[#173D32] text-[#F8F7F2] flex flex-col items-center justify-center p-4 text-center gap-2">
                      <Lock className="w-6 h-6 text-[#E9DDC8]" />
                      <div className="text-xs font-semibold">Private TripSnap Album</div>
                      <div className="text-[11px] text-[#F8F7F2]/70">
                        Only approved members of {trip.name} can view photos
                      </div>
                    </div>
                  )}

                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#287A5A]">
                        {trip.destinationName} · {formatDateRange(trip.startDate, trip.endDate)}
                      </span>
                      {host ? (
                        <span className="inline-flex items-center gap-1 text-[#173D32]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#287A5A]" />
                          Host
                        </span>
                      ) : member ? (
                        <span className="text-[#287A5A]">Member</span>
                      ) : (
                        <span className="text-[#E06D53]">Locked</span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#173D32]">{trip.name}</h2>
                    <p className="text-xs text-[#202824]/70 tabular-nums">
                      {albumItems.length} memory item{albumItems.length === 1 ? '' : 's'} ·{' '}
                      {trip.members.length} members have access
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#173D32]/8 flex items-center justify-between text-xs">
                  {member ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTripId(trip.id);
                          setUploadOpen(true);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#287A5A] hover:text-[#173D32] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Batch Add</span>
                      </button>
                      <Link
                        to={`/trip-snap/${trip.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#173D32] hover:text-[#E06D53]"
                      >
                        <span>Open Album</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <span className="text-[#202824]/60 font-mono text-[11px]">
                        Code: {trip.inviteCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setJoinCode(trip.inviteCode);
                          setJoinOpen(true);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#E06D53] hover:text-[#173D32] cursor-pointer"
                      >
                        <span>Request Access</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <TripSnapBatchUploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultTripId={selectedTripId}
      />

      <JoinTripModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        initialGroupCode={joinCode}
      />
    </SiteLayout>
  );
}
