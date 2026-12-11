import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Camera,
  Hourglass,
  LogOut,
  MapPin,
  MessageSquare,
  Plus,
  RotateCcw,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SiteLayout } from '@/src/layouts/SiteLayout';

type ProfileTab = 'activity' | 'settings';

export function ProfilePage() {
  const { store, editProfile, logoutUser, resetDemoData } = useTripFlex();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('activity');
  const [name, setName] = useState(store.user.name);
  const [email, setEmail] = useState(store.user.email);
  const [location, setLocation] = useState(store.user.location);
  const [bio, setBio] = useState(store.user.bio);
  const [newInterest, setNewInterest] = useState('');

  const savedDestinations = store.destinations.filter((d) => d.saved);
  const mySnapsCount = store.tripSnaps.filter(
    (s) => s.uploader === store.user.name
  ).length;
  const communityPostsCount = Object.values(store.communityRooms).reduce(
    (sum, room) =>
      sum +
      room.discussions.filter((d) => d.author === store.user.name).length +
      room.suggestions.filter((s) => s.author === store.user.name).length,
    0
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || 'Traveler';
    const initials = trimmedName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    editProfile({
      name: trimmedName,
      email: email.trim(),
      location: location.trim(),
      bio: bio.trim(),
      avatarInitials: initials || 'TF',
    });
  };

  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInterest.trim()) return;
    if (store.user.interests.includes(newInterest.trim())) return;
    editProfile({
      interests: [...store.user.interests, newInterest.trim()],
    });
    setNewInterest('');
  };

  const handleRemoveInterest = (interest: string) => {
    editProfile({
      interests: store.user.interests.filter((i) => i !== interest),
    });
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  return (
    <SiteLayout compactHeader compactFooter>
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* My Profile Header Card */}
        <section className="bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#173D32] text-[#E9DDC8] font-serif text-2xl sm:text-3xl flex items-center justify-center shrink-0">
              {store.user.avatarInitials}
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#287A5A] font-semibold">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {store.user.location}
                </span>
                <span aria-hidden="true">·</span>
                <span>{store.user.email}</span>
              </div>
              <h1 className="font-serif text-3xl text-[#173D32]">{store.user.name}</h1>
              <p className="text-sm text-[#202824]/75 max-w-xl">{store.user.bio}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab('activity')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'activity'
                  ? 'bg-[#173D32] text-[#F8F7F2]'
                  : 'bg-[#F8F7F2] text-[#173D32] border border-[#173D32]/15'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>My Activity</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'settings'
                  ? 'bg-[#173D32] text-[#F8F7F2]'
                  : 'bg-[#F8F7F2] text-[#173D32] border border-[#173D32]/15'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </button>
          </div>
        </section>

        {/* Travel Interests Bar */}
        <section className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-[#173D32]">Travel Interests</h2>
              <p className="text-xs text-[#202824]/65">
                Used to personalize destination highlights and group trip suggestions.
              </p>
            </div>
            <form onSubmit={handleAddInterest} className="flex gap-2">
              <input
                type="text"
                placeholder="Add interest (e.g., Cafes)"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-xs focus:outline-none focus:border-[#287A5A]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#287A5A] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          <div className="flex flex-wrap gap-2">
            {store.user.interests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E7EEE7] text-xs font-semibold text-[#173D32]"
              >
                <span>{interest}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(interest)}
                  aria-label={`Remove ${interest}`}
                  className="text-[#173D32]/60 hover:text-[#E06D53] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </section>

        {/* TAB 1: MY ACTIVITY */}
        {tab === 'activity' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Created Trips */}
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#173D32]">
                  Trips ({store.trips.length})
                </h2>
                <Link to="/trips" className="text-xs font-semibold text-[#287A5A]">
                  Manage All →
                </Link>
              </div>
              <div className="space-y-2.5">
                {store.trips.map((t) => (
                  <Link
                    key={t.id}
                    to={`/trips/${t.id}`}
                    className="block p-3.5 rounded-xl bg-[#F8F7F2] hover:bg-[#E7EEE7]/60 border border-[#173D32]/10 transition-colors"
                  >
                    <div className="text-sm font-bold text-[#173D32]">{t.name}</div>
                    <div className="text-xs text-[#202824]/65">
                      {t.destinationName} · {t.status}
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Saved Destinations */}
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#173D32]">
                  Saved Places ({savedDestinations.length})
                </h2>
                <Link to="/explore" className="text-xs font-semibold text-[#287A5A]">
                  Explore More →
                </Link>
              </div>
              {savedDestinations.length === 0 ? (
                <p className="text-xs text-[#202824]/65">
                  No saved destinations yet. Bookmark places in Explore.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {savedDestinations.map((d) => (
                    <Link
                      key={d.slug}
                      to={`/destinations/${d.slug}`}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8F7F2] hover:bg-[#E7EEE7]/60 border border-[#173D32]/10 transition-colors"
                    >
                      <div>
                        <div className="text-sm font-bold text-[#173D32]">{d.name}</div>
                        <div className="text-xs text-[#202824]/65">
                          {d.state} · {d.category}
                        </div>
                      </div>
                      <Bookmark className="w-4 h-4 text-[#E06D53] fill-current" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Travel Content & Community */}
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                to="/trip-snap"
                className="bg-white rounded-2xl border border-[#173D32]/12 p-5 hover:border-[#287A5A] transition-colors space-y-1.5"
              >
                <Camera className="w-5 h-5 text-[#287A5A]" />
                <div className="text-2xl font-bold text-[#173D32] tabular-nums">
                  {mySnapsCount}
                </div>
                <div className="text-xs font-medium text-[#202824]/70">
                  TripSnap Photos Shared
                </div>
              </Link>
              <Link
                to="/community"
                className="bg-white rounded-2xl border border-[#173D32]/12 p-5 hover:border-[#287A5A] transition-colors space-y-1.5"
              >
                <MessageSquare className="w-5 h-5 text-[#287A5A]" />
                <div className="text-2xl font-bold text-[#173D32] tabular-nums">
                  {communityPostsCount}
                </div>
                <div className="text-xs font-medium text-[#202824]/70">
                  Community Contributions
                </div>
              </Link>
              <Link
                to="/time-capsule"
                className="bg-white rounded-2xl border border-[#173D32]/12 p-5 hover:border-[#287A5A] transition-colors space-y-1.5"
              >
                <Hourglass className="w-5 h-5 text-[#E06D53]" />
                <div className="text-2xl font-bold text-[#173D32] tabular-nums">
                  {store.capsules.length}
                </div>
                <div className="text-xs font-medium text-[#202824]/70">
                  Sealed & Unlocked Capsules
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* TAB 2: SETTINGS */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveProfile}
              className="lg:col-span-7 bg-white rounded-2xl border border-[#173D32]/12 p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#173D32]">Edit Profile</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#173D32] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#173D32] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Home City
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-xs font-semibold cursor-pointer"
              >
                Save Profile Changes
              </button>
            </form>

            <div className="lg:col-span-5 space-y-6">
              {/* Privacy & Notification Preferences */}
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-4">
                <h2 className="font-serif text-xl text-[#173D32]">Privacy & Notifications</h2>
                <div className="space-y-3 text-xs">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="font-medium text-[#173D32]">
                      Show profile inside group rooms
                    </span>
                    <input
                      type="checkbox"
                      checked={store.user.privacy.profileVisibleToGroups}
                      onChange={(e) =>
                        editProfile({
                          privacy: {
                            ...store.user.privacy,
                            profileVisibleToGroups: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#287A5A]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="font-medium text-[#173D32]">
                      Keep TripSnap albums private to members
                    </span>
                    <input
                      type="checkbox"
                      checked={store.user.privacy.tripSnapPrivateOnly}
                      onChange={(e) =>
                        editProfile({
                          privacy: {
                            ...store.user.privacy,
                            tripSnapPrivateOnly: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#287A5A]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="font-medium text-[#173D32]">
                      Itinerary activity reminders
                    </span>
                    <input
                      type="checkbox"
                      checked={store.user.notifications.itineraryReminders}
                      onChange={(e) =>
                        editProfile({
                          notifications: {
                            ...store.user.notifications,
                            itineraryReminders: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#287A5A]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <span className="font-medium text-[#173D32]">
                      Time Capsule unlock notifications
                    </span>
                    <input
                      type="checkbox"
                      checked={store.user.notifications.capsuleUnlockAlert}
                      onChange={(e) =>
                        editProfile({
                          notifications: {
                            ...store.user.notifications,
                            capsuleUnlockAlert: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#287A5A]"
                    />
                  </label>
                </div>
              </div>

              {/* Account Actions */}
              <div className="bg-white rounded-2xl border border-[#173D32]/12 p-6 space-y-3">
                <h2 className="font-serif text-xl text-[#173D32]">Account & Demo Controls</h2>
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="w-full py-2.5 px-4 rounded-lg border border-[#173D32]/20 bg-[#F8F7F2] hover:bg-[#E7EEE7] text-[#173D32] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset LocalStorage Demo Data</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out of Demo Session</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
