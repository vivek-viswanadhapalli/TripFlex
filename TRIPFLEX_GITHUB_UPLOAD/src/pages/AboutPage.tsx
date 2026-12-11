import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bus,
  Camera,
  Compass,
  Hourglass,
  Layers,
  Map,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SiteLayout } from '@/src/layouts/SiteLayout';

const CORE_PILLARS = [
  {
    icon: Compass,
    title: 'Destination Discovery',
    text: 'Browse curated Indian destinations including an expanded 15-place Andhra Pradesh collection with duration guides, attractions, and transparent demo budget ranges.',
    to: '/explore',
    cta: 'Explore Destinations',
  },
  {
    icon: Bus,
    title: 'Zero Bundles & Ground Mobility',
    text: 'Select intercity buses, local cabs, bike rentals, flights, stays, and experiences independently—never forced into rigid travel packages.',
    to: '/zero-bundles',
    cta: 'Open Zero Bundles',
  },
  {
    icon: Users,
    title: 'Host & Member Group Planning',
    text: 'Build day-wise itineraries, manage group codes, verify demo ticket references, and approve join requests so only verified trip members enter private rooms.',
    to: '/trips',
    cta: 'Manage My Trips',
  },
  {
    icon: Camera,
    title: 'Private TripSnap & Time Capsule',
    text: 'Batch upload up to 20 photos at once into private member-only albums, export ZIP archives, and seal future-dated memory capsules with letters and keepsakes.',
    to: '/trip-snap',
    cta: 'Open TripSnap',
  },
];

export function AboutPage() {
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="bg-[#173D32] text-[#F8F7F2] py-14 sm:py-20">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E9DDC8]">
            <Layers className="w-4 h-4 text-[#E06D53]" />
            <span>About TripFlex</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-6xl leading-[1.06] max-w-3xl">
            Every Journey, Connected.
          </h1>
          <p className="text-base sm:text-lg text-[#F8F7F2]/85 max-w-2xl leading-relaxed">
            An integrated travel platform connecting destination discovery, flexible transportation, trip planning, group coordination and travel memories.
          </p>
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        {/* Platform Philosophy */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white rounded-2xl border border-[#173D32]/12 p-7 sm:p-10">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
              Why We Built TripFlex
            </p>
            <h2 className="font-serif text-3xl text-[#173D32]">
              Built for students, friend groups, and independent travellers.
            </h2>
            <p className="text-sm sm:text-base text-[#202824]/80 leading-relaxed">
              Planning a group trip usually means juggling scattered tabs—one site for destinations, another for buses and cabs, group chats for polls, and compressed chat threads for trip photos. TripFlex brings the full travel lifecycle into one cohesive, forest-and-ivory workspace.
            </p>
            <p className="text-sm text-[#202824]/75 leading-relaxed">
              This project is an undergraduate Computer Science & Engineering web application prototype. All fares, transport schedules, ticket verification codes, and QR checkout confirmations operate purely as transparent local demonstration data stored in your browser.
            </p>
          </div>
          <div className="lg:col-span-5 bg-[#E7EEE7]/65 rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#173D32]">
              <ShieldCheck className="w-5 h-5 text-[#287A5A]" />
              <span>Honest Prototype Scope</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#202824]/80 leading-relaxed">
              <li>· Ground-first Zero Bundles inventory (Sample / Demo Data)</li>
              <li>· Simulated QR, UPI Demo, and Masked Card Checkout — zero real payments</li>
              <li>· Host approval & ticket verification controls persisted locally</li>
              <li>· Browser IndexedDB vault supporting 20-photo TripSnap batch uploads & ZIP exports</li>
            </ul>
          </div>
        </section>

        {/* Core Modules */}
        <section className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#287A5A] mb-1">
              Connected Ecosystem
            </p>
            <h2 className="font-serif text-3xl text-[#173D32]">Everything in one place</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <article
                  key={pillar.title}
                  className="bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-7 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#E7EEE7] text-[#173D32] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-2xl text-[#173D32]">{pillar.title}</h3>
                    <p className="text-sm text-[#202824]/75 leading-relaxed">{pillar.text}</p>
                  </div>
                  <Link
                    to={pillar.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E06D53] hover:text-[#173D32]"
                  >
                    <span>{pillar.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="bg-[#E9DDC8]/55 rounded-2xl border border-[#173D32]/12 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#173D32]">
              <Map className="w-4 h-4 text-[#287A5A]" />
              <span>Ready to explore 23 destinations across India?</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#173D32]">
              Start with our expanded Andhra Pradesh & coastal collection.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/explore"
              className="px-5 py-3 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>Explore Destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/time-capsule"
              className="px-5 py-3 rounded-lg bg-white border border-[#173D32]/15 text-[#173D32] text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
            >
              <Hourglass className="w-4 h-4 text-[#287A5A]" />
              <span>Time Capsule</span>
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
