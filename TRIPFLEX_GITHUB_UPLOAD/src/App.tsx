import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { TripFlexProvider } from '@/src/context/TripFlexContext';
import { AboutPage } from '@/src/pages/AboutPage';
import { LoginPage, SignupPage } from '@/src/pages/AuthPages';
import { CommunityPage } from '@/src/pages/CommunityPage';
import { CommunityRoomPage } from '@/src/pages/CommunityRoomPage';
import { DestinationDetailsPage } from '@/src/pages/DestinationDetailsPage';
import { ExplorePage } from '@/src/pages/ExplorePage';
import { LandingPage } from '@/src/pages/LandingPage';
import { ProfilePage } from '@/src/pages/ProfilePage';
import { TimeCapsulePage } from '@/src/pages/TimeCapsulePage';
import { CreateTripPage } from '@/src/pages/CreateTripPage';
import { TripDetailsPage } from '@/src/pages/TripDetailsPage';
import { TripSnapGalleryPage } from '@/src/pages/TripSnapGalleryPage';
import { TripSnapPage } from '@/src/pages/TripSnapPage';
import { TripsPage } from '@/src/pages/TripsPage';
import { ZeroBundlesPage } from '@/src/pages/ZeroBundlesPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <TripFlexProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/destinations/:slug" element={<DestinationDetailsPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/trips/join" element={<TripsPage defaultOpenJoin />} />
          <Route path="/trips/new" element={<CreateTripPage />} />
          <Route path="/trips/:id" element={<TripDetailsPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/community/:tripId" element={<CommunityRoomPage />} />
          <Route path="/zero-bundles" element={<ZeroBundlesPage />} />
          <Route path="/trip-snap" element={<TripSnapPage />} />
          <Route path="/trip-snap/:tripId" element={<TripSnapGalleryPage />} />
          <Route path="/time-capsule" element={<TimeCapsulePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TripFlexProvider>
  );
}
