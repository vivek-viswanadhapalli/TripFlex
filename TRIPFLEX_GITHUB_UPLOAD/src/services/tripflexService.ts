import {
  DEMO_BUNDLE_INVENTORY,
  INITIAL_STORE,
  SAMPLE_TICKET_REFERENCES,
} from '@/src/data/seedData';
import { deleteMediaBlob, saveMediaBlob } from '@/src/services/mediaStorage';
import type {
  BundleCategory,
  BundleServiceItem,
  DemoBookingConfirmation,
  Destination,
  ETicketRecord,
  ItineraryItem,
  TimeCapsule,
  Trip,
  TripFlexStore,
  TripSnapItem,
  UserProfile,
} from '@/src/types/tripflex';
import { generateInviteCode } from '@/src/utils/formatters';

const STORAGE_KEY = 'tripflex_store_v2';
const LEGACY_KEY = 'tripflex_store_v1';

function normalizeTrip(trip: Trip, fallbackUser: UserProfile): Trip {
  const hostName = trip.hostName || fallbackUser.name || 'Aarav Sharma';
  const hostEmail = trip.hostEmail || fallbackUser.email || 'aarav.sharma@tripflex.demo';
  const members = trip.members?.length ? trip.members : [hostName];
  const memberDetails =
    trip.memberDetails?.length
      ? trip.memberDetails
      : members.map((m, idx) => ({
          name: m,
          email: `${m.toLowerCase().replace(/\s+/g, '.')}@tripflex.demo`,
          role: idx === 0 ? ('host' as const) : ('member' as const),
          ticketRef: idx === 0 ? 'HOST-CREATOR' : 'TF-BUS-1042',
          joinedAt: trip.startDate || '2026-12-01',
        }));

  return {
    ...trip,
    hostName,
    hostEmail,
    members,
    memberDetails,
    joinRequests: trip.joinRequests || [],
    bookings: trip.bookings || [],
    tickets: trip.tickets || [],
  };
}

function mergeDestinations(existing: Destination[] | undefined): Destination[] {
  if (!existing || existing.length === 0) return INITIAL_STORE.destinations;
  const savedSlugs = new Set(existing.filter((d) => d.saved).map((d) => d.slug));
  return INITIAL_STORE.destinations.map((d) => ({
    ...d,
    saved: savedSlugs.has(d.slug) || d.saved,
  }));
}

export function loadStore(): TripFlexStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    if (!raw) {
      saveStore(INITIAL_STORE);
      return INITIAL_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<TripFlexStore>;
    const user = { ...INITIAL_STORE.user, ...(parsed.user || {}) };
    const trips = (parsed.trips?.length ? parsed.trips : INITIAL_STORE.trips).map((t) =>
      normalizeTrip(t, user)
    );

    // Filter out any legacy invalid cart items while keeping valid 6-category ones
    const validIds = new Set(DEMO_BUNDLE_INVENTORY.map((i) => i.id));
    const bundleCart = (parsed.bundleCart || INITIAL_STORE.bundleCart).filter((item) =>
      validIds.has(item.id)
    );

    const next: TripFlexStore = {
      ...INITIAL_STORE,
      ...parsed,
      user,
      destinations: mergeDestinations(parsed.destinations),
      reels: parsed.reels?.length ? parsed.reels : INITIAL_STORE.reels,
      trips,
      communityRooms: parsed.communityRooms || INITIAL_STORE.communityRooms,
      bundleCart: bundleCart.length ? bundleCart : [],
      skippedCategories: parsed.skippedCategories ?? [],
      tripSnaps: parsed.tripSnaps ?? INITIAL_STORE.tripSnaps,
      capsules: parsed.capsules ?? INITIAL_STORE.capsules,
      demoBookings: parsed.demoBookings ?? [],
      tickets: parsed.tickets ?? [],
      ticketCounter: Math.max(1, parsed.ticketCounter ?? ((parsed.tickets?.length || 0) + 1)),
    };
    saveStore(next);
    return next;
  } catch {
    return INITIAL_STORE;
  }
}

export function saveStore(store: TripFlexStore): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // LocalStorage quota guard: large media blobs live in IndexedDB
  }
}

