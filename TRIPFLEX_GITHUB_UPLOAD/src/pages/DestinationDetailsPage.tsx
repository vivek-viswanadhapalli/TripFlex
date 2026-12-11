import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Compass,
  Hotel,
  MapPin,
  Plus,
  Star,
  Wallet,
} from 'lucide-react';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { formatINR } from '@/src/utils/formatters';

export function DestinationDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { store, toggleSaveDestination } = useTripFlex();

  const destination = store.destinations.find((d) => d.slug === slug);

  if (!destination) {
    return (
      <SiteLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-[#173D32]">Destination not found</h1>
          <p className="text-sm text-[#202824]/75">
            We couldn’t find that destination in the TripFlex directory.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#287A5A]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
          <button
            type="button"
            onClick={() => toggleSaveDestination(destination.slug)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              destination.saved
                ? 'bg-[#E06D53]/12 border-[#E06D53]/35 text-[#E06D53]'
                : 'bg-white border-[#173D32]/15 text-[#173D32] hover:bg-[#E7EEE7]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${destination.saved ? 'fill-current' : ''}`} />
            <span>{destination.saved ? 'Saved Place' : 'Save Destination'}</span>
          </button>
        </div>

        {/* Hero Photograph & Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#173D32]/12 min-h-[300px] sm:min-h-[420px]">
            <DestinationVisual
              src={destination.image}
              alt={`${destination.name}, ${destination.state}`}
              className="w-full h-full"
            />
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#287A5A] uppercase tracking-wider">
                {destination.district ? `${destination.district} · ` : ''}{destination.state} · {destination.category}
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#173D32]">
                {destination.name}
              </h1>
              <p className="text-sm sm:text-base text-[#202824]/80 leading-relaxed">
                {destination.overview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#173D32]/10">
                <div className="p-3 rounded-xl bg-[#F8F7F2]">
                  <div className="flex items-center gap-1.5 text-xs text-[#202824]/60">
                    <Calendar className="w-3.5 h-3.5 text-[#287A5A]" />
                    <span>Best Season</span>
                  </div>
                  <div className="text-sm font-semibold text-[#173D32] mt-1">
                    {destination.bestTime}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F8F7F2]">
                  <div className="flex items-center gap-1.5 text-xs text-[#202824]/60">
                    <Wallet className="w-3.5 h-3.5 text-[#287A5A]" />
                    <span>Approx. Budget</span>
                  </div>
                  <div className="text-sm font-semibold text-[#173D32] mt-1 tabular-nums">
                    {destination.budgetEstimate}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => navigate(`/trips/new?dest=${destination.slug}`)}
                className="w-full py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add to My Trips</span>
              </button>
              <Link
                to="/zero-bundles"
                className="w-full py-2.5 rounded-lg border border-[#173D32]/20 bg-[#F8F7F2] hover:bg-[#E7EEE7] text-[#173D32] text-xs font-semibold inline-flex items-center justify-center transition-colors"
              >
                Check Flexible Stays & Transport in Zero Bundles
              </Link>
            </div>
          </div>
        </div>

        {/* Experiences & Popular Attractions */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-7 bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#173D32]">
              <Compass className="w-5 h-5 text-[#287A5A]" />
              <h2 className="font-serif text-2xl">Best Experiences</h2>
            </div>
            <ul className="divide-y divide-[#173D32]/10">
              {destination.bestExperiences.map((exp, idx) => (
                <li key={exp} className="py-3.5 flex items-start gap-3 text-sm text-[#202824]/85">
                  <span className="text-xs font-bold text-[#287A5A] tabular-nums mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{exp}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-5 bg-[#E7EEE7]/55 rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-[#173D32]">
              <MapPin className="w-5 h-5 text-[#287A5A]" />
              <h2 className="font-serif text-2xl">Popular Attractions</h2>
            </div>
            <ul className="space-y-3">
              {destination.popularAttractions.map((spot) => (
                <li
                  key={spot}
                  className="bg-[#F8F7F2] px-4 py-3 rounded-xl border border-[#173D32]/10 text-sm font-medium text-[#173D32]"
                >
                  {spot}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Nearby Accommodation Examples */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32]">
                Nearby Accommodation Examples
              </h2>
              <p className="text-xs text-[#202824]/70 mt-1">
                Sample stays across hostels, resorts, and homestays (demo estimates per night).
              </p>
            </div>
            <Link
              to="/zero-bundles"
              className="text-xs font-semibold text-[#287A5A] hover:text-[#173D32]"
            >
              Select independently in Zero Bundles →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {destination.nearbyStays.map((stay) => (
              <div
                key={stay.name}
                className="bg-white rounded-2xl border border-[#173D32]/12 p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#202824]/65">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#287A5A]">
                    <Hotel className="w-3.5 h-3.5" />
                    <span>
                      {stay.type} · {stay.area}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#173D32] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#E06D53] text-[#E06D53]" />
                    {stay.rating}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#173D32]">{stay.name}</h3>
                <div className="pt-2 border-t border-[#173D32]/8 flex items-center justify-between text-sm">
                  <span className="text-xs text-[#202824]/65">Demo rate / night</span>
                  <span className="font-bold text-[#173D32] tabular-nums">
                    {formatINR(stay.pricePerNight)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
