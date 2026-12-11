export type DestinationCategory = 'Beach' | 'Mountain' | 'Adventure' | 'Heritage';

export interface NearbyStayPreview {
  name: string;
  type: 'Hotel' | 'Resort' | 'Hostel' | 'Homestay';
  area: string;
  pricePerNight: number;
  rating: number;
}

export interface Destination {
  slug: string;
  name: string;
  state: string;
  district?: string;
  category: DestinationCategory;
  tagline: string;
  overview: string;
  bestTime: string;
  idealDuration: string;
  budgetEstimate: string;
  budgetMin: number;
  budgetMax: number;
  image: string;
  bestExperiences: string[];
  popularAttractions: string[];
  nearbyStays: NearbyStayPreview[];
  saved: boolean;
}

export interface TravelReel {
  id: string;
  destinationSlug: string;
  destinationLabel: string;
  title: string;
  caption: string;
  creatorName: string;
  creatorHandle: string;
  duration: string;
  image: string;
  likes: number;
  liked: boolean;
  saved: boolean;
}

export type TripStatus = 'upcoming' | 'ongoing' | 'completed';

export interface ItineraryItem {
  id: string;
  day: number;
  date: string;
  time: string;
  title: string;
  location: string;
  notes: string;
}

export type BundleCategory = 'bus' | 'cab' | 'bike' | 'flight' | 'stay' | 'experience';

export interface BundleServiceItem {
  id: string;
  category: BundleCategory;
  subType: string;
  title: string;
  provider: string;
  routeOrLocation: string;
  scheduleOrMeta: string;
  price: number;
  rating?: number;
  image?: string;
  destinationSlug?: string;
  // Ground & Flight Search / Sorting Fields (Sample Demo Data)
  originCity?: string;
  destinationCity?: string;
  departureTime?: string;
  arrivalTime?: string;
  departureMinutes?: number;
  durationLabel?: string;
  boardingPoint?: string;
  droppingPoint?: string;
  seatsAvailable?: number;
  acType?: 'AC' | 'Non-AC';
  seatType?: 'Sleeper' | 'Seater';
  vehicleClass?: 'Hatchback' | 'Sedan' | 'SUV' | 'Premium';
  etaMinutes?: number;
  distanceKm?: number;
  capacity?: number;
  bikeCategory?: 'Scooter' | 'Commuter' | 'Cruiser' | 'Adventure';
  helmetIncluded?: boolean;
}

export interface TripMember {
  name: string;
  email: string;
  role: 'host' | 'member';
  ticketRef?: string;
  joinedAt: string;
}

export interface JoinRequest {
  id: string;
  name: string;
  email: string;
  ticketRef: string;
  journeyInfo: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface DemoBookingConfirmation {
  id: string;
  referenceId: string;
  ticketReferences?: string[];
  paymentMethod: 'upi' | 'card' | 'qr';
  travellerName: string;
  travellerEmail: string;
  totalAmount: number;
  services: BundleServiceItem[];
  status: 'confirmed' | 'failed' | 'cancelled';
  createdAt: string;
}

export interface ETicketRecord {
  id: string;
  bookingReference: string;
  checkoutId: string;
  idempotencyKey?: string;
  tripId?: string;
  tripName?: string;
  service: BundleServiceItem;
  travelDate: string;
  rentalEndDate?: string;
  pickupTime?: string;
  travellerName: string;
  travellerEmail: string;
  travellerPhone?: string;
  passengerCount: number;
  fareBase: number;
  demoConvenienceFee: number;
  totalAmount: number;
  paymentMethod: 'upi' | 'card' | 'qr';
  paymentStatus: 'CONFIRMED';
  issuedAt: string;
}

export interface Trip {
  id: string;
  supabaseId?: string;
  name: string;
  destinationSlug: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  budget: number;
  travelerCount: number;
  description: string;
  coverImage: string;
  inviteCode: string;
  hostName: string;
  hostEmail: string;
  members: string[];
  memberDetails: TripMember[];
  joinRequests: JoinRequest[];
  itinerary: ItineraryItem[];
  selectedServices: BundleServiceItem[];
  bookings: DemoBookingConfirmation[];
  tickets?: ETicketRecord[];
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface CommunityPoll {
  id: string;
  question: string;
  options: PollOption[];
  votedOptionId?: string;
}

export interface CommunitySuggestion {
  id: string;
  author: string;
  title: string;
  category: string;
  votes: number;
  voted: boolean;
  createdAt: string;
}

export interface CommunityDiscussion {
  id: string;
  author: string;
  message: string;
  timestamp: string;
}

export interface CommunityRoom {
  tripId: string;
  recentUpdate: string;
  polls: CommunityPoll[];
  suggestions: CommunitySuggestion[];
  discussions: CommunityDiscussion[];
}

export interface SnapComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface TripSnapItem {
  id: string;
  tripId: string;
  dayNumber: number;
  mediaType: 'image' | 'video';
  url: string;
  mediaKey?: string;
  caption: string;
  uploader: string;
  uploadedAt: string;
  likes: number;
  liked: boolean;
  comments: SnapComment[];
}

export interface TimeCapsule {
  id: string;
  title: string;
  tripId: string;
  tripName: string;
  photos: string[];
  letter: string;
  mediaNoteLabel?: string;
  mediaNoteUrl?: string;
  createdAt: string;
  unlockDate: string;
  demoUnlocked: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  interests: string[];
  avatarInitials: string;
  isAuthenticated: boolean;
  privacy: {
    profileVisibleToGroups: boolean;
    tripSnapPrivateOnly: boolean;
    allowInviteLinks: boolean;
  };
  notifications: {
    itineraryReminders: boolean;
    communityPolls: boolean;
    capsuleUnlockAlert: boolean;
  };
}

export interface TripFlexStore {
  user: UserProfile;
  destinations: Destination[];
  reels: TravelReel[];
  trips: Trip[];
  communityRooms: Record<string, CommunityRoom>;
  bundleCart: BundleServiceItem[];
  skippedCategories: BundleCategory[];
  tripSnaps: TripSnapItem[];
  capsules: TimeCapsule[];
  demoBookings: DemoBookingConfirmation[];
  tickets: ETicketRecord[];
  ticketCounter: number;
}
