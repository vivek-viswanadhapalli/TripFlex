import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Globe, Youtube, Facebook, Mail, MapPin, X } from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';

// Configurable social links (Instagram & Website keep existing routes; YouTube & Facebook use configurable placeholders)
const FOOTER_SOCIAL_LINKS = {
  instagram: '/explore',
  website: '/community',
  youtube: 'https://www.youtube.com',
  facebook: 'https://www.facebook.com',
};

interface FooterProps {
  compact?: boolean;
}

export function Footer({ compact = false }: FooterProps) {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  if (compact) {
    return (
      <footer className="border-t border-[#173D32]/10 bg-[#F8F7F2] text-[#202824]/70">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <BrandLogo variant="horizontal-dark" className="h-5 w-auto opacity-90" />
            <span aria-hidden="true">·</span>
            <span>Every Journey, Connected.</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-[#173D32]">
              About
            </Link>
            <Link to="/explore" className="hover:text-[#173D32]">
              Explore
            </Link>
            <Link to="/zero-bundles" className="hover:text-[#173D32]">
              Zero Bundles
            </Link>
            <span>© {new Date().getFullYear()} TripFlex Demo</span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <>
      <footer className="bg-[#173D32] text-[#F8F7F2]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="inline-block">
                <BrandLogo variant="horizontal-white" className="h-9 w-auto" />
              </Link>
              <p className="text-sm font-semibold text-[#E9DDC8] tracking-wide">
                Every Journey, Connected.
              </p>
              <p className="text-sm text-[#F8F7F2]/75 leading-relaxed max-w-sm">
                An integrated travel platform connecting destination discovery, flexible transportation, trip planning, group coordination and travel memories.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={FOOTER_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#F8F7F2]/80 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href={FOOTER_SOCIAL_LINKS.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Website"
                  className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#F8F7F2]/80 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
                >
                  <Globe className="w-4 h-4" />
                </a>
                <a
                  href={FOOTER_SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#F8F7F2]/80 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
                <a
                  href={FOOTER_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-[#F8F7F2]/80 hover:text-[#F8F7F2] hover:bg-white/10 transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Explore Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#E9DDC8]/90 uppercase">
                Explore
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F8F7F2]/80">
                <li>
                  <Link to="/about" className="hover:text-[#F8F7F2] transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="hover:text-[#F8F7F2] transition-colors">
                    Travel Reels
                  </Link>
                </li>
                <li>
                  <Link to="/destinations/varkala" className="hover:text-[#F8F7F2] transition-colors">
                    Varkala Cliffs
                  </Link>
                </li>
                <li>
                  <Link to="/destinations/manali" className="hover:text-[#F8F7F2] transition-colors">
                    Manali Valleys
                  </Link>
                </li>
                <li>
                  <Link to="/destinations/goa" className="hover:text-[#F8F7F2] transition-colors">
                    South Goa
                  </Link>
                </li>
                <li>
                  <Link to="/destinations/jaipur" className="hover:text-[#F8F7F2] transition-colors">
                    Jaipur Heritage
                  </Link>
                </li>
              </ul>
            </div>

            {/* Trip & Memory Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#E9DDC8]/90 uppercase">
                Plan & Remember
              </h3>
              <ul className="space-y-2.5 text-sm text-[#F8F7F2]/80">
                <li>
                  <Link to="/trips" className="hover:text-[#F8F7F2] transition-colors">
                    My Trips Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/trips/new" className="hover:text-[#F8F7F2] transition-colors">
                    Create New Trip
                  </Link>
                </li>
                <li>
                  <Link to="/community" className="hover:text-[#F8F7F2] transition-colors">
                    Group Trip Rooms
                  </Link>
                </li>
                <li>
                  <Link to="/zero-bundles" className="hover:text-[#F8F7F2] transition-colors">
                    Zero Bundles Builder
                  </Link>
                </li>
                <li>
                  <Link to="/trip-snap" className="hover:text-[#F8F7F2] transition-colors">
                    TripSnap Albums
                  </Link>
                </li>
                <li>
                  <Link to="/time-capsule" className="hover:text-[#F8F7F2] transition-colors">
                    Time Capsule Vault
                  </Link>
                </li>
              </ul>
            </div>

            {/* Demo Contact Info */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#E9DDC8]/90 uppercase">
                Contact (Demo)
              </h3>
              <div className="space-y-2.5 text-sm text-[#F8F7F2]/80">
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#E9DDC8] shrink-0" />
                  <span>hello.demo@tripflex.in</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#E9DDC8] shrink-0" />
                  <span>Hyderabad, India (Demo Studio)</span>
                </p>
                <p className="text-xs text-[#F8F7F2]/60 leading-relaxed pt-1">
                  Placeholder contact info for undergraduate CSE project demonstration. No real bookings or transactions are processed.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F8F7F2]/65">
            <p>© {new Date().getFullYear()} TripFlex. Built for flexible collaborative travel.</p>
            <div className="flex items-center gap-6">
              <Link to="/about" className="hover:text-[#F8F7F2] transition-colors">
                About
              </Link>
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="hover:text-[#F8F7F2] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('terms')}
                className="hover:text-[#F8F7F2] transition-colors cursor-pointer"
              >
                Terms & Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-[#202824]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="bg-[#F8F7F2] text-[#202824] max-w-lg w-full rounded-2xl border border-[#173D32]/15 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#173D32]">
                {legalModal === 'privacy' ? 'Privacy Policy (Demo)' : 'Terms & Conditions (Demo)'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg hover:bg-[#E7EEE7] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[#202824]/80">
              {legalModal === 'privacy'
                ? 'TripFlex currently runs as a frontend demonstration using browser LocalStorage. All trips, uploaded TripSnap images, and Time Capsule letters remain locally in your browser session until a cloud backend is connected.'
                : 'Zero Bundles flight, stay, and transport listings represent sample Indian travel inventory for demonstration only. No real reservations, ticket issuances, or financial transactions occur on this frontend build.'}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 rounded-lg bg-[#173D32] text-[#F8F7F2] text-sm font-semibold hover:bg-[#287A5A] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
