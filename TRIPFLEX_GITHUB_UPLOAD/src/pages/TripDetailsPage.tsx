import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Camera,
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  Hourglass,
  Layers,
  Lock,
  MapPin,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserMinus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { ETicketModal } from '@/src/components/ETicketModal';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import type { ETicketRecord, ItineraryItem } from '@/src/types/tripflex';
import { formatDateRange, formatINR, formatShortDate } from '@/src/utils/formatters';
import { downloadTicketAsPdf } from '@/src/utils/ticketGenerator';

export function TripDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const {
    store,
    regenerateInvite,
    approveMemberRequest,
    rejectMemberRequest,
    removeMember,
    saveItineraryItem,
    removeItineraryItem,
    removeTripService,
    showToast,
  } = useTripFlex();

  const trip = store.trips.find((t) => t.id === id);

  const [joinOpen, setJoinOpen] = useState(false);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [activeTicketId, setActiveTicketId] = useState<string | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [day, setDay] = useState('1');
  const [date, setDate] = useState(trip?.startDate || '');
  const [time, setTime] = useState('10:00');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');

  const groupedByDay = useMemo(() => {
    if (!trip) return [];
    const map = new Map<number, ItineraryItem[]>();
    trip.itinerary.forEach((item) => {
      const list = map.get(item.day) || [];
      list.push(item);
      map.set(item.day, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [trip]);

  if (!trip) {
    return (
      <SiteLayout compactHeader compactFooter>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#173D32]">Trip not found</h1>
          <Link
            to="/trips"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to My Trips</span>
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
            <h1 className="font-serif text-3xl text-[#173D32]">Private Trip Access Required</h1>
            <p className="text-sm text-[#202824]/75 max-w-md mx-auto leading-relaxed">
              <strong>{trip.name}</strong> is hosted by <strong>{trip.hostName}</strong>. Only approved trip members can view the itinerary, Community Room, TripSnap album, or Time Capsule.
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
                to="/trips"
                className="px-5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-[#173D32] text-xs sm:text-sm font-semibold"
              >
                Back to My Trips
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
  const pendingRequests = trip.joinRequests.filter((r) => r.status === 'pending');
  const tripTickets: ETicketRecord[] = (() => {
    const merged = [...(trip.tickets || []), ...store.tickets.filter((t) => t.tripId === trip.id)];
    const seen = new Set<string>();
    return merged.filter((tk) => {
      if (seen.has(tk.bookingReference)) return false;
      seen.add(tk.bookingReference);
      return true;
    });
  })();

  const handleDownloadTicketPdf = async (tk: ETicketRecord) => {
    try {
      await downloadTicketAsPdf(tk);
      showToast(`Downloaded PDF for ${tk.bookingReference}`);
    } catch {
      showToast('Could not download PDF — open ticket viewer to print');
    }
  };

  const handleCopyInvite = () => {
    const shareText = `Join my TripFlex trip "${trip.name}" with Trip Group Code: ${trip.inviteCode}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    showToast(`Copied group code ${trip.inviteCode}`);
  };

  const openAddForm = () => {
    setEditingId(undefined);
    setDay(String((groupedByDay[groupedByDay.length - 1]?.[0] || 0) + 1));
    setDate(trip.startDate);
    setTime('10:00');
    setTitle('');
    setLocation('');
    setNotes('');
    setShowForm(true);
  };

  const openEditForm = (item: ItineraryItem) => {
    setEditingId(item.id);
    setDay(String(item.day));
    setDate(item.date);
    setTime(item.time);
    setTitle(item.title);
    setLocation(item.location);
    setNotes(item.notes);
    setShowForm(true);
  };

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    saveItineraryItem(trip.id, {
      id: editingId,
      day: Math.max(1, Number(day) || 1),
      date: date || trip.startDate,
      time: time || '09:00',
      title: title.trim(),
      location: location.trim() || trip.destinationName,
      notes: notes.trim(),
    });
    setShowForm(false);
    setEditingId(undefined);
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/trips"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#287A5A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Trips</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#287A5A]">
            <ShieldCheck className="w-4 h-4" />
            <span>{host ? 'Viewing as Trip Host / Admin' : 'Viewing as Approved Member'}</span>
          </span>
        </div>

        <DemoAccessBanner />

        {/* Trip Overview Banner */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden">
          <div className="lg:col-span-5 min-h-[240px]">
            <DestinationVisual
              src={trip.coverImage}
              alt={trip.name}
              className="w-full h-full"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#287A5A] uppercase tracking-wider">
                {trip.status} · {trip.destinationName} · Hosted by {trip.hostName}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">{trip.name}</h1>
              <p className="text-sm text-[#202824]/80 leading-relaxed">{trip.description}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#173D32]/10 text-xs">
              <div>
                <div className="flex items-center gap-1 text-[#202824]/55">
                  <Calendar className="w-3.5 h-3.5 text-[#287A5A]" />
                  <span>Dates</span>
                </div>
                <div className="font-semibold text-[#173D32] mt-1 tabular-nums">
                  {formatDateRange(trip.startDate, trip.endDate)}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[#202824]/55">
                  <Users className="w-3.5 h-3.5 text-[#287A5A]" />
                  <span>Members</span>
                </div>
                <div className="font-semibold text-[#173D32] mt-1 tabular-nums">
                  {trip.members.length} / {trip.travelerCount} joined
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[#202824]/55">
                  <Wallet className="w-3.5 h-3.5 text-[#287A5A]" />
                  <span>Est. Budget</span>
                </div>
                <div className="font-semibold text-[#173D32] mt-1 tabular-nums">
                  {formatINR(trip.budget)}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[#202824]/55">
                  <Layers className="w-3.5 h-3.5 text-[#E06D53]" />
                  <span>Selected Services</span>
                </div>
                <div className="font-semibold text-[#173D32] mt-1 tabular-nums">
                  {formatINR(servicesTotal)}
                </div>
              </div>
            </div>

            {/* Module Access Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                to={`/community/${trip.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E7EEE7] hover:bg-[#dce7dc] text-[#173D32] text-xs font-semibold transition-colors"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Community Room</span>
              </Link>
              <Link
                to={`/trip-snap/${trip.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E7EEE7] hover:bg-[#dce7dc] text-[#173D32] text-xs font-semibold transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>TripSnap Album</span>
              </Link>
              <Link
                to={`/time-capsule?tripId=${trip.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E9DDC8] hover:bg-[#dfd0b6] text-[#173D32] text-xs font-semibold transition-colors"
              >
                <Hourglass className="w-3.5 h-3.5 text-[#E06D53]" />
                <span>Time Capsule</span>
              </Link>
              <Link
                to="/zero-bundles"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Add Zero Bundles</span>
              </Link>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: DAY-WISE ITINERARY PLANNER */}
          <section className="lg:col-span-8 bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#173D32]/10">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32]">
                  Day-Wise Itinerary Planner
                </h2>
                <p className="text-xs text-[#202824]/65 mt-0.5">
                  Add activities, locations, times, and notes—saved automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Add Activity</span>
              </button>
            </div>

            {showForm && (
              <form
                onSubmit={handleSaveActivity}
                className="bg-[#F8F7F2] rounded-xl border border-[#173D32]/15 p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#173D32]">
                    {editingId ? 'Edit Activity' : 'New Itinerary Activity'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="text-xs font-semibold text-[#202824]/65 hover:text-[#173D32] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1">
                      Day #
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={day}
                      onChange={(e) => setDay(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1">
                      Time
                    </label>
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1">
                      Activity Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Sunset kayak at Kappil Lake"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#173D32] mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Kappil Backwaters"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#173D32] mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    placeholder="Carry water, cash for scooter parking, etc."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
                  >
                    {editingId ? 'Save Changes' : 'Add to Timeline'}
                  </button>
                </div>
              </form>
            )}

            {groupedByDay.length === 0 ? (
              <div className="p-8 rounded-xl bg-[#F8F7F2] text-center text-sm text-[#202824]/70">
                No activities planned yet. Click "Add Activity" to build Day 1.
              </div>
            ) : (
              <div className="space-y-8">
                {groupedByDay.map(([dayNum, items]) => (
                  <div key={dayNum} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <h3 className="text-sm font-bold text-[#173D32] uppercase tracking-wider tabular-nums">
                        Day {dayNum}
                      </h3>
                      <span className="text-xs text-[#202824]/55 tabular-nums">
                        {formatShortDate(items[0]?.date)}
                      </span>
                      <span className="h-px flex-1 bg-[#173D32]/10" />
                    </div>

                    <div className="space-y-3">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-xl bg-[#F8F7F2] border border-[#173D32]/10 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#287A5A] font-semibold">
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3.5 h-3.5" />
                                {item.time}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" />
                                {item.location}
                              </span>
                            </div>
                            <h4 className="text-sm sm:text-base font-bold text-[#173D32]">
                              {item.title}
                            </h4>
                            {item.notes && (
                              <p className="text-xs text-[#202824]/75">{item.notes}</p>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditForm(item)}
                              aria-label={`Edit ${item.title}`}
                              className="p-2 rounded-lg text-[#202824]/65 hover:bg-white hover:text-[#173D32] transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItineraryItem(trip.id, item.id)}
                              aria-label={`Delete ${item.title}`}
                              className="p-2 rounded-lg text-[#202824]/65 hover:bg-white hover:text-[#E06D53] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* RIGHT SIDEBAR: HOST CONTROL, MEMBERS, JOIN REQUESTS, SERVICES & DEMO BOOKINGS */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Group Code & Member Roster */}
            <div className="bg-[#173D32] text-[#F8F7F2] rounded-2xl p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl">Trip Group & Access</h2>
                <p className="text-xs text-[#F8F7F2]/75">
                  Share this Trip Group Code with travellers who hold a demo ticket reference.
                </p>
              </div>
              <div className="bg-white/10 border border-white/15 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold tracking-wider text-[#E9DDC8] tabular-nums">
                  {trip.inviteCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
              {host && (
                <button
                  type="button"
                  onClick={() => regenerateInvite(trip.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E9DDC8] hover:text-white cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate group code (Host)</span>
                </button>
              )}

              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <div className="text-xs font-semibold text-[#E9DDC8]">
                  Approved Members ({trip.memberDetails.length})
                </div>
                <ul className="space-y-2 text-xs text-[#F8F7F2]/90">
                  {trip.memberDetails.map((m) => (
                    <li
                      key={m.name}
                      className="flex items-center justify-between gap-2 bg-white/5 rounded-lg px-2.5 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-[#287A5A] text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                          {m.name
                            .split(' ')
                            .map((p) => p[0])
                            .join('')
                            .slice(0, 2)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold truncate">
                            {m.name}{' '}
                            <span className="text-[#E9DDC8] font-normal">
                              · {m.role === 'host' ? 'Host' : 'Member'}
                            </span>
                          </div>
                          {m.ticketRef && (
                            <div className="text-[10px] font-mono text-[#F8F7F2]/65">
                              Ref: {m.ticketRef}
                            </div>
                          )}
                        </div>
                      </div>
                      {host && m.role !== 'host' && (
                        <button
                          type="button"
                          onClick={() => removeMember(trip.id, m.name)}
                          title={`Remove ${m.name}`}
                          className="p-1 text-[#F8F7F2]/60 hover:text-[#E06D53] cursor-pointer"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Host Approval Queue */}
            {host && (
              <div className="bg-white rounded-2xl border border-[#173D32]/15 p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl text-[#173D32]">Pending Join Requests</h2>
                  <span className="text-xs font-bold text-[#E06D53] tabular-nums">
                    {pendingRequests.length}
                  </span>
                </div>
                {pendingRequests.length === 0 ? (
                  <p className="text-xs text-[#202824]/65">
                    No pending requests. Travellers joining with code {trip.inviteCode} appear here for your approval.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {pendingRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-3.5 rounded-xl bg-[#F8F7F2] border border-[#173D32]/12 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-[#173D32]">{req.name}</div>
                            <div className="text-[11px] text-[#202824]/65">{req.email}</div>
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-[#287A5A]">
                            {req.ticketRef}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#202824]/75">{req.journeyInfo}</p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => approveMemberRequest(trip.id, req.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#287A5A] hover:bg-[#173D32] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectMemberRequest(trip.id, req.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-[#173D32]/15 hover:border-[#E06D53] text-[#173D32] text-xs font-semibold cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Selected Services from Zero Bundles */}
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#173D32]">Selected Services</h2>
                <Link
                  to="/zero-bundles"
                  className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32]"
                >
                  + Add
                </Link>
              </div>
              <p className="text-xs text-[#202824]/65">
                Independent services attached from Zero Bundles (sample demo estimates).
              </p>

              {trip.selectedServices.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#F8F7F2] text-xs text-[#202824]/70 text-center space-y-2">
                  <p>No services attached yet.</p>
                  <Link
                    to="/zero-bundles"
                    className="inline-block font-semibold text-[#287A5A] underline"
                  >
                    Select buses, cabs, bikes, flights, or stays
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {trip.selectedServices.map((srv, idx) => (
                    <div
                      key={`${srv.id}-${idx}`}
                      className="p-3 rounded-xl bg-[#F8F7F2] border border-[#173D32]/10 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold uppercase text-[#287A5A]">
                          {srv.category} · {srv.subType}
                        </div>
                        <div className="text-xs font-bold text-[#173D32] truncate">
                          {srv.title}
                        </div>
                        <div className="text-xs font-semibold text-[#202824]/80 mt-0.5 tabular-nums">
                          {formatINR(srv.price)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTripService(trip.id, srv.id)}
                        aria-label={`Remove ${srv.title}`}
                        className="p-1 text-[#202824]/50 hover:text-[#E06D53] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <div className="pt-3 border-t border-[#173D32]/10 flex items-center justify-between text-sm font-bold text-[#173D32]">
                    <span>Services Total</span>
                    <span className="tabular-nums">{formatINR(servicesTotal)}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Tickets & Bookings */}
            <div className="bg-[#E7EEE7]/60 rounded-2xl border border-[#173D32]/12 p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#173D32]">
                  <Receipt className="w-4 h-4 text-[#287A5A]" />
                  <h2 className="font-serif text-xl">Tickets &amp; Bookings</h2>
                </div>
                <span className="text-xs font-bold text-[#287A5A] tabular-nums">
                  {tripTickets.length}
                </span>
              </div>

              {tripTickets.length === 0 ? (
                <div className="p-4 rounded-xl bg-white border border-[#173D32]/10 text-xs text-[#202824]/70 space-y-2">
                  <p>No confirmed demo e-tickets linked to this trip yet.</p>
                  <Link
                    to="/zero-bundles"
                    className="inline-block font-semibold text-[#287A5A] underline"
                  >
                    Book transport or stays in Zero Bundles →
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {tripTickets.map((tk) => (
                    <div
                      key={tk.id}
                      className="p-3.5 rounded-xl bg-white border border-[#173D32]/12 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#173D32] tabular-nums">
                          {tk.bookingReference}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#E7EEE7] text-[#287A5A] text-[10px] font-bold uppercase">
                          {tk.paymentStatus}
                        </span>
                      </div>
                      <div className="font-semibold text-[#173D32] truncate">
                        <span className="uppercase text-[#287A5A] mr-1">{tk.service.category}</span>·{' '}
                        {tk.service.title}
                      </div>
                      <div className="flex items-center justify-between text-[#202824]/70 tabular-nums">
                        <span>{tk.travelDate}</span>
                        <span className="font-bold text-[#173D32]">{formatINR(tk.totalAmount)}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTicketId(tk.id);
                            setTicketModalOpen(true);
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Ticket</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadTicketPdf(tk)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 hover:bg-[#E7EEE7] text-[#173D32] text-[11px] font-semibold cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          <span>Download PDF</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <ETicketModal
        isOpen={ticketModalOpen}
        onClose={() => {
          setTicketModalOpen(false);
          setActiveTicketId(undefined);
        }}
        tickets={tripTickets}
        initialTicketId={activeTicketId}
      />
    </SiteLayout>
  );
}
