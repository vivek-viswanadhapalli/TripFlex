import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Compass,
  Hourglass,
  Layers,
  MapPin,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { DestinationVisual } from '@/src/components/DestinationVisual';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { HERO_MEDIA } from '@/src/data/seedData';
import { SiteLayout } from '@/src/layouts/SiteLayout';
import { formatINR } from '@/src/utils/formatters';

const FLOATING_CARDS = [
  {
    id: 'goa',
    slug: 'goa',
    label: 'South Goa · Beaches',
    image: HERO_MEDIA.goa,
    pos: 'lg:top-10 lg:left-6 xl:left-12',
    size: 'lg:w-44 lg:h-36 xl:w-52 xl:h-40',
    rotate: '-rotate-3',
    delay: 0.06,
  },
  {
    id: 'varkala',
    slug: 'varkala',
    label: 'Varkala · Coastal Cliffs',
    image: HERO_MEDIA.varkala,
    pos: 'lg:top-52 lg:left-2 xl:left-6',
    size: 'lg:w-48 lg:h-60 xl:w-56 xl:h-68',
    rotate: 'rotate-2',
    delay: 0.14,
  },
  {
    id: 'munnar',
    slug: 'munnar',
    label: 'Munnar · Tea Ridges',
    image: HERO_MEDIA.munnar,
    pos: 'lg:bottom-10 lg:left-48 xl:left-64',
    size: 'lg:w-52 lg:h-32 xl:w-60 xl:h-36',
    rotate: '-rotate-2',
    delay: 0.22,
  },
  {
    id: 'manali',
    slug: 'manali',
    label: 'Manali · Road Trips',
    image: HERO_MEDIA.manali,
    pos: 'lg:top-8 lg:right-8 xl:right-14',
    size: 'lg:w-48 lg:h-36 xl:w-56 xl:h-40',
    rotate: 'rotate-3',
    delay: 0.1,
  },
  {
    id: 'jaipur',
    slug: 'jaipur',
    label: 'Jaipur · Heritage',
    image: HERO_MEDIA.jaipur,
    pos: 'lg:top-52 lg:right-4 xl:right-8',
    size: 'lg:w-44 lg:h-56 xl:w-52 xl:h-64',
    rotate: '-rotate-2',
    delay: 0.18,
  },
  {
    id: 'gokarna',
    slug: 'gokarna',
    label: 'Gokarna · Group Trails',
    image: HERO_MEDIA.gokarna,
    pos: 'lg:bottom-10 lg:right-48 xl:right-64',
    size: 'lg:w-52 lg:h-36 xl:w-56 xl:h-40',
    rotate: 'rotate-1',
    delay: 0.26,
  },
];

const LIFECYCLE_STAGES = [
  {
    num: '01.',
    title: 'Discover',
    desc: 'Browse creator travel reels and curated Indian destinations—from Varkala cliffs to Munnar tea ridges.',
    to: '/explore',
    cta: 'Open Explore',
  },
  {
    num: '02.',
    title: 'Plan Together',
    desc: 'Build day-wise itineraries, invite friends with shareable codes, and vote on activities inside Community rooms.',
    to: '/community',
    cta: 'View Group Rooms',
  },
  {
    num: '03.',
    title: 'Zero Bundles',
    desc: 'Choose buses, cabs, bikes, flights, and stays independently. Skip anything you do not need and watch totals adjust.',
    to: '/zero-bundles',
    cta: 'Build Flexible Trip',
  },
  {
    num: '04.',
    title: 'Remember',
    desc: 'Keep private group albums in TripSnap and seal letters + photos in Time Capsule to open months or years later.',
    to: '/time-capsule',
    cta: 'Visit Time Capsule',
  },
];

