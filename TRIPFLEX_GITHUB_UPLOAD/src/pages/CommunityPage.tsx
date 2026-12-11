import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lock, MessageSquare, ShieldCheck, Users, Vote } from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import { formatDateRange } from '@/src/utils/formatters';

export function CommunityPage() {
  const { store } = useTripFlex();
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="pb-6 border-b border-[#173D32]/12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-1.5">
              Private Group Collaboration
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">
              Community Trip Rooms
            </h1>
            <p className="text-sm text-[#202824]/70 mt-1 max-w-xl">
              Coordinate group decisions—vote on polls, pitch stay or activity ideas, and keep discussions exclusive to approved trip members.
            </p>
          </div>
          <Link
            to="/trips/new"
            className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32] whitespace-nowrap"
          >
            + Start a New Group Trip
          </Link>
        </div>

        <DemoAccessBanner
          onOpenJoinModal={() => {
            setJoinCode('');
            setJoinOpen(true);
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {store.trips.map((trip) => {
            const room = store.communityRooms[trip.id];
            const pollCount = room?.polls.length || 0;
            const msgCount = room?.discussions.length || 0;
            const host = isTripHost(trip, store.user);
            const member = isTripMember(trip, store.user);

            return (
              <article
                key={trip.id}
                className="bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] overflow-hidden">
                    <DestinationVisual
                      src={trip.coverImage}
                      alt={trip.name}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="p-5 space-y-3">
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
                        <span className="inline-flex items-center gap-1 text-[#E06D53]">
                          <Lock className="w-3 h-3" />
                          Locked
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-[#173D32]">{trip.name}</h2>

                    {/* Members list */}
                    <div className="flex items-center gap-2 text-xs text-[#202824]/75">
                      <Users className="w-3.5 h-3.5 text-[#287A5A] shrink-0" />
                      <span className="truncate">{trip.members.join(', ')}</span>
                    </div>

                    {/* Recent update */}
                    <div className="p-3 rounded-xl bg-[#F8F7F2] text-xs text-[#202824]/80 leading-relaxed">
                      {member ? (
                        <>
                          <span className="font-semibold text-[#173D32]">Latest: </span>
                          {room?.recentUpdate || 'Room ready for group suggestions and polls.'}
                        </>
                      ) : (
                        <span className="text-[#202824]/65">
                          Private discussions hidden. Join with code <span className="font-mono font-semibold">{trip.inviteCode}</span> to participate.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-[#173D32]/8 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3 text-[#202824]/65 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Vote className="w-3.5 h-3.5" />
                      {pollCount} polls
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {msgCount} posts
                    </span>
                  </div>
                  {member ? (
                    <Link
                      to={`/community/${trip.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#173D32] hover:text-[#E06D53]"
                    >
                      <span>Enter Room</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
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
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <JoinTripModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        initialGroupCode={joinCode}
      />
    </SiteLayout>
  );
}
