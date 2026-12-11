import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Heart,
  MapPin,
  Play,
  Plus,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import type { DestinationCategory } from '@/src/types/tripflex';

type ExploreFilter = 'All' | 'Andhra Pradesh' | DestinationCategory | 'Saved';

export function ExplorePage() {
  const {
    store,
    toggleSaveDestination,
    toggleLikeReel,
    toggleSaveReel,
    saveItineraryItem,
    showToast,
  } = useTripFlex();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ExploreFilter>('All');
  const [activeReelId, setActiveReelId] = useState<string | null>(null);
  const [tripPickerDest, setTripPickerDest] = useState<{ slug: string; name: string } | null>(null);

  const savedCount = store.destinations.filter((d) => d.saved).length;
  const apCount = store.destinations.filter((d) => d.state === 'Andhra Pradesh').length;

  const filteredDestinations = useMemo(() => {
    return store.destinations.filter((d) => {
      const matchesFilter =
        filter === 'All'
          ? true
          : filter === 'Saved'
            ? d.saved
            : filter === 'Andhra Pradesh'
              ? d.state === 'Andhra Pradesh'
              : d.category === filter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        (d.district || '').toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [store.destinations, filter, search]);

  const filteredReels = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return store.reels;
    return store.reels.filter(
      (r) =>
        r.destinationLabel.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.creatorName.toLowerCase().includes(q)
    );
  }, [store.reels, search]);

  const activeReel = store.reels.find((r) => r.id === activeReelId) || null;

  const handleShareReel = (title: string, slug: string) => {
    const url = `${window.location.origin}/destinations/${slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showToast(`Copied share link for "${title}"`);
  };

  const handleAddDestinationToTrip = (tripId: string) => {
    if (!tripPickerDest) return;
    const trip = store.trips.find((t) => t.id === tripId);
    if (!trip) return;
    saveItineraryItem(trip.id, {
      day: 1,
      date: trip.startDate,
      time: '14:00',
      title: `Explore ${tripPickerDest.name} highlights`,
      location: tripPickerDest.name,
      notes: 'Added directly from TripFlex Explore.',
    });
    setTripPickerDest(null);
  };

  return (
    <SiteLayout>
      {/* Header & Search */}
      <section className="bg-ivory-dots border-b border-[#173D32]/10 py-10 sm:py-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-2">
                Explore India
              </p>
              <h1 className="font-serif text-3xl sm:text-5xl text-[#173D32]">
                Discover destinations & creator reels
              </h1>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#202824]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Araku, Gandikota, Goa, Manali..."
                aria-label="Search destinations and reels"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
              />
            </div>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              ['All', 'Andhra Pradesh', 'Beach', 'Mountain', 'Adventure', 'Heritage', 'Saved'] as ExploreFilter[]
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab
                    ? 'bg-[#173D32] text-[#F8F7F2]'
                    : tab === 'Andhra Pradesh'
                      ? 'bg-[#E7EEE7] text-[#173D32] border border-[#287A5A]/25 hover:bg-[#dce7dc]'
                      : 'bg-white text-[#202824]/75 border border-[#173D32]/12 hover:bg-[#E7EEE7]'
                }`}
              >
                {tab === 'Saved'
                  ? `Saved Places (${savedCount})`
                  : tab === 'Andhra Pradesh'
                    ? `Andhra Pradesh (${apCount})`
                    : tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
        {/* SUBSECTION 1: TRAVEL REELS */}
        {filter !== 'Saved' && (
          <section className="space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32]">
                  Travel Reels
                </h2>
                <p className="text-sm text-[#202824]/70 mt-1">
                  Short visual dispatches from student and independent travelers across India.
                </p>
              </div>
              <span className="text-xs font-medium text-[#202824]/60 tabular-nums">
                {filteredReels.length} reels
              </span>
            </div>

            {filteredReels.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#173D32]/10 p-8 text-center text-sm text-[#202824]/70">
                No travel reels matched "{search}".
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredReels.map((reel) => (
                  <article
                    key={reel.id}
                    className="bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative aspect-[4/3] group overflow-hidden bg-[#173D32]">
                      <DestinationVisual
                        src={reel.image}
                        alt={reel.title}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <button
                        type="button"
                        onClick={() => setActiveReelId(reel.id)}
                        aria-label={`Preview reel ${reel.title}`}
                        className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[#F8F7F2]/90 hover:bg-[#E06D53] hover:text-white text-[#173D32] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      </button>
                      <div className="absolute bottom-3 left-4 right-4 text-[#F8F7F2]">
                        <div className="flex items-center gap-1.5 text-xs text-[#E9DDC8] font-medium">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{reel.destinationLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{reel.duration}</span>
                        </div>
                        <h3 className="text-base font-bold leading-snug mt-1">
                          {reel.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <p className="text-xs text-[#202824]/75 leading-relaxed">
                        {reel.caption}
                      </p>
                      <div className="text-xs text-[#202824]/60">
                        By <span className="font-semibold text-[#173D32]">{reel.creatorName}</span>{' '}
                        · {reel.creatorHandle}
                      </div>

                      <div className="pt-2 border-t border-[#173D32]/8 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleLikeReel(reel.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              reel.liked
                                ? 'bg-[#E06D53]/12 text-[#E06D53]'
                                : 'hover:bg-[#E7EEE7] text-[#202824]/75'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${reel.liked ? 'fill-current' : ''}`} />
                            <span className="tabular-nums">{reel.likes}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSaveReel(reel.id)}
                            aria-label="Save reel"
                            className={`p-2 rounded-lg transition-colors cursor-pointer ${
                              reel.saved
                                ? 'text-[#287A5A] bg-[#E7EEE7]'
                                : 'text-[#202824]/65 hover:bg-[#E7EEE7]'
                            }`}
                          >
                            <Bookmark className={`w-3.5 h-3.5 ${reel.saved ? 'fill-current' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleShareReel(reel.title, reel.destinationSlug)}
                            aria-label="Share reel"
                            className="p-2 rounded-lg text-[#202824]/65 hover:bg-[#E7EEE7] transition-colors cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setTripPickerDest({
                              slug: reel.destinationSlug,
                              name: reel.destinationLabel,
                            })
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Trip</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SUBSECTION 2: DESTINATIONS DIRECTORY */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32]">
                {filter === 'Saved'
                  ? 'Your Saved Places'
                  : filter === 'Andhra Pradesh'
                    ? 'Andhra Pradesh Collection'
                    : 'Indian Destinations'}
              </h2>
              <p className="text-sm text-[#202824]/70 mt-1">
                {filter === 'Saved'
                  ? 'Destinations bookmarked for upcoming getaways.'
                  : filter === 'Andhra Pradesh'
                    ? '15 coastal, Eastern Ghats, gorge, cave, and heritage destinations across Andhra Pradesh.'
                    : 'Coastal cliffs, Himalayan valleys, Eastern Ghats, and heritage cities.'}
              </p>
            </div>
            <span className="text-xs font-medium text-[#202824]/60 tabular-nums">
              {filteredDestinations.length} places
            </span>
          </div>

          {filteredDestinations.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#173D32]/10 p-10 text-center space-y-3">
              <p className="text-sm text-[#202824]/75">
                {filter === 'Saved'
                  ? 'You have not saved any destinations yet. Tap the bookmark icon on any place to keep it here.'
                  : `No destinations found matching "${search}".`}
              </p>
              {filter === 'Saved' && (
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="px-4 py-2 rounded-lg bg-[#173D32] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
                >
                  Browse All Destinations
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredDestinations.map((dest) => (
                <div
                  key={dest.slug}
                  className="group bg-white rounded-2xl border border-[#173D32]/12 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="block aspect-[4/3] overflow-hidden"
                    >
                      <DestinationVisual
                        src={dest.image}
                        alt={`${dest.name}, ${dest.state}`}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between text-xs text-[#202824]/65">
                        <span className="truncate pr-2">
                          {dest.district ? `${dest.district} · ` : ''}{dest.state} · {dest.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSaveDestination(dest.slug)}
                          aria-label={dest.saved ? `Remove ${dest.name} from saved` : `Save ${dest.name}`}
                          className={`p-1 rounded-md cursor-pointer ${
                            dest.saved ? 'text-[#E06D53]' : 'text-[#202824]/45 hover:text-[#173D32]'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${dest.saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <Link to={`/destinations/${dest.slug}`}>
                        <h3 className="text-lg font-bold text-[#173D32] group-hover:text-[#287A5A] transition-colors">
                          {dest.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-[#202824]/75 line-clamp-2 leading-relaxed">
                        {dest.tagline}
                      </p>
                      <div className="text-xs font-medium text-[#202824]/60 pt-1">
                        {dest.idealDuration} · <span className="tabular-nums">{dest.budgetEstimate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-4 pt-3 border-t border-[#173D32]/8 flex items-center justify-between gap-2">
                    <Link
                      to={`/destinations/${dest.slug}`}
                      className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32]"
                    >
                      View Details
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        setTripPickerDest({ slug: dest.slug, name: dest.name })
                      }
                      className="text-xs font-semibold text-[#173D32] hover:text-[#E06D53] cursor-pointer"
                    >
                      + Add to Trip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SUBSECTION 3: SAVED PLACES QUICK SUMMARY (always visible when browsing All) */}
        {filter === 'All' && savedCount > 0 && (
          <section className="bg-[#E7EEE7]/55 rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl text-[#173D32]">Saved Places</h2>
                <p className="text-xs text-[#202824]/70">
                  Quick access to destinations you bookmarked for later.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFilter('Saved')}
                className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32] cursor-pointer self-start sm:self-auto"
              >
                Manage Saved ({savedCount}) →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {store.destinations
                .filter((d) => d.saved)
                .map((d) => (
                  <div
                    key={d.slug}
                    className="bg-[#F8F7F2] rounded-xl border border-[#173D32]/10 p-4 flex items-center justify-between gap-3"
                  >
                    <Link to={`/destinations/${d.slug}`} className="min-w-0">
                      <div className="text-sm font-bold text-[#173D32] truncate">{d.name}</div>
                      <div className="text-xs text-[#202824]/65 truncate">
                        {d.state} · {d.budgetEstimate}
                      </div>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setTripPickerDest({ slug: d.slug, name: d.name })}
                        className="px-2.5 py-1.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveDestination(d.slug)}
                        aria-label={`Remove ${d.name} from saved`}
                        className="p-1.5 rounded-lg text-[#202824]/55 hover:text-[#E06D53] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>

      {/* Reel Preview Modal */}
      {activeReel && (
        <div
          className="fixed inset-0 z-50 bg-[#202824]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveReelId(null)}
        >
          <div
            className="bg-[#F8F7F2] max-w-lg w-full rounded-2xl overflow-hidden border border-[#173D32]/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] bg-[#173D32]">
              <DestinationVisual
                src={activeReel.image}
                alt={activeReel.title}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setActiveReelId(null)}
                aria-label="Close reel preview"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/55 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="text-xs font-semibold text-[#287A5A]">
                {activeReel.destinationLabel} · {activeReel.creatorHandle}
              </div>
              <h3 className="font-serif text-2xl text-[#173D32]">{activeReel.title}</h3>
              <p className="text-sm text-[#202824]/80 leading-relaxed">{activeReel.caption}</p>
              <div className="pt-3 flex items-center justify-between">
                <Link
                  to={`/destinations/${activeReel.destinationSlug}`}
                  className="text-sm font-semibold text-[#287A5A] hover:text-[#173D32]"
                >
                  View Destination Guide →
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setTripPickerDest({
                      slug: activeReel.destinationSlug,
                      name: activeReel.destinationLabel,
                    });
                    setActiveReelId(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-[#E06D53] text-white text-xs font-semibold cursor-pointer"
                >
                  Add to My Trips
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add to My Trips Modal */}
      {tripPickerDest && (
        <div
          className="fixed inset-0 z-50 bg-[#202824]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTripPickerDest(null)}
        >
          <div
            className="bg-[#F8F7F2] max-w-md w-full rounded-2xl border border-[#173D32]/15 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#173D32]">
                Add {tripPickerDest.name} to a Trip
              </h3>
              <button
                type="button"
                onClick={() => setTripPickerDest(null)}
                className="w-8 h-8 rounded-lg hover:bg-[#E7EEE7] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#202824]/70">
              Append this spot to an existing trip itinerary, or start a brand-new trip.
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {store.trips.map((trip) => (
                <button
                  key={trip.id}
                  type="button"
                  onClick={() => handleAddDestinationToTrip(trip.id)}
                  className="w-full text-left p-3.5 rounded-xl bg-white border border-[#173D32]/12 hover:border-[#287A5A] transition-colors cursor-pointer"
                >
                  <div className="text-sm font-bold text-[#173D32]">{trip.name}</div>
                  <div className="text-xs text-[#202824]/65">
                    {trip.destinationName} · {trip.members.length} travelers
                  </div>
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-[#173D32]/10 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  const slug = tripPickerDest.slug;
                  setTripPickerDest(null);
                  navigate(`/trips/new?dest=${slug}`);
                }}
                className="px-4 py-2 rounded-lg bg-[#E06D53] text-white text-xs font-semibold cursor-pointer"
              >
                + Create New Trip for {tripPickerDest.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}
