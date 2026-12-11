import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bike,
  Bus,
  Car,
  Check,
  Compass,
  Hotel,
  Layers,
  Plane,
  Plus,
  QrCode,
  Search,
  SkipForward,
  Star,
  Trash2,
} from 'lucide-react';
import { DemoCheckoutModal } from '@/src/components/DemoCheckoutModal';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { getBundleInventory } from '@/src/services/tripflexService';
import type { BundleCategory, BundleServiceItem } from '@/src/types/tripflex';
import { formatINR } from '@/src/utils/formatters';

const CATEGORY_TABS: {
  id: BundleCategory;
  label: string;
  shortLabel: string;
  subtitle: string;
  priorityBadge?: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'bus',
    label: 'Buses',
    shortLabel: 'Buses',
    subtitle: 'Intercity AC sleepers, luxury express coaches, and affordable overnight routes.',
    priorityBadge: 'Ground Transport',
    icon: Bus,
  },
  {
    id: 'cab',
    label: 'Cabs & Taxis',
    shortLabel: 'Cabs',
    subtitle: 'Point-to-point city transfers, station pickups, and outstation group cabs.',
    priorityBadge: 'Ground Transport',
    icon: Car,
  },
  {
    id: 'bike',
    label: 'Bike Rentals',
    shortLabel: 'Bikes',
    subtitle: 'Scooters, coastal cruisers, and trail motorcycles with flexible daily passes.',
    priorityBadge: 'Local Mobility',
    icon: Bike,
  },
  {
    id: 'flight',
    label: 'Flights',
    shortLabel: 'Flights',
    subtitle: 'Optional domestic flights when distance calls for air travel.',
    icon: Plane,
  },
  {
    id: 'stay',
    label: 'Stays',
    shortLabel: 'Stays',
    subtitle: 'Hostels, coastal cottages, and heritage stays billed independently.',
    icon: Hotel,
  },
  {
    id: 'experience',
    label: 'Experiences',
    shortLabel: 'Experiences',
    subtitle: 'Guided riverboats, canyon walks, and coastal water sessions.',
    icon: Compass,
  },
];

type BusSort = 'price-asc' | 'price-desc' | 'dep-asc' | 'dep-desc';
type CabSort = 'price-asc' | 'price-desc' | 'eta-asc';
type GenericSort = 'price-asc' | 'price-desc';

function matchesTimeWindow(depMinutes: number | undefined, windowKey: string): boolean {
  if (windowKey === 'all' || depMinutes === undefined) return true;
  if (windowKey === 'morning') return depMinutes >= 300 && depMinutes < 720;
  if (windowKey === 'afternoon') return depMinutes >= 720 && depMinutes < 1020;
  if (windowKey === 'evening') return depMinutes >= 1020 && depMinutes < 1260;
  if (windowKey === 'night') return depMinutes >= 1260 || depMinutes < 300;
  return true;
}

