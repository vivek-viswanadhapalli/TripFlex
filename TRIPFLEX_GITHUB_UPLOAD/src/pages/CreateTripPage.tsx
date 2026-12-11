import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';

export function CreateTripPage() {
  const { store, createNewTrip } = useTripFlex();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedSlug = searchParams.get('dest') || 'goa';
  const matchedDest =
    store.destinations.find((d) => d.slug === preselectedSlug) || store.destinations[0];

  const [name, setName] = useState(
    searchParams.get('dest') ? `${matchedDest.name} Getaway` : ''
  );
  const [destinationSlug, setDestinationSlug] = useState(matchedDest.slug);
  const [startDate, setStartDate] = useState('2027-02-12');
  const [endDate, setEndDate] = useState('2027-02-15');
  const [budget, setBudget] = useState(String(matchedDest.budgetMin || 15000));
  const [travelerCount, setTravelerCount] = useState('4');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const selectedDestination =
    store.destinations.find((d) => d.slug === destinationSlug) || store.destinations[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError('Please enter a trip name (at least 3 characters).');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    const created = createNewTrip({
      name,
      destinationSlug: selectedDestination.slug,
      destinationName: `${selectedDestination.name}, ${selectedDestination.state}`,
      startDate,
      endDate,
      budget: Math.max(1000, Number(budget) || 12000),
      travelerCount: Math.max(1, Number(travelerCount) || 1),
      description:
        description.trim() ||
        `Flexible group trip to ${selectedDestination.name} planned on TripFlex.`,
      coverImage: selectedDestination.image,
    });
    navigate(`/trips/${created.id}`);
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <Link
          to="/trips"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#287A5A]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Trips</span>
        </Link>

        <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-1.5">
              Plan a Trip
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#173D32]">
              Create a new journey
            </h1>
            <p className="text-sm text-[#202824]/70 mt-1">
              Set the dates, destination, and estimated budget. You’ll get a shareable demo invite code and day-wise planner immediately.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="trip-name" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                Trip Name
              </label>
              <input
                id="trip-name"
                type="text"
                placeholder="e.g., Gokarna Coastal Trail with Hostel Crew"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError('');
                }}
                required
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
              />
            </div>

            <div>
              <label htmlFor="trip-dest" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                Destination
              </label>
              <select
                id="trip-dest"
                value={destinationSlug}
                onChange={(e) => setDestinationSlug(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
              >
                {store.destinations.map((dest) => (
                  <option key={dest.slug} value={dest.slug}>
                    {dest.name}, {dest.state} ({dest.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-start" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Start Date
                </label>
                <input
                  id="trip-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm tabular-nums focus:outline-none focus:border-[#287A5A]"
                />
              </div>
              <div>
                <label htmlFor="trip-end" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  End Date
                </label>
                <input
                  id="trip-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm tabular-nums focus:outline-none focus:border-[#287A5A]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trip-budget" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Estimated Group Budget (INR ₹)
                </label>
                <input
                  id="trip-budget"
                  type="number"
                  min={1000}
                  step={500}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm tabular-nums focus:outline-none focus:border-[#287A5A]"
                />
              </div>
              <div>
                <label htmlFor="trip-travelers" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                  Number of Travellers
                </label>
                <input
                  id="trip-travelers"
                  type="number"
                  min={1}
                  max={25}
                  value={travelerCount}
                  onChange={(e) => setTravelerCount(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm tabular-nums focus:outline-none focus:border-[#287A5A]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="trip-desc" className="block text-xs font-semibold text-[#173D32] mb-1.5">
                Description & Goals
              </label>
              <textarea
                id="trip-desc"
                rows={3}
                placeholder="Notes on vibe, stay preference, or places you don't want to miss..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm focus:outline-none focus:border-[#287A5A]"
              />
            </div>

            {error && <p className="text-xs font-semibold text-[#E06D53]">{error}</p>}

            <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
              <Link
                to="/trips"
                className="px-4 py-2.5 rounded-lg border border-[#173D32]/15 text-sm font-semibold text-[#202824]/75 hover:bg-[#E7EEE7]"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Create Trip Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </SiteLayout>
  );
}