export function resetDemoStore(): TripFlexStore {
  saveStore(INITIAL_STORE);
  return INITIAL_STORE;
}

export function getBundleInventory(): BundleServiceItem[] {
  return DEMO_BUNDLE_INVENTORY;
}

export function isTripHost(trip: Trip, user: UserProfile): boolean {
  if (!user.isAuthenticated) return false;
  return (
    trip.hostEmail.toLowerCase() === user.email.toLowerCase() ||
    trip.hostName.toLowerCase() === user.name.toLowerCase()
  );
}

export function isTripMember(trip: Trip, user: UserProfile): boolean {
  if (!user.isAuthenticated) return false;
  if (isTripHost(trip, user)) return true;
  return (
    trip.members.some((m) => m.toLowerCase() === user.name.toLowerCase()) ||
    trip.memberDetails.some(
      (m) =>
        m.email.toLowerCase() === user.email.toLowerCase() ||
        m.name.toLowerCase() === user.name.toLowerCase()
    )
  );
}

export function getDestinationBySlug(store: TripFlexStore, slug: string): Destination | undefined {
  return store.destinations.find((d) => d.slug === slug);
}

export function toggleDestinationSave(store: TripFlexStore, slug: string): TripFlexStore {
  const destinations = store.destinations.map((d) =>
    d.slug === slug ? { ...d, saved: !d.saved } : d
  );
  const next = { ...store, destinations };
  saveStore(next);
  return next;
}

export function toggleReelLike(store: TripFlexStore, reelId: string): TripFlexStore {
  const reels = store.reels.map((r) =>
    r.id === reelId
      ? { ...r, liked: !r.liked, likes: r.liked ? r.likes - 1 : r.likes + 1 }
      : r
  );
  const next = { ...store, reels };
  saveStore(next);
  return next;
}

export function toggleReelSave(store: TripFlexStore, reelId: string): TripFlexStore {
  const reels = store.reels.map((r) =>
    r.id === reelId ? { ...r, saved: !r.saved } : r
  );
  const next = { ...store, reels };
  saveStore(next);
  return next;
}

export interface CreateTripInput {
  name: string;
  destinationSlug: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  budget: number;
  travelerCount: number;
  description: string;
  coverImage: string;
}

export function createTrip(store: TripFlexStore, input: CreateTripInput): { store: TripFlexStore; trip: Trip } {
  const id = `trip-${Date.now()}`;
  const today = new Date().toISOString().slice(0, 10);
  const status =
    input.endDate < today ? 'completed' : input.startDate <= today ? 'ongoing' : 'upcoming';

  const newTrip: Trip = {
    id,
    name: input.name.trim(),
    destinationSlug: input.destinationSlug,
    destinationName: input.destinationName,
    startDate: input.startDate,
    endDate: input.endDate,
    status,
    budget: input.budget,
    travelerCount: input.travelerCount,
    description: input.description.trim(),
    coverImage: input.coverImage,
    inviteCode: generateInviteCode(input.destinationSlug),
    hostName: store.user.name,
    hostEmail: store.user.email,
    members: [store.user.name],
    memberDetails: [
      {
        name: store.user.name,
        email: store.user.email,
        role: 'host',
        ticketRef: 'HOST-CREATOR',
        joinedAt: today,
      },
    ],
    joinRequests: [],
    itinerary: [
      {
        id: `it-${Date.now()}`,
        day: 1,
        date: input.startDate,
        time: '10:00',
        title: `Arrive in ${input.destinationName} & check in`,
        location: input.destinationName,
        notes: 'Initial arrival checkpoint—customize or add activities below.',
      },
    ],
    selectedServices: [],
    bookings: [],
  };

  const communityRooms = {
    ...store.communityRooms,
    [id]: {
      tripId: id,
      recentUpdate: `${store.user.name} created this trip room as Host.`,
      polls: [
        {
          id: `poll-${Date.now()}`,
          question: `What pace should we keep for ${input.destinationName}?`,
          options: [
            { id: 'opt-1', label: 'Balanced sightseeing & cafe time', votes: 1 },
            { id: 'opt-2', label: 'Sunrise treks & packed adventure', votes: 0 },
          ],
          votedOptionId: 'opt-1',
        },
      ],
      suggestions: [],
      discussions: [
        {
          id: `disc-${Date.now()}`,
          author: store.user.name,
          message: `Welcome to ${newTrip.name}! Share your ideas or vote on activities here.`,
          timestamp: 'Just now',
        },
      ],
    },
  };

  const next = {
    ...store,
    trips: [newTrip, ...store.trips],
    communityRooms,
  };
  saveStore(next);
  return { store: next, trip: newTrip };
}

