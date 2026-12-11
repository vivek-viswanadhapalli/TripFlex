import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Download,
  Eye,
  Lock,
  Plus,
  Receipt,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import { DemoAccessBanner } from '@/src/components/DemoAccessBanner';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { ETicketModal } from '@/src/components/ETicketModal';
import { JoinTripModal } from '@/src/components/JoinTripModal';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { isTripHost, isTripMember } from '@/src/services/tripflexService';
import type { ETicketRecord, TripStatus } from '@/src/types/tripflex';
import { formatDateRange, formatINR } from '@/src/utils/formatters';
import { downloadTicketAsPdf } from '@/src/utils/ticketGenerator';

type TripTab = 'all' | TripStatus;

const STATUS_LABELS: Record<TripStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
};

export function TripsPage({ defaultOpenJoin = false }: { defaultOpenJoin?: boolean }) {
  const { store, showToast } = useTripFlex();
  const [tab, setTab] = useState<TripTab>('all');
  const [joinOpen, setJoinOpen] = useState(defaultOpenJoin);
  const [joinInitialCode, setJoinInitialCode] = useState('');
  const [viewingTickets, setViewingTickets] = useState<ETicketRecord[]>([]);
  const [viewingTicketId, setViewingTicketId] = useState<string | undefined>(undefined);

  const counts = {
    all: store.trips.length,
    upcoming: store.trips.filter((t) => t.status === 'upcoming').length,
    ongoing: store.trips.filter((t) => t.status === 'ongoing').length,
    completed: store.trips.filter((t) => t.status === 'completed').length,
  };

  const visibleTrips =
    tab === 'all' ? store.trips : store.trips.filter((t) => t.status === tab);

  const handleQuickPdfDownload = async (ticket: ETicketRecord) => {
    try {
      await downloadTicketAsPdf(ticket);
      showToast(`Downloaded PDF for ${ticket.bookingReference}`);
    } catch {
      showToast('Could not download PDF — open ticket viewer to print');
    }
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#173D32]/12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-1.5">
              Trip Management · Host & Member Control
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">My Trips</h1>
            <p className="text-sm text-[#202824]/70 mt-1">
              Organize routes as Host, approve join requests, or join an existing group using a Trip Code.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setJoinInitialCode('');
                setJoinOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Ticket className="w-4 h-4 text-[#287A5A]" />
              <span>Join Existing Trip</span>
            </button>
            <Link
              to="/trips/new"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create Trip</span>
            </Link>
          </div>
        </div>

        <DemoAccessBanner
          onOpenJoinModal={() => {
            setJoinInitialCode('');
            setJoinOpen(true);
          }}
        />

        {/* Interactive Status Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'upcoming', 'ongoing', 'completed'] as TripTab[]).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setTab(statusKey)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === statusKey
                  ? 'bg-[#173D32] text-[#F8F7F2]'
                  : 'bg-white text-[#202824]/75 border border-[#173D32]/12 hover:bg-[#E7EEE7]'
              }`}
            >
              {statusKey === 'all' ? 'All Trips' : STATUS_LABELS[statusKey]} ({counts[statusKey]})
            </button>
          ))}
        </div>

        {visibleTrips.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#173D32]/12 p-12 text-center space-y-4">
            <h2 className="font-serif text-2xl text-[#173D32]">No trips in this stage</h2>
            <p className="text-sm text-[#202824]/70 max-w-md mx-auto">
              Start a new trip plan or explore Indian destinations to build your next itinerary.
            </p>
            <Link
              to="/trips/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>Plan a Trip</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTrips.map((trip) => {
              const servicesTotal = trip.selectedServices.reduce((sum, s) => sum + s.price, 0);
              const host = isTripHost(trip, store.user);
              const member = isTripMember(trip, store.user);
              const pendingCount = trip.joinRequests.filter((r) => r.status === 'pending').length;

              return (
                <article
                  key={trip.id}
                  className="bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link to={`/trips/${trip.id}`} className="block aspect-[16/10] overflow-hidden relative">
                      <DestinationVisual
                        src={trip.coverImage}
                        alt={trip.name}
                        className="w-full h-full hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between text-xs text-[#202824]/65">
                        <span className="font-semibold text-[#287A5A]">
                          {STATUS_LABELS[trip.status]} · {trip.destinationName}
                        </span>
                        <span className="font-mono text-[11px] text-[#202824]/55">
                          {trip.inviteCode}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        {host ? (
                          <span className="inline-flex items-center gap-1 text-[#173D32]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#287A5A]" />
                            <span>Host / Admin</span>
                            {pendingCount > 0 && (
                              <span className="text-[#E06D53] tabular-nums">
                                · {pendingCount} pending request{pendingCount === 1 ? '' : 's'}
                              </span>
                            )}
                          </span>
                        ) : member ? (
                          <span className="inline-flex items-center gap-1 text-[#287A5A]">
                            <Users className="w-3.5 h-3.5" />
                            <span>Approved Member</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#E06D53]">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Private Group (Not Joined)</span>
                          </span>
                        )}
                      </div>

                      <Link to={`/trips/${trip.id}`}>
                        <h2 className="text-lg font-bold text-[#173D32] hover:text-[#287A5A] transition-colors">
                          {trip.name}
                        </h2>
                      </Link>
                      <p className="text-xs text-[#202824]/75 line-clamp-2 leading-relaxed">
                        {trip.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#173D32]/8 text-xs">
                        <div>
                          <div className="flex items-center gap-1 text-[#202824]/55">
                            <Calendar className="w-3 h-3" />
                            <span>Dates</span>
                          </div>
                          <div className="font-semibold text-[#173D32] mt-0.5 truncate tabular-nums">
                            {formatDateRange(trip.startDate, trip.endDate)}
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-1 text-[#202824]/55">
                            <Users className="w-3 h-3" />
                            <span>Group</span>
                          </div>
                          <div className="font-semibold text-[#173D32] mt-0.5 tabular-nums">
                            {trip.members.length} members
                          </div>
                        </div>
                        <div>
                          <div className="flex items-center gap-1 text-[#202824]/55">
                            <Wallet className="w-3 h-3" />
                            <span>Budget</span>
                          </div>
                          <div className="font-semibold text-[#173D32] mt-0.5 tabular-nums">
                            {formatINR(trip.budget)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-[#F8F7F2]/70 border-t border-[#173D32]/8 flex items-center justify-between text-xs">
                    <span className="text-[#202824]/70 tabular-nums">
                      {trip.selectedServices.length} services ({formatINR(servicesTotal)})
                    </span>
                    {member ? (
                      <Link
                        to={`/trips/${trip.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#173D32] hover:text-[#E06D53]"
                      >
                        <span>Open Trip</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setJoinInitialCode(trip.inviteCode);
                          setJoinOpen(true);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[#E06D53] hover:text-[#173D32] cursor-pointer"
                      >
                        <span>Request Join</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Tickets & Bookings Section */}
        <section className="pt-6 border-t border-[#173D32]/12 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
                <Receipt className="w-3.5 h-3.5" />
                <span>Saved E-Tickets · Demo Vouchers</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32] mt-1">
                Tickets &amp; Bookings ({store.tickets.length})
              </h2>
              <p className="text-xs text-[#202824]/70 mt-0.5">
                Every confirmed Zero Bundles payment issues a printable TripFlex demo voucher stored across refreshes.
              </p>
            </div>
            <Link
              to="/zero-bundles"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-xs font-semibold shrink-0 self-start sm:self-auto"
            >
              <span>Book Flexible Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {store.tickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-8 text-center space-y-3">
              <p className="text-sm text-[#202824]/75">
                No confirmed e-tickets generated yet. Complete a simulated checkout in Zero Bundles to view, print, or download your demo voucher.
              </p>
              <Link
                to="/zero-bundles"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E06D53] text-white text-xs font-semibold"
              >
                <span>Open Zero Bundles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {store.tickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className="bg-white rounded-2xl border border-[#173D32]/12 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#173D32] tabular-nums">
                        {ticket.bookingReference}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#E7EEE7] text-[#287A5A] text-[11px] font-bold uppercase tracking-wide">
                        {ticket.paymentStatus} · DEMO
                      </span>
                    </div>

                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#287A5A]">
                        {ticket.service.category} · {ticket.service.subType}
                      </div>
                      <h3 className="text-base font-bold text-[#173D32] mt-0.5">
                        {ticket.service.title}
                      </h3>
                      <p className="text-xs text-[#202824]/70">{ticket.service.routeOrLocation}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#173D32]/10 text-xs">
                      <div>
                        <span className="text-[#202824]/55 block text-[10px]">Travel Date</span>
                        <span className="font-semibold text-[#173D32] tabular-nums">
                          {ticket.travelDate}
                        </span>
                      </div>
                      <div>
                        <span className="text-[#202824]/55 block text-[10px]">Amount</span>
                        <span className="font-bold text-[#173D32] tabular-nums">
                          {formatINR(ticket.totalAmount)}
                        </span>
                      </div>
                      <div className="truncate">
                        <span className="text-[#202824]/55 block text-[10px]">Trip</span>
                        <span className="font-medium text-[#173D32] truncate block">
                          {ticket.tripName || 'Standalone'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#173D32]/10">
                    <button
                      type="button"
                      onClick={() => {
                        setViewingTickets(store.tickets);
                        setViewingTicketId(ticket.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Ticket</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickPdfDownload(ticket)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] text-xs font-semibold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <JoinTripModal
        isOpen={joinOpen}
        onClose={() => setJoinOpen(false)}
        initialGroupCode={joinInitialCode}
      />

      <ETicketModal
        isOpen={viewingTickets.length > 0}
        onClose={() => {
          setViewingTickets([]);
          setViewingTicketId(undefined);
        }}
        tickets={viewingTickets}
        initialTicketId={viewingTicketId}
      />
    </SiteLayout>
  );
}