export function LandingPage() {
  const { store, toggleSaveDestination } = useTripFlex();
  const [demoFlight, setDemoFlight] = useState(true);
  const [demoStay, setDemoStay] = useState(true);
  const [demoBike, setDemoBike] = useState(true);

  const demoTotal =
    (demoFlight ? 4500 : 0) + (demoStay ? 3000 : 0) + (demoBike ? 800 : 0);

  const featuredDestinations = store.destinations.slice(0, 4);

  return (
    <SiteLayout showAnnouncement>
      {/* SECTION 1: IMMERSIVE MELIUS-INSPIRED HERO */}
      <section className="relative bg-ivory-dots overflow-hidden border-b border-[#173D32]/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative lg:min-h-[650px] xl:min-h-[700px] py-16 sm:py-20 lg:py-0 flex flex-col justify-center">
          {/* Desktop Asymmetrical Floating Media Cards */}
          <div className="hidden lg:block pointer-events-none">
            {FLOATING_CARDS.map((card) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.55,
                  delay: card.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`absolute ${card.pos} pointer-events-auto group`}
              >
                <Link
                  to={`/destinations/${card.slug}`}
                  className={`block ${card.rotate} transition-transform duration-200 group-hover:rotate-0 group-hover:-translate-y-1`}
                >
                  <div className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-[#202824]/75">
                    <MapPin className="w-3 h-3 text-[#287A5A]" />
                    <span>{card.label}</span>
                  </div>
                  <div
                    className={`${card.size} rounded-2xl overflow-hidden shadow-[0_14px_34px_rgba(23,61,50,0.12)] border border-[#173D32]/10 bg-[#E7EEE7]`}
                  >
                    <DestinationVisual
                      src={card.image}
                      alt={card.label}
                      className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Central Editorial Headline & Dual CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 max-w-xl mx-auto text-center px-2"
          >
            <p className="text-xs sm:text-[13px] font-semibold tracking-wider text-[#287A5A] uppercase mb-4">
              Every Journey, Connected.
            </p>
            <h1 className="font-serif text-[2.5rem] sm:text-[3.25rem] xl:text-[3.85rem] leading-[1.08] tracking-tight text-[#173D32]">
              Your journey deserves more than a booking.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#202824]/80 leading-relaxed max-w-lg mx-auto">
              An integrated travel platform connecting destination discovery, flexible transportation, trip planning, group coordination and travel memories.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-[#F8F7F2] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/trips/new"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#F8F7F2] hover:bg-[#E7EEE7] text-[#173D32] border border-[#173D32]/20 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Plan Your Trip</span>
              </Link>
            </div>
          </motion.div>

          {/* Mobile & Tablet Balanced Card Strip (< lg) */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-4 lg:hidden">
            {FLOATING_CARDS.map((card) => (
              <Link
                key={card.id}
                to={`/destinations/${card.slug}`}
                className="group block"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#173D32]/10 shadow-sm bg-[#E7EEE7]">
                  <DestinationVisual
                    src={card.image}
                    alt={card.label}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="mt-1.5 text-xs font-medium text-[#202824]/80 truncate">
                  {card.label}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: FOUR-STAGE TRIPFLEX LIFECYCLE */}
      <section className="py-16 sm:py-20 bg-[#F8F7F2]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#173D32]/12">
            <div className="max-w-xl">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173D32]">
                One calm workspace from first spark to future flashback.
              </h2>
            </div>
            <p className="text-sm sm:text-base text-[#202824]/75 max-w-md">
              Built for student crews, weekend explorers, and solo travelers tired of juggling ten tabs and rigid holiday packages.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-10">
            {LIFECYCLE_STAGES.map((stage) => (
              <div key={stage.num} className="flex flex-col justify-between space-y-5">
                <div className="space-y-2.5">
                  <div className="text-sm font-semibold text-[#287A5A] tabular-nums">
                    {stage.num}
                  </div>
                  <h3 className="text-xl font-bold text-[#173D32]">{stage.title}</h3>
                  <p className="text-sm text-[#202824]/78 leading-relaxed">{stage.desc}</p>
                </div>
                <Link
                  to={stage.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#E06D53] transition-colors w-fit"
                >
                  <span>{stage.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: ZERO BUNDLES INTERACTIVE PREVIEW */}
      <section className="py-16 sm:py-20 bg-[#E7EEE7]/55 border-y border-[#173D32]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#287A5A]">
              <Layers className="w-4 h-4" />
              <span>Zero Bundles Philosophy</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#173D32]">
              Choose what you need. Skip what you don’t.
            </h2>
            <p className="text-base text-[#202824]/80 leading-relaxed max-w-lg">
              Taking an overnight bus, sharing a local cab, or skipping flights? Don’t pay for bundled packages you won’t use. Toggle buses, cabs, bikes, flights, and stays independently.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/zero-bundles"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-sm font-semibold transition-colors"
              >
                <span>Open Zero Bundles Builder</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-xs text-[#202824]/65">
                Demo Indian travel rates · Live cart calculation
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#F8F7F2] rounded-2xl border border-[#173D32]/15 p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#173D32]/10 pb-4">
                <div>
                  <h3 className="text-base font-bold text-[#173D32]">
                    Interactive Goa Weekend Preview
                  </h3>
                  <p className="text-xs text-[#202824]/65">
                    Click any service below to include or skip it
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#287A5A]">Demo Estimator</span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: 'bus',
                    title: 'Morning Star AC Coach · BLR → GOA',
                    meta: 'Overnight departure 21:30 · Bus',
                    price: 1150,
                    active: demoFlight,
                    toggle: () => setDemoFlight((v) => !v),
                  },
                  {
                    id: 'stay',
                    title: 'Palolem Palm Grove Cottages · 2 Nights',
                    meta: 'South Goa · Breakfast included',
                    price: 3000,
                    active: demoStay,
                    toggle: () => setDemoStay((v) => !v),
                  },
                  {
                    id: 'bike',
                    title: '2-Day Scooter Rental',
                    meta: 'Unlimited km · 2 helmets',
                    price: 800,
                    active: demoBike,
                    toggle: () => setDemoBike((v) => !v),
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.toggle}
                    className={`w-full flex items-center justify-between gap-4 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      item.active
                        ? 'bg-white border-[#287A5A]/45'
                        : 'bg-[#F8F7F2] border-[#173D32]/10 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                          item.active
                            ? 'bg-[#287A5A] border-[#287A5A] text-white'
                            : 'border-[#202824]/30 bg-white'
                        }`}
                      >
                        {item.active && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#173D32] truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#202824]/65">{item.meta}</div>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#173D32] tabular-nums shrink-0">
                      {item.active ? formatINR(item.price) : 'Skipped'}
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-4 border-t border-[#173D32]/10 flex items-center justify-between">
                <span className="text-sm font-medium text-[#202824]/75">
                  Estimated Flexible Total
                </span>
                <span className="text-2xl font-bold text-[#173D32] tabular-nums">
                  {formatINR(demoTotal)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: FEATURED INDIAN DESTINATIONS */}
      <section className="py-16 sm:py-20 bg-[#F8F7F2]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-2">
                Curated Destinations
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#173D32]">
                Start where the road feels unhurried.
              </h2>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#173D32] hover:text-[#E06D53] transition-colors shrink-0"
            >
              <span>Browse all 23 destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDestinations.map((dest) => (
              <div
                key={dest.slug}
                className="group bg-white rounded-2xl border border-[#173D32]/10 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
              >
                <div>
                  <Link to={`/destinations/${dest.slug}`} className="block aspect-[4/3] overflow-hidden">
                    <DestinationVisual
                      src={dest.image}
                      alt={`${dest.name}, ${dest.state}`}
                      className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#202824]/65">
                      <span>
                        {dest.state} · {dest.category}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSaveDestination(dest.slug)}
                        aria-label={dest.saved ? `Unsave ${dest.name}` : `Save ${dest.name}`}
                        className={`p-1 rounded-md transition-colors cursor-pointer ${
                          dest.saved
                            ? 'text-[#E06D53]'
                            : 'text-[#202824]/45 hover:text-[#173D32]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${dest.saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <Link to={`/destinations/${dest.slug}`} className="block">
                      <h3 className="text-lg font-bold text-[#173D32] group-hover:text-[#287A5A] transition-colors">
                        {dest.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-[#202824]/75 line-clamp-2 leading-relaxed">
                      {dest.tagline}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-3 border-t border-[#173D32]/8 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#173D32] tabular-nums">
                    {dest.budgetEstimate}
                  </span>
                  <Link
                    to={`/destinations/${dest.slug}`}
                    className="font-semibold text-[#287A5A] hover:text-[#173D32]"
                  >
                    Explore →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: COLLABORATIVE MEMORIES & OFFICIAL BRAND CLOSING */}
      <section className="py-16 sm:py-20 bg-[#E9DDC8]/45 border-t border-[#173D32]/10">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="flex justify-center">
            <BrandLogo variant="full-light" className="h-16 sm:h-20 w-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-2">
            <Link
              to="/community"
              className="bg-[#F8F7F2] p-6 rounded-2xl border border-[#173D32]/12 hover:border-[#287A5A]/45 transition-colors space-y-2.5"
            >
              <Users className="w-5 h-5 text-[#287A5A]" />
              <h3 className="text-base font-bold text-[#173D32]">Group Trip Rooms</h3>
              <p className="text-sm text-[#202824]/75 leading-relaxed">
                Vote on activities, share stay suggestions, and align your crew without endless chat scroll.
              </p>
            </Link>
            <Link
              to="/trip-snap"
              className="bg-[#F8F7F2] p-6 rounded-2xl border border-[#173D32]/12 hover:border-[#287A5A]/45 transition-colors space-y-2.5"
            >
              <Compass className="w-5 h-5 text-[#287A5A]" />
              <h3 className="text-base font-bold text-[#173D32]">Private TripSnap Albums</h3>
              <p className="text-sm text-[#202824]/75 leading-relaxed">
                Keep candid trip photos organized day by day inside private albums just for your group.
              </p>
            </Link>
            <Link
              to="/time-capsule"
              className="bg-[#F8F7F2] p-6 rounded-2xl border border-[#173D32]/12 hover:border-[#287A5A]/45 transition-colors space-y-2.5"
            >
              <Hourglass className="w-5 h-5 text-[#E06D53]" />
              <h3 className="text-base font-bold text-[#173D32]">Future Time Capsules</h3>
              <p className="text-sm text-[#202824]/75 leading-relaxed">
                Seal letters and up to five photographs today and unlock them together on a milestone date.
              </p>
            </Link>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/trips"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-[#F8F7F2] text-sm font-semibold transition-colors"
            >
              <span>Open My Trips</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#173D32]/20 bg-[#F8F7F2] hover:bg-white text-[#173D32] text-sm font-semibold transition-colors"
            >
              <span>Demo Traveler Sign In</span>
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