export function regenerateTripInviteCode(store: TripFlexStore, tripId: string): TripFlexStore {
  const trips = store.trips.map((t) =>
    t.id === tripId ? { ...t, inviteCode: generateInviteCode(t.destinationSlug) } : t
  );
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function validateSampleTicket(ticketRef: string): boolean {
  const clean = ticketRef.trim().toUpperCase();
  if (SAMPLE_TICKET_REFERENCES.some((t) => t.code === clean)) return true;
  return /^TF-[A-Z]{2,4}-\d{3,6}$/.test(clean) || /^TF-DEMO-\d{4,8}$/.test(clean);
}

export function submitJoinTripRequest(
  store: TripFlexStore,
  input: {
    groupCode: string;
    name: string;
    email: string;
    ticketRef: string;
    journeyInfo: string;
  }
): { store: TripFlexStore; error?: string; tripName?: string } {
  const normalizedCode = input.groupCode.trim().toUpperCase();
  const targetTrip = store.trips.find(
    (t) => t.inviteCode.toUpperCase() === normalizedCode
  );
  if (!targetTrip) {
    return { store, error: `No trip found matching group code "${input.groupCode}".` };
  }
  if (!validateSampleTicket(input.ticketRef)) {
    return {
      store,
      error:
        'Ticket reference could not be verified in demo records. Use a sample reference such as TF-BUS-1042 or TF-CAB-8819.',
    };
  }
  const alreadyMember = targetTrip.memberDetails.some(
    (m) => m.email.toLowerCase() === input.email.trim().toLowerCase()
  );
  if (alreadyMember) {
    return { store, error: `${input.name} is already an approved member of ${targetTrip.name}.` };
  }

  const req = {
    id: `req-${Date.now()}`,
    name: input.name.trim(),
    email: input.email.trim(),
    ticketRef: input.ticketRef.trim().toUpperCase(),
    journeyInfo: input.journeyInfo.trim() || 'Joining group itinerary',
    status: 'pending' as const,
    requestedAt: 'Just now',
  };

  const trips = store.trips.map((t) =>
    t.id === targetTrip.id
      ? { ...t, joinRequests: [req, ...t.joinRequests] }
      : t
  );
  const next = { ...store, trips };
  saveStore(next);
  return { store: next, tripName: targetTrip.name };
}

export function approveJoinRequest(
  store: TripFlexStore,
  tripId: string,
  requestId: string
): TripFlexStore {
  const today = new Date().toISOString().slice(0, 10);
  const trips = store.trips.map((t) => {
    if (t.id !== tripId) return t;
    const req = t.joinRequests.find((r) => r.id === requestId);
    if (!req) return t;
    const joinRequests = t.joinRequests.map((r) =>
      r.id === requestId ? { ...r, status: 'approved' as const } : r
    );
    const existsInMembers = t.members.some(
      (m) => m.toLowerCase() === req.name.toLowerCase()
    );
    const members = existsInMembers ? t.members : [...t.members, req.name];
    const memberDetails = existsInMembers
      ? t.memberDetails
      : [
          ...t.memberDetails,
          {
            name: req.name,
            email: req.email,
            role: 'member' as const,
            ticketRef: req.ticketRef,
            joinedAt: today,
          },
        ];
    return {
      ...t,
      members,
      memberDetails,
      travelerCount: Math.max(t.travelerCount, members.length),
      joinRequests,
    };
  });
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function rejectJoinRequest(
  store: TripFlexStore,
  tripId: string,
  requestId: string
): TripFlexStore {
  const trips = store.trips.map((t) => {
    if (t.id !== tripId) return t;
    return {
      ...t,
      joinRequests: t.joinRequests.map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const } : r
      ),
    };
  });
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function removeTripMember(
  store: TripFlexStore,
  tripId: string,
  memberName: string
): TripFlexStore {
  const trips = store.trips.map((t) => {
    if (t.id !== tripId) return t;
    if (t.hostName.toLowerCase() === memberName.toLowerCase()) return t;
    return {
      ...t,
      members: t.members.filter((m) => m.toLowerCase() !== memberName.toLowerCase()),
      memberDetails: t.memberDetails.filter(
        (m) => m.name.toLowerCase() !== memberName.toLowerCase()
      ),
    };
  });
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function upsertItineraryItem(
  store: TripFlexStore,
  tripId: string,
  item: Omit<ItineraryItem, 'id'> & { id?: string }
): TripFlexStore {
  const trips = store.trips.map((t) => {
    if (t.id !== tripId) return t;
    const exists = item.id && t.itinerary.some((i) => i.id === item.id);
    const updatedItinerary = exists
      ? t.itinerary.map((i) => (i.id === item.id ? { ...(item as ItineraryItem) } : i))
      : [...t.itinerary, { ...item, id: `it-${Date.now()}` }];

    updatedItinerary.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
    return { ...t, itinerary: updatedItinerary };
  });
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function deleteItineraryItem(store: TripFlexStore, tripId: string, itemId: string): TripFlexStore {
  const trips = store.trips.map((t) =>
    t.id === tripId ? { ...t, itinerary: t.itinerary.filter((i) => i.id !== itemId) } : t
  );
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function toggleBundleCartItem(
  store: TripFlexStore,
  item: BundleServiceItem,
  allowDuplicate = false
): TripFlexStore {
  const exists = store.bundleCart.some((c) => c.id === item.id);
  const bundleCart =
    exists && !allowDuplicate
      ? store.bundleCart.filter((c) => c.id !== item.id)
      : [...store.bundleCart, item];
  const skippedCategories =
    exists && !allowDuplicate
      ? store.skippedCategories
      : store.skippedCategories.filter((cat) => cat !== item.category);
  const next = { ...store, bundleCart, skippedCategories };
  saveStore(next);
  return next;
}

export function toggleSkipCategory(store: TripFlexStore, category: BundleCategory): TripFlexStore {
  const isSkipped = store.skippedCategories.includes(category);
  const skippedCategories = isSkipped
    ? store.skippedCategories.filter((c) => c !== category)
    : [...store.skippedCategories, category];
  const bundleCart = isSkipped
    ? store.bundleCart
    : store.bundleCart.filter((item) => item.category !== category);
  const next = { ...store, skippedCategories, bundleCart };
  saveStore(next);
  return next;
}

export function attachBundleCartToTrip(
  store: TripFlexStore,
  tripId: string,
  allowDuplicates = false
): { store: TripFlexStore; addedCount: number; skippedDuplicates: number } {
  let addedCount = 0;
  let skippedDuplicates = 0;
  const trips = store.trips.map((t) => {
    if (t.id !== tripId) return t;
    if (allowDuplicates) {
      addedCount = store.bundleCart.length;
      return {
        ...t,
        selectedServices: [...t.selectedServices, ...store.bundleCart],
      };
    }
    const existingIds = new Set(t.selectedServices.map((s) => s.id));
    const uniqueNew = store.bundleCart.filter((s) => {
      if (existingIds.has(s.id)) {
        skippedDuplicates += 1;
        return false;
      }
      return true;
    });
    addedCount = uniqueNew.length;
    return { ...t, selectedServices: [...t.selectedServices, ...uniqueNew] };
  });
  const next = { ...store, trips };
  saveStore(next);
  return { store: next, addedCount, skippedDuplicates };
}

export interface DemoCheckoutInput {
  paymentMethod: 'upi' | 'card' | 'qr';
  travellerName: string;
  travellerEmail: string;
  travellerPhone?: string;
  travelDate?: string;
  rentalEndDate?: string;
  pickupTime?: string;
  passengerCount?: number;
  status: 'confirmed' | 'failed' | 'cancelled';
  targetTripId?: string;
  idempotencyKey?: string;
}

function formatTicketReference(counter: number): string {
  const year = new Date().getFullYear();
  return `TFX-${year}-${String(counter).padStart(6, '0')}`;
}

export function recordDemoCheckout(
  store: TripFlexStore,
  input: DemoCheckoutInput
): { store: TripFlexStore; booking: DemoBookingConfirmation; tickets: ETicketRecord[] } {
  const sessionKey = input.idempotencyKey || `idem-${Date.now()}`;

  // Guard against duplicate ticket generation if confirmation is triggered twice
  if (input.status === 'confirmed') {
    const existingTickets = store.tickets.filter((t) => t.idempotencyKey === sessionKey);
    if (existingTickets.length > 0) {
      const existingBooking =
        store.demoBookings.find((b) => b.id === existingTickets[0].checkoutId) || {
          id: existingTickets[0].checkoutId,
          referenceId: existingTickets[0].bookingReference,
          ticketReferences: existingTickets.map((t) => t.bookingReference),
          paymentMethod: input.paymentMethod,
          travellerName: input.travellerName,
          travellerEmail: input.travellerEmail,
          totalAmount: existingTickets.reduce((sum, t) => sum + t.totalAmount, 0),
          services: existingTickets.map((t) => t.service),
          status: 'confirmed' as const,
          createdAt: existingTickets[0].issuedAt,
        };
      return { store, booking: existingBooking, tickets: existingTickets };
    }
  }

  const totalAmount = store.bundleCart.reduce((sum, item) => sum + item.price, 0);
  const nowStr = new Date().toLocaleString('en-IN');
  const checkoutId = `bk-${Date.now()}`;

  // Failed or cancelled payments must never generate confirmed tickets or attach services
  if (input.status !== 'confirmed') {
    const failedBooking: DemoBookingConfirmation = {
      id: checkoutId,
      referenceId: `TF-ATTEMPT-${Math.floor(100000 + Math.random() * 899999)}`,
      paymentMethod: input.paymentMethod,
      travellerName: input.travellerName,
      travellerEmail: input.travellerEmail,
      totalAmount,
      services: [...store.bundleCart],
      status: input.status,
      createdAt: nowStr,
    };
    const next: TripFlexStore = {
      ...store,
      demoBookings: [failedBooking, ...store.demoBookings],
    };
    saveStore(next);
    return { store: next, booking: failedBooking, tickets: [] };
  }

  const targetTrip = input.targetTripId
    ? store.trips.find((t) => t.id === input.targetTripId)
    : undefined;
  const resolvedTravelDate =
    input.travelDate || targetTrip?.startDate || new Date().toISOString().slice(0, 10);
  const passengerCount = Math.max(1, input.passengerCount ?? 1);

  let nextCounter = Math.max(1, store.ticketCounter || 1);
  const generatedTickets: ETicketRecord[] = store.bundleCart.map((srv, idx) => {
    const bookingReference = formatTicketReference(nextCounter);
    nextCounter += 1;
    return {
      id: `tkt-${Date.now()}-${idx}`,
      bookingReference,
      checkoutId,
      idempotencyKey: sessionKey,
      tripId: targetTrip?.id,
      tripName: targetTrip?.name,
      service: srv,
      travelDate: resolvedTravelDate,
      rentalEndDate: input.rentalEndDate,
      pickupTime: input.pickupTime || srv.departureTime,
      travellerName: input.travellerName,
      travellerEmail: input.travellerEmail,
      travellerPhone: input.travellerPhone?.trim() || undefined,
      passengerCount,
      fareBase: srv.price,
      demoConvenienceFee: 0,
      totalAmount: srv.price,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'CONFIRMED',
      issuedAt: nowStr,
    };
  });

  const booking: DemoBookingConfirmation = {
    id: checkoutId,
    referenceId: generatedTickets[0]?.bookingReference || formatTicketReference(nextCounter),
    ticketReferences: generatedTickets.map((t) => t.bookingReference),
    paymentMethod: input.paymentMethod,
    travellerName: input.travellerName,
    travellerEmail: input.travellerEmail,
    totalAmount,
    services: [...store.bundleCart],
    status: 'confirmed',
    createdAt: nowStr,
  };

  let next: TripFlexStore = {
    ...store,
    demoBookings: [booking, ...store.demoBookings],
    tickets: [...generatedTickets, ...store.tickets],
    ticketCounter: nextCounter,
  };

  if (targetTrip) {
    const syncRes = attachBundleCartToTrip(next, targetTrip.id, false);
    next = {
      ...syncRes.store,
      trips: syncRes.store.trips.map((t) => {
        if (t.id !== targetTrip.id) return t;
        const alreadyBooking = t.bookings.some((b) => b.id === booking.id);
        const existingRefs = new Set((t.tickets || []).map((tk) => tk.bookingReference));
        const newTripTickets = generatedTickets.filter(
          (tk) => !existingRefs.has(tk.bookingReference)
        );
        return {
          ...t,
          bookings: alreadyBooking ? t.bookings : [booking, ...t.bookings],
          tickets: [...newTripTickets, ...(t.tickets || [])],
        };
      }),
    };
  }

  // Clear active Zero Bundles selection cart after successful confirmation to avoid accidental double booking
  next = {
    ...next,
    bundleCart: [],
  };

  saveStore(next);
  return { store: next, booking, tickets: generatedTickets };
}

export function removeServiceFromTrip(store: TripFlexStore, tripId: string, serviceId: string): TripFlexStore {
  const trips = store.trips.map((t) =>
    t.id === tripId
      ? { ...t, selectedServices: t.selectedServices.filter((s) => s.id !== serviceId) }
      : t
  );
  const next = { ...store, trips };
  saveStore(next);
  return next;
}

export function voteInCommunityPoll(
  store: TripFlexStore,
  tripId: string,
  pollId: string,
  optionId: string
): TripFlexStore {
  const room = store.communityRooms[tripId];
  if (!room) return store;

  const polls = room.polls.map((p) => {
    if (p.id !== pollId) return p;
    const prevVote = p.votedOptionId;
    if (prevVote === optionId) return p;
    const options = p.options.map((opt) => {
      if (opt.id === prevVote) return { ...opt, votes: Math.max(0, opt.votes - 1) };
      if (opt.id === optionId) return { ...opt, votes: opt.votes + 1 };
      return opt;
    });
    return { ...p, options, votedOptionId: optionId };
  });

  const next = {
    ...store,
    communityRooms: {
      ...store.communityRooms,
      [tripId]: { ...room, polls },
    },
  };
  saveStore(next);
  return next;
}

export function addCommunitySuggestion(
  store: TripFlexStore,
  tripId: string,
  title: string,
  category: string
): TripFlexStore {
  const room = store.communityRooms[tripId];
  if (!room) return store;
  const suggestion = {
    id: `sug-${Date.now()}`,
    author: store.user.name,
    title: title.trim(),
    category,
    votes: 1,
    voted: true,
    createdAt: 'Just now',
  };
  const next = {
    ...store,
    communityRooms: {
      ...store.communityRooms,
      [tripId]: {
        ...room,
        recentUpdate: `${store.user.name} suggested "${suggestion.title}".`,
        suggestions: [suggestion, ...room.suggestions],
      },
    },
  };
  saveStore(next);
  return next;
}

export function toggleSuggestionVote(
  store: TripFlexStore,
  tripId: string,
  suggestionId: string
): TripFlexStore {
  const room = store.communityRooms[tripId];
  if (!room) return store;
  const suggestions = room.suggestions.map((s) =>
    s.id === suggestionId
      ? { ...s, voted: !s.voted, votes: s.voted ? Math.max(0, s.votes - 1) : s.votes + 1 }
      : s
  );
  const next = {
    ...store,
    communityRooms: {
      ...store.communityRooms,
      [tripId]: { ...room, suggestions },
    },
  };
  saveStore(next);
  return next;
}

export function addCommunityDiscussion(
  store: TripFlexStore,
  tripId: string,
  message: string
): TripFlexStore {
  const room = store.communityRooms[tripId];
  if (!room) return store;
  const post = {
    id: `disc-${Date.now()}`,
    author: store.user.name,
    message: message.trim(),
    timestamp: 'Just now',
  };
  const next = {
    ...store,
    communityRooms: {
      ...store.communityRooms,
      [tripId]: {
        ...room,
        recentUpdate: `${store.user.name} posted a new message.`,
        discussions: [...room.discussions, post],
      },
    },
  };
  saveStore(next);
  return next;
}

export function deleteCommunityDiscussion(
  store: TripFlexStore,
  tripId: string,
  postId: string
): TripFlexStore {
  const room = store.communityRooms[tripId];
  if (!room) return store;
  const next = {
    ...store,
    communityRooms: {
      ...store.communityRooms,
      [tripId]: {
        ...room,
        discussions: room.discussions.filter((d) => d.id !== postId),
      },
    },
  };
  saveStore(next);
  return next;
}

export async function addTripSnapBatch(
  store: TripFlexStore,
  items: Omit<TripSnapItem, 'id' | 'likes' | 'liked' | 'comments' | 'uploadedAt'>[]
): Promise<TripFlexStore> {
  const uploadedAt = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const createdItems: TripSnapItem[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const input = items[i];
    const id = `snap-${Date.now()}-${i}`;
    let storedUrl = input.url;
    let mediaKey: string | undefined;

    if (input.url.startsWith('data:')) {
      mediaKey = `media-${id}`;
      const savedInIdb = await saveMediaBlob(mediaKey, input.url);
      if (savedInIdb) {
        storedUrl = `idb://${mediaKey}`;
      }
    }

    createdItems.push({
      ...input,
      id,
      url: storedUrl,
      mediaKey,
      uploadedAt,
      likes: 1,
      liked: true,
      comments: [],
    });
  }

  const next = { ...store, tripSnaps: [...createdItems, ...store.tripSnaps] };
  saveStore(next);
  return next;
}

export function deleteTripSnapItem(store: TripFlexStore, snapId: string): TripFlexStore {
  const target = store.tripSnaps.find((s) => s.id === snapId);
  if (target?.mediaKey) {
    deleteMediaBlob(target.mediaKey);
  }
  const next = {
    ...store,
    tripSnaps: store.tripSnaps.filter((s) => s.id !== snapId),
  };
  saveStore(next);
  return next;
}

export function toggleTripSnapLike(store: TripFlexStore, snapId: string): TripFlexStore {
  const tripSnaps = store.tripSnaps.map((s) =>
    s.id === snapId
      ? { ...s, liked: !s.liked, likes: s.liked ? Math.max(0, s.likes - 1) : s.likes + 1 }
      : s
  );
  const next = { ...store, tripSnaps };
  saveStore(next);
  return next;
}

export function addTripSnapComment(store: TripFlexStore, snapId: string, text: string): TripFlexStore {
  const tripSnaps = store.tripSnaps.map((s) =>
    s.id === snapId
      ? {
          ...s,
          comments: [
            ...s.comments,
            {
              id: `cmt-${Date.now()}`,
              author: store.user.name,
              text: text.trim(),
              createdAt: 'Just now',
            },
          ],
        }
      : s
  );
  const next = { ...store, tripSnaps };
  saveStore(next);
  return next;
}

export function createTimeCapsule(
  store: TripFlexStore,
  input: Omit<TimeCapsule, 'id' | 'createdAt' | 'demoUnlocked'>
): TripFlexStore {
  const capsule: TimeCapsule = {
    ...input,
    id: `cap-${Date.now()}`,
    createdAt: new Date().toISOString().slice(0, 10),
    demoUnlocked: false,
  };
  const next = { ...store, capsules: [capsule, ...store.capsules] };
  saveStore(next);
  return next;
}

export function toggleCapsuleDemoUnlock(store: TripFlexStore, capsuleId: string): TripFlexStore {
  const capsules = store.capsules.map((c) =>
    c.id === capsuleId ? { ...c, demoUnlocked: !c.demoUnlocked } : c
  );
  const next = { ...store, capsules };
  saveStore(next);
  return next;
}

export function updateUserProfile(store: TripFlexStore, patch: Partial<UserProfile>): TripFlexStore {
  const next = {
    ...store,
    user: {
      ...store.user,
      ...patch,
      privacy: { ...store.user.privacy, ...(patch.privacy || {}) },
      notifications: { ...store.user.notifications, ...(patch.notifications || {}) },
    },
  };
  saveStore(next);
  return next;
}
