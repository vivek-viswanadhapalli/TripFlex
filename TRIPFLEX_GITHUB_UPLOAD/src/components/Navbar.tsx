import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, Camera, Hourglass, User, LogIn } from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import { useTripFlex } from '@/src/context/TripFlexContext';

interface NavbarProps {
  showAnnouncement?: boolean;
  compact?: boolean;
}

export function Navbar({ showAnnouncement = false, compact = false }: NavbarProps) {
  const { store } = useTripFlex();
  const location = useLocation();
  const [memoriesOpen, setMemoriesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isMemoriesActive =
    location.pathname.startsWith('/trip-snap') || location.pathname.startsWith('/time-capsule');

  useEffect(() => {
    setMemoriesOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMemoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-nav relative py-2 text-[15px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
      isActive
        ? 'font-bold text-[#F8F7F2]'
        : 'font-semibold text-[#F8F7F2]/80 hover:text-[#F8F7F2]'
    }`;

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-[#173D32]/95 backdrop-blur-md border-b border-white/10">
        <div
          className={`max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-8 ${
            compact ? 'h-[72px] py-2' : 'h-20 sm:h-[84px] py-2.5'
          }`}
        >
          {/* Zone 1: Brand Logo */}
          <Link
            to="/"
            aria-label="TripFlex Home"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#E06D53] rounded-md py-1"
          >
            <span className="hidden sm:inline-flex items-center">
              <BrandLogo
                variant="horizontal-white"
                className={compact ? 'h-7 sm:h-8 w-auto' : 'h-8 sm:h-9 w-auto'}
              />
            </span>
            <span className="inline-flex sm:hidden items-center">
              <BrandLogo variant="lettermark-white" className="h-8 w-auto" />
            </span>
          </Link>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-8 xl:gap-9"
          >
            <NavLink to="/explore" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Explore</span>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#E06D53] rounded-full" />
                  )}
                </>
              )}
            </NavLink>

            <NavLink to="/trips" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>My Trips</span>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#E06D53] rounded-full" />
                  )}
                </>
              )}
            </NavLink>

            <NavLink to="/community" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Community</span>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#E06D53] rounded-full" />
                  )}
                </>
              )}
            </NavLink>

            <NavLink to="/zero-bundles" className={navLinkClass}>
              {({ isActive }) => (
                <>
                  <span>Zero Bundles</span>
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#E06D53] rounded-full" />
                  )}
                </>
              )}
            </NavLink>

            {/* Memories Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMemoriesOpen((v) => !v)}
                aria-expanded={memoriesOpen}
                className={`font-nav relative py-2 inline-flex items-center gap-1.5 text-[15px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isMemoriesActive
                    ? 'font-bold text-[#F8F7F2]'
                    : 'font-semibold text-[#F8F7F2]/80 hover:text-[#F8F7F2]'
                }`}
              >
                <span>Memories</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-150 ${
                    memoriesOpen ? 'rotate-180' : ''
                  }`}
                />
                {isMemoriesActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] bg-[#E06D53] rounded-full" />
                )}
              </button>

              {memoriesOpen && (
                <div className="absolute left-0 mt-3 w-64 rounded-xl bg-[#F8F7F2] text-[#202824] shadow-xl border border-[#173D32]/12 py-2 z-50">
                  <Link
                    to="/trip-snap"
                    className="flex items-start gap-3 px-4 py-3 hover:bg-[#E7EEE7]/70 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-[#287A5A] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#173D32]">TripSnap</div>
                      <div className="text-xs text-[#202824]/70">
                        Private day-wise trip photo albums
                      </div>
                    </div>
                  </Link>
                  <div className="mx-4 my-1 h-px bg-[#173D32]/10" />
                  <Link
                    to="/time-capsule"
                    className="flex items-start gap-3 px-4 py-3 hover:bg-[#E7EEE7]/70 transition-colors"
                  >
                    <Hourglass className="w-4 h-4 text-[#E06D53] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#173D32]">Time Capsule</div>
                      <div className="text-xs text-[#202824]/70">
                        Seal letters & photos for future dates
                      </div>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Primary CTA & Profile Avatar */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/trips/new"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#F8F7F2] bg-[#E06D53] hover:bg-[#d15e45] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              Plan a Trip
            </Link>

            {store.user.isAuthenticated ? (
              <Link
                to="/profile"
                aria-label={`Profile — ${store.user.name}`}
                title={`${store.user.name} — Profile`}
                className="inline-flex items-center gap-2 rounded-lg p-1 pr-2.5 bg-white/10 hover:bg-white/15 text-[#F8F7F2] transition-colors shrink-0"
              >
                <span className="w-8 h-8 rounded-md bg-[#287A5A] text-[#F8F7F2] text-xs font-bold inline-flex items-center justify-center">
                  {store.user.avatarInitials}
                </span>
                <span className="hidden xl:inline text-xs font-medium max-w-[100px] truncate">
                  {store.user.name.split(' ')[0]}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F8F7F2] whitespace-nowrap shrink-0 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#F8F7F2] hover:bg-white/10 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#173D32] border-t border-white/10 px-4 pb-5 pt-3 space-y-1">
            <Link
              to="/explore"
              className="flex items-center h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              Explore
            </Link>
            <Link
              to="/trips"
              className="flex items-center h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              My Trips
            </Link>
            <Link
              to="/community"
              className="flex items-center h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              Community
            </Link>
            <Link
              to="/zero-bundles"
              className="flex items-center h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              Zero Bundles
            </Link>
            <div className="pt-2 pb-1 px-3 text-xs font-semibold text-[#E7EEE7]/60">Memories</div>
            <Link
              to="/trip-snap"
              className="flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              <Camera className="w-4 h-4 text-[#E7EEE7]" />
              <span>TripSnap</span>
            </Link>
            <Link
              to="/time-capsule"
              className="flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              <Hourglass className="w-4 h-4 text-[#E06D53]" />
              <span>Time Capsule</span>
            </Link>
            <Link
              to={store.user.isAuthenticated ? '/profile' : '/login'}
              className="flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm font-medium text-[#F8F7F2] hover:bg-white/10"
            >
              <User className="w-4 h-4 text-[#E7EEE7]" />
              <span>{store.user.isAuthenticated ? 'Profile & Settings' : 'Sign In'}</span>
            </Link>
            <div className="pt-2">
              <Link
                to="/trips/new"
                className="flex items-center justify-center h-11 px-4 rounded-lg bg-[#E06D53] text-[#F8F7F2] text-sm font-semibold"
              >
                Plan a Trip
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Narrow Announcement Strip (Landing Page Only) */}
      {showAnnouncement && (
        <div className="bg-[#E9DDC8] border-b border-[#173D32]/10 text-[#173D32]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-center gap-3 text-xs sm:text-[13px] font-medium">
            <span className="truncate">
              Your next adventure starts here — Discover travel differently.
            </span>
            <Link
              to="/zero-bundles"
              className="underline underline-offset-4 font-semibold text-[#173D32] hover:text-[#287A5A] whitespace-nowrap shrink-0"
            >
              Try Zero Bundles
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