export function ZeroBundlesPage() {
  const { store, toggleBundleItem, toggleCategorySkip, syncCartToTrip } = useTripFlex();
  const inventory = useMemo(() => getBundleInventory(), []);

  // Ground transportation first: default to Buses
  const [activeCat, setActiveCat] = useState<BundleCategory>('bus');
  const [selectedTripId, setSelectedTripId] = useState<string>(store.trips[0]?.id || '');
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Bus search & filters
  const [busFrom, setBusFrom] = useState('');
  const [busTo, setBusTo] = useState('');
  const [busDate, setBusDate] = useState('2026-12-20');
  const [busPassengers, setBusPassengers] = useState('2');
  const [busAcFilter, setBusAcFilter] = useState<'all' | 'AC' | 'Non-AC'>('all');
  const [busSeatFilter, setBusSeatFilter] = useState<'all' | 'Sleeper' | 'Seater'>('all');
  const [busTimeWindow, setBusTimeWindow] = useState<string>('all');
  const [busSort, setBusSort] = useState<BusSort>('price-asc');
  const [appliedBusQuery, setAppliedBusQuery] = useState({ from: '', to: '' });

  // Cab search & filters
  const [cabPickup, setCabPickup] = useState('');
  const [cabDrop, setCabDrop] = useState('');
  const [cabDate, setCabDate] = useState('2026-12-20');
  const [cabTime, setCabTime] = useState('09:30');
  const [cabPassengers, setCabPassengers] = useState('4');
  const [cabClass, setCabClass] = useState<'all' | 'Hatchback' | 'Sedan' | 'SUV' | 'Premium'>('all');
  const [cabSort, setCabSort] = useState<CabSort>('price-asc');
  const [appliedCabQuery, setAppliedCabQuery] = useState({ pickup: '', drop: '' });

  // Bike search & filters
  const [bikeLocation, setBikeLocation] = useState('');
  const [bikeStartDate, setBikeStartDate] = useState('2026-12-21');
  const [bikeEndDate, setBikeEndDate] = useState('2026-12-23');
  const [bikeCategory, setBikeCategory] = useState<'all' | 'Scooter' | 'Commuter' | 'Cruiser' | 'Adventure'>('all');
  const [bikeHelmetOnly, setBikeHelmetOnly] = useState(false);
  const [bikeSort, setBikeSort] = useState<GenericSort>('price-asc');
  const [appliedBikeLocation, setAppliedBikeLocation] = useState('');

  // Flights / Stays / Experiences filter & sort
  const [genericQuery, setGenericQuery] = useState('');
  const [genericSort, setGenericSort] = useState<GenericSort>('price-asc');

  const visibleItems = useMemo(() => {
    const base = inventory.filter((item) => item.category === activeCat);

    if (activeCat === 'bus') {
      const fromQ = appliedBusQuery.from.trim().toLowerCase();
      const toQ = appliedBusQuery.to.trim().toLowerCase();
      const filtered = base.filter((item) => {
        const fromMatch =
          !fromQ ||
          (item.originCity || '').toLowerCase().includes(fromQ) ||
          item.routeOrLocation.toLowerCase().includes(fromQ);
        const toMatch =
          !toQ ||
          (item.destinationCity || '').toLowerCase().includes(toQ) ||
          item.routeOrLocation.toLowerCase().includes(toQ);
        const acMatch = busAcFilter === 'all' || item.acType === busAcFilter;
        const seatMatch = busSeatFilter === 'all' || item.seatType === busSeatFilter;
        const timeMatch = matchesTimeWindow(item.departureMinutes, busTimeWindow);
        return fromMatch && toMatch && acMatch && seatMatch && timeMatch;
      });
      return [...filtered].sort((a, b) => {
        if (busSort === 'price-asc') return a.price - b.price;
        if (busSort === 'price-desc') return b.price - a.price;
        if (busSort === 'dep-asc') return (a.departureMinutes ?? 0) - (b.departureMinutes ?? 0);
        return (b.departureMinutes ?? 0) - (a.departureMinutes ?? 0);
      });
    }

    if (activeCat === 'cab') {
      const pQ = appliedCabQuery.pickup.trim().toLowerCase();
      const dQ = appliedCabQuery.drop.trim().toLowerCase();
      const minCap = Number(cabPassengers) || 1;
      const filtered = base.filter((item) => {
        const pMatch =
          !pQ ||
          (item.originCity || '').toLowerCase().includes(pQ) ||
          item.routeOrLocation.toLowerCase().includes(pQ);
        const dMatch =
          !dQ ||
          (item.destinationCity || '').toLowerCase().includes(dQ) ||
          item.routeOrLocation.toLowerCase().includes(dQ);
        const classMatch = cabClass === 'all' || item.vehicleClass === cabClass;
        const capMatch = (item.capacity ?? 4) >= minCap;
        return pMatch && dMatch && classMatch && capMatch;
      });
      return [...filtered].sort((a, b) => {
        if (cabSort === 'price-asc') return a.price - b.price;
        if (cabSort === 'price-desc') return b.price - a.price;
        return (a.etaMinutes ?? 99) - (b.etaMinutes ?? 99);
      });
    }

    if (activeCat === 'bike') {
      const locQ = appliedBikeLocation.trim().toLowerCase();
      const filtered = base.filter((item) => {
        const locMatch =
          !locQ ||
          (item.originCity || '').toLowerCase().includes(locQ) ||
          item.routeOrLocation.toLowerCase().includes(locQ);
        const catMatch = bikeCategory === 'all' || item.bikeCategory === bikeCategory;
        const helmetMatch = !bikeHelmetOnly || Boolean(item.helmetIncluded);
        return locMatch && catMatch && helmetMatch;
      });
      return [...filtered].sort((a, b) =>
        bikeSort === 'price-asc' ? a.price - b.price : b.price - a.price
      );
    }

    const q = genericQuery.trim().toLowerCase();
    const filtered = base.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.routeOrLocation.toLowerCase().includes(q) ||
        (item.destinationSlug || '').toLowerCase().includes(q)
    );
    return [...filtered].sort((a, b) =>
      genericSort === 'price-asc' ? a.price - b.price : b.price - a.price
    );
  }, [
    inventory,
    activeCat,
    appliedBusQuery,
    busAcFilter,
    busSeatFilter,
    busTimeWindow,
    busSort,
    appliedCabQuery,
    cabClass,
    cabPassengers,
    cabSort,
    appliedBikeLocation,
    bikeCategory,
    bikeHelmetOnly,
    bikeSort,
    genericQuery,
    genericSort,
  ]);

  const isCategorySkipped = store.skippedCategories.includes(activeCat);
  const cartTotal = store.bundleCart.reduce((sum, item) => sum + item.price, 0);
  const activeCategoryMeta = CATEGORY_TABS.find((c) => c.id === activeCat)!;

  const renderItemMetaLine = (item: BundleServiceItem) => {
    if (item.category === 'bus') {
      return (
        <div className="space-y-1">
          <div className="text-xs text-[#202824]/80 font-medium tabular-nums">
            {item.departureTime} – {item.arrivalTime} ({item.durationLabel}) · {item.acType} {item.seatType} ·{' '}
            <span className="text-[#287A5A] font-semibold">{item.seatsAvailable} seats left</span>
          </div>
          <div className="text-[11px] text-[#202824]/65">
            Boarding: {item.boardingPoint} · Dropping: {item.droppingPoint}
          </div>
        </div>
      );
    }
    if (item.category === 'cab') {
      return (
        <div className="text-xs text-[#202824]/75 tabular-nums">
          ETA {item.etaMinutes} mins · {item.distanceKm} km ({item.durationLabel}) · Up to {item.capacity} passengers
        </div>
      );
    }
    if (item.category === 'bike') {
      return (
        <div className="text-xs text-[#202824]/75">
          {item.bikeCategory} · {item.helmetIncluded ? 'Helmets included' : 'Helmet optional'} · {item.scheduleOrMeta}
        </div>
      );
    }
    return (
      <div className="text-xs text-[#202824]/65 tabular-nums">{item.scheduleOrMeta}</div>
    );
  };

  return (
    <SiteLayout compactHeader compactFooter>
      {/* Header Banner */}
      <section className="bg-[#E7EEE7]/60 border-b border-[#173D32]/10 py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
              <Layers className="w-4 h-4" />
              <span>Zero Bundles · Ground Transport First (Sample / Demo Data)</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#173D32]">
              Pick your buses, cabs, bikes, or stays independently.
            </h1>
            <p className="text-sm sm:text-base text-[#202824]/80">
              Built for affordable, flexible travel—compare intercity buses, local cabs, and bike rentals first, or add optional flights, stays, and experiences with transparent demo pricing.
            </p>
          </div>
          <div className="bg-white/90 border border-[#173D32]/15 rounded-xl px-4 py-3 text-xs text-[#173D32] max-w-xs">
            <span className="font-bold text-[#E06D53]">SAMPLE / DEMO DATA:</span> All operators, schedules, and fares shown are simulated academic demonstration inventory.
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: 6 PRIORITY TABS, DEDICATED SEARCH/FILTERS & RESULTS */}
          <div className="lg:col-span-8 space-y-6">
            {/* Priority Category Tabs: Buses, Cabs, Bikes prominently first */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {CATEGORY_TABS.map((cat, idx) => {
                const Icon = cat.icon;
                const countInCart = store.bundleCart.filter((i) => i.category === cat.id).length;
                const skipped = store.skippedCategories.includes(cat.id);
                const isActive = activeCat === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#173D32] border-[#173D32] text-[#F8F7F2]'
                        : idx < 3
                          ? 'bg-white border-[#287A5A]/30 text-[#173D32] hover:bg-[#E7EEE7]/55'
                          : 'bg-white border-[#173D32]/12 text-[#173D32] hover:bg-[#E7EEE7]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#E9DDC8]' : 'text-[#287A5A]'}`} />
                      <span
                        className={`text-[10px] font-bold tabular-nums ${
                          isActive ? 'text-[#E9DDC8]' : 'text-[#202824]/60'
                        }`}
                      >
                        {skipped ? 'Skip' : countInCart > 0 ? `${countInCart}` : ''}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold mt-2 truncate">{cat.label}</div>
                  </button>
                );
              })}
            </div>

            {/* Category Header + Explicit Skip Toggle */}
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-serif text-2xl text-[#173D32]">
                    {activeCategoryMeta.label}
                  </h2>
                  {activeCategoryMeta.priorityBadge && (
                    <span className="text-[11px] font-semibold text-[#287A5A]">
                      · {activeCategoryMeta.priorityBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#202824]/70 mt-0.5">
                  {activeCategoryMeta.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleCategorySkip(activeCat)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                  isCategorySkipped
                    ? 'bg-[#E06D53] border-[#E06D53] text-white'
                    : 'bg-[#F8F7F2] border-[#173D32]/20 text-[#173D32] hover:bg-[#E7EEE7]'
                }`}
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>
                  {isCategorySkipped
                    ? `Skipped ${activeCategoryMeta.shortLabel} (Enable)`
                    : `Skip ${activeCategoryMeta.shortLabel}`}
                </span>
              </button>
            </div>

            {/* Category-Specific Search & Filters */}
            {!isCategorySkipped && activeCat === 'bus' && (
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-5 space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAppliedBusQuery({ from: busFrom, to: busTo });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
                >
                  <input
                    type="text"
                    value={busFrom}
                    onChange={(e) => setBusFrom(e.target.value)}
                    placeholder="From city (e.g., Hyderabad)"
                    aria-label="Bus origin city"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs"
                  />
                  <input
                    type="text"
                    value={busTo}
                    onChange={(e) => setBusTo(e.target.value)}
                    placeholder="To city (e.g., Visakhapatnam)"
                    aria-label="Bus destination city"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs"
                  />
                  <input
                    type="date"
                    value={busDate}
                    onChange={(e) => setBusDate(e.target.value)}
                    aria-label="Bus journey date"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs tabular-nums"
                  />
                  <select
                    value={busPassengers}
                    onChange={(e) => setBusPassengers(e.target.value)}
                    aria-label="Bus passengers"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs font-semibold text-[#173D32]"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} Passenger{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search Buses</span>
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#173D32]/10 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={busAcFilter}
                      onChange={(e) => setBusAcFilter(e.target.value as 'all' | 'AC' | 'Non-AC')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                    >
                      <option value="all">AC & Non-AC</option>
                      <option value="AC">AC Only</option>
                      <option value="Non-AC">Non-AC Only</option>
                    </select>
                    <select
                      value={busSeatFilter}
                      onChange={(e) => setBusSeatFilter(e.target.value as 'all' | 'Sleeper' | 'Seater')}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                    >
                      <option value="all">Sleeper & Seater</option>
                      <option value="Sleeper">Sleeper</option>
                      <option value="Seater">Seater</option>
                    </select>
                    <select
                      value={busTimeWindow}
                      onChange={(e) => setBusTimeWindow(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                    >
                      <option value="all">Any Departure Time</option>
                      <option value="morning">Morning (05:00 – 12:00)</option>
                      <option value="afternoon">Afternoon (12:00 – 17:00)</option>
                      <option value="evening">Evening (17:00 – 21:00)</option>
                      <option value="night">Night (21:00 – 05:00)</option>
                    </select>
                    {(appliedBusQuery.from || appliedBusQuery.to) && (
                      <button
                        type="button"
                        onClick={() => {
                          setBusFrom('');
                          setBusTo('');
                          setAppliedBusQuery({ from: '', to: '' });
                        }}
                        className="text-[#E06D53] font-semibold underline cursor-pointer"
                      >
                        Reset route
                      </button>
                    )}
                  </div>

                  <select
                    value={busSort}
                    onChange={(e) => setBusSort(e.target.value as BusSort)}
                    aria-label="Sort buses"
                    className="px-3 py-1.5 rounded-lg bg-[#E7EEE7] border border-[#173D32]/15 font-semibold text-[#173D32]"
                  >
                    <option value="price-asc">Sort: Lowest Price</option>
                    <option value="price-desc">Sort: Highest Price</option>
                    <option value="dep-asc">Sort: Earliest Departure</option>
                    <option value="dep-desc">Sort: Latest Departure</option>
                  </select>
                </div>
              </div>
            )}

            {!isCategorySkipped && activeCat === 'cab' && (
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-5 space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAppliedCabQuery({ pickup: cabPickup, drop: cabDrop });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5"
                >
                  <input
                    type="text"
                    value={cabPickup}
                    onChange={(e) => setCabPickup(e.target.value)}
                    placeholder="Pickup (e.g., Visakhapatnam)"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs"
                  />
                  <input
                    type="text"
                    value={cabDrop}
                    onChange={(e) => setCabDrop(e.target.value)}
                    placeholder="Drop (e.g., Araku)"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs"
                  />
                  <input
                    type="date"
                    value={cabDate}
                    onChange={(e) => setCabDate(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs tabular-nums"
                  />
                  <input
                    type="time"
                    value={cabTime}
                    onChange={(e) => setCabTime(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs tabular-nums"
                  />
                  <select
                    value={cabPassengers}
                    onChange={(e) => setCabPassengers(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs font-semibold text-[#173D32]"
                  >
                    <option value="1">1+ Guests</option>
                    <option value="4">Up to 4+ Guests</option>
                    <option value="6">6 Guests (SUV)</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search Cabs</span>
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#173D32]/10 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    {(['all', 'Hatchback', 'Sedan', 'SUV', 'Premium'] as const).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setCabClass(cls)}
                        className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                          cabClass === cls
                            ? 'bg-[#173D32] text-white'
                            : 'bg-[#F8F7F2] text-[#173D32] border border-[#173D32]/12'
                        }`}
                      >
                        {cls === 'all' ? 'All Vehicles' : cls}
                      </button>
                    ))}
                  </div>
                  <select
                    value={cabSort}
                    onChange={(e) => setCabSort(e.target.value as CabSort)}
                    className="px-3 py-1.5 rounded-lg bg-[#E7EEE7] border border-[#173D32]/15 font-semibold text-[#173D32]"
                  >
                    <option value="price-asc">Sort: Lowest Fare</option>
                    <option value="price-desc">Sort: Highest Fare</option>
                    <option value="eta-asc">Sort: Earliest Arrival (ETA)</option>
                  </select>
                </div>
              </div>
            )}

            {!isCategorySkipped && activeCat === 'bike' && (
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-5 space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAppliedBikeLocation(bikeLocation);
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    value={bikeLocation}
                    onChange={(e) => setBikeLocation(e.target.value)}
                    placeholder="Pickup hub (Goa, Vizag, Manali, Gandikota)"
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs"
                  />
                  <input
                    type="date"
                    value={bikeStartDate}
                    onChange={(e) => setBikeStartDate(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs tabular-nums"
                  />
                  <input
                    type="date"
                    value={bikeEndDate}
                    onChange={(e) => setBikeEndDate(e.target.value)}
                    className="px-3 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs tabular-nums"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search Bikes</span>
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#173D32]/10 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={bikeCategory}
                      onChange={(e) =>
                        setBikeCategory(
                          e.target.value as 'all' | 'Scooter' | 'Commuter' | 'Cruiser' | 'Adventure'
                        )
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                    >
                      <option value="all">All Bike Types</option>
                      <option value="Scooter">Scooter</option>
                      <option value="Commuter">Commuter</option>
                      <option value="Cruiser">Cruiser</option>
                      <option value="Adventure">Adventure</option>
                    </select>
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bikeHelmetOnly}
                        onChange={(e) => setBikeHelmetOnly(e.target.checked)}
                      />
                      <span>Helmet Included Only</span>
                    </label>
                  </div>
                  <select
                    value={bikeSort}
                    onChange={(e) => setBikeSort(e.target.value as GenericSort)}
                    className="px-3 py-1.5 rounded-lg bg-[#E7EEE7] border border-[#173D32]/15 font-semibold text-[#173D32]"
                  >
                    <option value="price-asc">Sort: Lowest Price</option>
                    <option value="price-desc">Sort: Highest Price</option>
                  </select>
                </div>
              </div>
            )}

            {!isCategorySkipped && (activeCat === 'flight' || activeCat === 'stay' || activeCat === 'experience') && (
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#202824]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={genericQuery}
                    onChange={(e) => setGenericQuery(e.target.value)}
                    placeholder={`Filter ${activeCategoryMeta.label.toLowerCase()} by city or name...`}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15"
                  />
                </div>
                <select
                  value={genericSort}
                  onChange={(e) => setGenericSort(e.target.value as GenericSort)}
                  className="px-3 py-2 rounded-lg bg-[#E7EEE7] border border-[#173D32]/15 font-semibold text-[#173D32]"
                >
                  <option value="price-asc">Sort: Lowest Price</option>
                  <option value="price-desc">Sort: Highest Price</option>
                </select>
              </div>
            )}

            {/* Service Cards */}
            {isCategorySkipped ? (
              <div className="bg-[#E9DDC8]/35 rounded-2xl border border-[#173D32]/12 p-10 text-center space-y-3">
                <h3 className="font-serif text-2xl text-[#173D32]">
                  {activeCategoryMeta.label} skipped for this trip
                </h3>
                <p className="text-sm text-[#202824]/75 max-w-md mx-auto">
                  You won’t be charged or bundled for {activeCategoryMeta.label.toLowerCase()}. Re-enable anytime if your plan changes.
                </p>
                <button
                  type="button"
                  onClick={() => toggleCategorySkip(activeCat)}
                  className="px-4 py-2 rounded-lg bg-[#173D32] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
                >
                  Browse {activeCategoryMeta.label} Again
                </button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-8 text-center space-y-3 text-sm text-[#202824]/70">
                <p>No sample {activeCategoryMeta.label.toLowerCase()} matched your search criteria.</p>
                <button
                  type="button"
                  onClick={() => {
                    setBusFrom('');
                    setBusTo('');
                    setAppliedBusQuery({ from: '', to: '' });
                    setBusAcFilter('all');
                    setBusSeatFilter('all');
                    setBusTimeWindow('all');
                    setCabPickup('');
                    setCabDrop('');
                    setAppliedCabQuery({ pickup: '', drop: '' });
                    setCabClass('all');
                    setCabPassengers('1');
                    setBikeLocation('');
                    setAppliedBikeLocation('');
                    setBikeCategory('all');
                    setBikeHelmetOnly(false);
                    setGenericQuery('');
                  }}
                  className="px-4 py-2 rounded-lg bg-[#173D32] text-white text-xs font-semibold cursor-pointer"
                >
                  Show All Sample {activeCategoryMeta.label}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleItems.map((item) => {
                  const selectedCount = store.bundleCart.filter((c) => c.id === item.id).length;
                  const isSelected = selectedCount > 0;
                  return (
                    <article
                      key={item.id}
                      className={`bg-white rounded-2xl border p-5 transition-colors flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 ${
                        isSelected ? 'border-[#287A5A] bg-[#E7EEE7]/25' : 'border-[#173D32]/12'
                      }`}
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        {item.image && (
                          <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-[#173D32]/10">
                            <DestinationVisual
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full"
                            />
                          </div>
                        )}
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#287A5A] font-semibold">
                            <span>{item.subType}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#202824]/65 font-medium">{item.provider}</span>
                            {item.rating && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-0.5 text-[#173D32] tabular-nums">
                                  <Star className="w-3 h-3 fill-[#E06D53] text-[#E06D53]" />
                                  {item.rating}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-[#173D32]">{item.title}</h3>
                          <p className="text-xs text-[#202824]/80 font-medium">
                            {item.routeOrLocation}
                          </p>
                          {renderItemMetaLine(item)}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#173D32]/8">
                        <div className="text-right">
                          <div className="text-lg font-bold text-[#173D32] tabular-nums">
                            {formatINR(item.price)}
                          </div>
                          <div className="text-[10px] text-[#202824]/55">Demo estimate</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleBundleItem(item)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#287A5A] text-white hover:bg-[#173D32]'
                                : 'bg-[#E06D53] text-white hover:bg-[#d15e45]'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Selected{selectedCount > 1 ? ` (${selectedCount})` : ''}</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Select</span>
                              </>
                            )}
                          </button>
                          {isSelected && (
                            <button
                              type="button"
                              onClick={() => toggleBundleItem(item, true)}
                              title="Add another passenger/unit"
                              className="p-2 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: FLEXIBLE SELECTION CART & DEMO QR CHECKOUT */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#173D32]/15 p-6 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#173D32]/10 pb-4">
              <div>
                <h2 className="font-serif text-2xl text-[#173D32]">Your Flexible Selection</h2>
                <p className="text-xs text-[#202824]/65">
                  Sample Demo Estimator · Zero Forced Bundles
                </p>
              </div>
              <span className="text-xs font-bold text-[#287A5A] tabular-nums">
                {store.bundleCart.length} items
              </span>
            </div>

            {/* 6-Category Status Summary */}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              {CATEGORY_TABS.map((cat) => {
                const count = store.bundleCart.filter((c) => c.category === cat.id).length;
                const skipped = store.skippedCategories.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.id)}
                    className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                      skipped
                        ? 'bg-[#E9DDC8]/40 border-[#173D32]/10 text-[#202824]/65'
                        : count > 0
                          ? 'bg-[#E7EEE7] border-[#287A5A]/30 text-[#173D32]'
                          : 'bg-[#F8F7F2] border-[#173D32]/10 text-[#202824]/60'
                    }`}
                  >
                    <div className="font-semibold truncate">{cat.shortLabel}</div>
                    <div className="mt-0.5 tabular-nums text-[10px]">
                      {skipped ? 'Skipped' : count > 0 ? `${count} picked` : 'Optional'}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Itemized List */}
            {store.bundleCart.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F8F7F2] text-center text-xs text-[#202824]/70">
                Select any bus, cab, bike, flight, stay, or experience on the left to build your flexible plan.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {store.bundleCart.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="p-3 rounded-xl bg-[#F8F7F2] border border-[#173D32]/10 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold uppercase text-[#287A5A]">
                        {item.category} · {item.subType}
                      </div>
                      <div className="text-xs font-bold text-[#173D32] truncate">{item.title}</div>
                      <div className="text-xs font-semibold text-[#202824]/85 mt-0.5 tabular-nums">
                        {formatINR(item.price)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBundleItem(item)}
                      aria-label={`Remove ${item.title}`}
                      className="p-1 text-[#202824]/50 hover:text-[#E06D53] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Total */}
            <div className="pt-4 border-t border-[#173D32]/12 flex items-center justify-between">
              <span className="text-sm font-semibold text-[#202824]/80">Estimated Demo Total</span>
              <span className="text-2xl font-bold text-[#173D32] tabular-nums">
                {formatINR(cartTotal)}
              </span>
            </div>

            {/* Primary Checkout & Trip Sync Actions */}
            <div className="pt-3 border-t border-[#173D32]/10 space-y-3">
              <button
                type="button"
                disabled={store.bundleCart.length === 0}
                onClick={() => setCheckoutOpen(true)}
                className="w-full py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] disabled:opacity-45 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Proceed to Demo QR / Payment</span>
              </button>

              <div className="space-y-2 pt-2 border-t border-[#173D32]/10">
                <label
                  htmlFor="attach-trip-select"
                  className="block text-xs font-semibold text-[#173D32]"
                >
                  Or sync directly to a Trip ledger
                </label>
                <select
                  id="attach-trip-select"
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs font-semibold text-[#173D32]"
                >
                  {store.trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.destinationName})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={store.bundleCart.length === 0 || !selectedTripId}
                  onClick={() => syncCartToTrip(selectedTripId)}
                  className="w-full py-2.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Add Selections to Trip</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {selectedTripId && (
                <Link
                  to={`/trips/${selectedTripId}`}
                  className="block text-center text-xs font-semibold text-[#287A5A] hover:text-[#173D32]"
                >
                  View selected trip ledger →
                </Link>
              )}
            </div>
          </aside>
        </div>
      </div>

      <DemoCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        defaultTripId={selectedTripId}
        defaultTravelDate={
          activeCat === 'cab' ? cabDate : activeCat === 'bike' ? bikeStartDate : busDate
        }
        defaultRentalEndDate={activeCat === 'bike' ? bikeEndDate : undefined}
        defaultPickupTime={cabTime}
        defaultPassengers={
          activeCat === 'cab' ? Number(cabPassengers) || 1 : Number(busPassengers) || 1
        }
      />
    </SiteLayout>
  );
}
