import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Lightbulb,
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  Users,
  Vote,
  Wallet,
} from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import { formatDateRange, formatINR } from '@/src/utils/formatters';

export function CommunityRoomPage() {
  const { tripId } = useParams<{ tripId: string }>();
  const {
    store,
    votePoll,
    postSuggestion,
    voteSuggestion,
    postDiscussion,
    deleteDiscussionPost,
  } = useTripFlex();

  const trip = store.trips.find((t) => t.id === tripId);
  const room = tripId ? store.communityRooms[tripId] : undefined;

  const [suggestionTitle, setSuggestionTitle] = useState('');
  const [suggestionCategory, setSuggestionCategory] = useState('Activity');
  const [message, setMessage] = useState('');
  const [joinOpen, setJoinOpen] = useState(false);

  if (!trip || !room) {
    return (
      <SiteLayout compactHeader compactFooter>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#173D32]">Group room not found</h1>
          <Link
            to="/community"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Community Rooms</span>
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
              Access Denied · Private Community Room
            </h1>
            <p className="text-sm text-[#202824]/75 max-w-md mx-auto leading-relaxed">
              Polls, activity suggestions, and discussions for <strong>{trip.name}</strong> are private to approved trip members. Request access with your Trip Group Code and sample ticket reference.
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
                to="/community"
                className="px-5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-[#173D32] text-xs sm:text-sm font-semibold"
              >
                Back to Community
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

  const servicesTotal = trip.selectedServices.reduce((sum, s) => sum + s.price, 0);
  const perPersonEstimate = Math.round(
    (servicesTotal || trip.budget) / Math.max(1, trip.travelerCount)
  );

  const handleAddSuggestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestionTitle.trim()) return;
    postSuggestion(trip.id, suggestionTitle, suggestionCategory);
    setSuggestionTitle('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    postDiscussion(trip.id, message);
    setMessage('');
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#287A5A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Trip Rooms</span>
          </Link>
          <Link
            to={`/trips/${trip.id}`}
            className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32]"
          >
            Open Full Itinerary & Member Roster →
          </Link>
        </div>

        <DemoAccessBanner />

        {/* Room Header */}
        <header className="bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#287A5A] uppercase tracking-wider">
              <span>Private Group Room · {trip.destinationName}</span>
              {host && (
                <span className="inline-flex items-center gap-1 text-[#173D32]">
                  · <ShieldCheck className="w-3.5 h-3.5" /> Host Moderation Enabled
                </span>
              )}
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">{trip.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#202824]/70">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#287A5A]" />
                {formatDateRange(trip.startDate, trip.endDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#287A5A]" />
                {trip.members.join(' · ')}
              </span>
            </div>
          </div>

          <div className="bg-[#E7EEE7]/65 rounded-xl p-4 sm:min-w-[240px] space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-[#202824]/70">
              <Wallet className="w-3.5 h-3.5 text-[#287A5A]" />
              <span>Group Budget Overview</span>
            </div>
            <div className="text-xl font-bold text-[#173D32] tabular-nums">
              {formatINR(trip.budget)}
            </div>
            <div className="text-xs text-[#202824]/70 tabular-nums">
              ~{formatINR(perPersonEstimate)} / person · {trip.selectedServices.length} services
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: POLLS & SUGGESTIONS */}
          <div className="lg:col-span-7 space-y-6">
            {/* Destination & Activity Polls */}
            <section className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-5">
              <div className="flex items-center gap-2 text-[#173D32]">
                <Vote className="w-5 h-5 text-[#287A5A]" />
                <h2 className="font-serif text-2xl">Group Polls (Demo Voting)</h2>
              </div>

              <div className="space-y-6">
                {room.polls.map((poll) => {
                  const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
                  return (
                    <div
                      key={poll.id}
                      className="space-y-3 pb-4 border-b border-[#173D32]/8 last:border-b-0 last:pb-0"
                    >
                      <h3 className="text-sm font-bold text-[#173D32]">{poll.question}</h3>
                      <div className="space-y-2">
                        {poll.options.map((opt) => {
                          const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                          const isSelected = poll.votedOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => votePoll(trip.id, poll.id, opt.id)}
                              className={`w-full relative overflow-hidden rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-[#287A5A] bg-[#E7EEE7]/50'
                                  : 'border-[#173D32]/12 bg-[#F8F7F2] hover:border-[#287A5A]/50'
                              }`}
                            >
                              <div
                                className="absolute inset-y-0 left-0 bg-[#287A5A]/12 transition-all duration-200"
                                style={{ width: `${pct}%` }}
                              />
                              <div className="relative flex items-center justify-between gap-3 text-xs sm:text-sm">
                                <span className="font-semibold text-[#173D32]">
                                  {opt.label}
                                </span>
                                <span className="font-semibold text-[#287A5A] tabular-nums shrink-0">
                                  {opt.votes} ({pct}%)
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Suggestions Board */}
            <section className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-5">
              <div className="flex items-center gap-2 text-[#173D32]">
                <Lightbulb className="w-5 h-5 text-[#E06D53]" />
                <h2 className="font-serif text-2xl">Activity Suggestions</h2>
              </div>

              <form onSubmit={handleAddSuggestion} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={suggestionTitle}
                  onChange={(e) => setSuggestionTitle(e.target.value)}
                  placeholder="Pitch a cafe, viewpoint, or activity..."
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
                />
                <select
                  value={suggestionCategory}
                  onChange={(e) => setSuggestionCategory(e.target.value)}
                  className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs font-semibold text-[#173D32]"
                >
                  <option value="Activity">Activity</option>
                  <option value="Hidden Spot">Hidden Spot</option>
                  <option value="Food">Food</option>
                  <option value="Stay">Stay</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Add Idea
                </button>
              </form>

              {room.suggestions.length === 0 ? (
                <p className="text-xs text-[#202824]/65">No suggestions pitched yet.</p>
              ) : (
                <div className="space-y-3">
                  {room.suggestions.map((sug) => (
                    <div
                      key={sug.id}
                      className="p-4 rounded-xl bg-[#F8F7F2] border border-[#173D32]/10 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-xs text-[#202824]/60">
                          {sug.category} · Suggested by {sug.author} · {sug.createdAt}
                        </div>
                        <div className="text-sm font-bold text-[#173D32] mt-0.5">{sug.title}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => voteSuggestion(trip.id, sug.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                          sug.voted
                            ? 'bg-[#287A5A] border-[#287A5A] text-white'
                            : 'bg-white border-[#173D32]/15 text-[#173D32]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{sug.votes}</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: DISCUSSIONS + SHARED ITINERARY & SERVICES SNAPSHOT */}
          <div className="lg:col-span-5 space-y-6">
            {/* Group Discussion */}
            <section className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#173D32]">
                <MessageSquare className="w-5 h-5 text-[#287A5A]" />
                <h2 className="font-serif text-2xl">Group Discussion</h2>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {room.discussions.map((post) => (
                  <div
                    key={post.id}
                    className="p-3.5 rounded-xl bg-[#F8F7F2] border border-[#173D32]/8 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#173D32]">{post.author}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#202824]/55">{post.timestamp}</span>
                        {host && (
                          <button
                            type="button"
                            onClick={() => deleteDiscussionPost(trip.id, post.id)}
                            aria-label="Moderate message"
                            className="text-[#202824]/45 hover:text-[#E06D53] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-[#202824]/85 leading-relaxed">
                      {post.message}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write an update for the group..."
                  className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="px-4 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white inline-flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </section>

            {/* Shared Itinerary & Selected Services Snapshot */}
            <section className="bg-[#E7EEE7]/55 rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
              <h2 className="font-serif text-xl text-[#173D32]">Shared Plan Snapshot</h2>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#287A5A]">
                  Itinerary Highlights ({trip.itinerary.length})
                </div>
                {trip.itinerary.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#F8F7F2] px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2"
                  >
                    <span className="font-semibold text-[#173D32] truncate">{item.title}</span>
                    <span className="text-[#202824]/60 tabular-nums shrink-0">
                      Day {item.day} · {item.time}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-[#173D32]/10">
                <div className="text-xs font-semibold text-[#287A5A]">
                  Selected Zero Bundles ({trip.selectedServices.length})
                </div>
                {trip.selectedServices.length === 0 ? (
                  <p className="text-xs text-[#202824]/65">No services selected yet.</p>
                ) : (
                  trip.selectedServices.map((srv, idx) => (
                    <div
                      key={`${srv.id}-${idx}`}
                      className="bg-[#F8F7F2] px-3.5 py-2.5 rounded-xl text-xs flex items-center justify-between gap-2"
                    >
                      <span className="font-medium text-[#173D32] truncate">{srv.title}</span>
                      <span className="font-bold text-[#173D32] tabular-nums shrink-0">
                        {formatINR(srv.price)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
