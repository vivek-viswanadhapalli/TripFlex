
import React, { createContext, useCallback, useContext, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import {
  addCommunityDiscussion,
  addCommunitySuggestion,
  addTripSnapComment,
  approveJoinRequest,
  attachBundleCartToTrip,
  createTimeCapsule,
  createTrip,
  type CreateTripInput,
  type DemoCheckoutInput,
  deleteCommunityDiscussion,
  deleteItineraryItem,
  deleteTripSnapItem,
  loadStore,
  recordDemoCheckout,
  regenerateTripInviteCode,
  rejectJoinRequest,
  removeServiceFromTrip,
  removeTripMember,
  resetDemoStore,
  saveStore,
  submitJoinTripRequest,
  toggleBundleCartItem,
  toggleCapsuleDemoUnlock,
  toggleDestinationSave,
  toggleReelLike,
  toggleReelSave,
  toggleSkipCategory,
  toggleSuggestionVote,
  toggleTripSnapLike,
  updateUserProfile,
  upsertItineraryItem,
  voteInCommunityPoll,
} from '@/src/services/tripflexService';
import type {
  BundleCategory,
  BundleServiceItem,
  DemoBookingConfirmation,
  ETicketRecord,
  ItineraryItem,
  TimeCapsule,
  Trip,
  TripFlexStore,
  TripSnapItem,
  UserProfile,
} from '@/src/types/tripflex';

interface ToastState {
  id: number;
  message: string;
}

export interface TripSnapUploadInput {
  tripId: string;
  dayNumber: number;
  mediaType: 'image';
  file: File;
  caption: string;
  uploader: string;
}

interface TripFlexContextValue {
  store: TripFlexStore;
  toast: ToastState | null;
  showToast: (message: string) => void;
  toggleSaveDestination: (slug: string) => void;
  toggleLikeReel: (reelId: string) => void;
  toggleSaveReel: (reelId: string) => void;
  createNewTrip: (input: CreateTripInput) => Trip;
  regenerateInvite: (tripId: string) => string;
  requestJoinTrip: (input: {
    groupCode: string;
    name: string;
    email: string;
    ticketRef: string;
    journeyInfo: string;
  }) => { ok: boolean; error?: string; tripName?: string };
  approveMemberRequest: (tripId: string, requestId: string) => void;
  rejectMemberRequest: (tripId: string, requestId: string) => void;
  removeMember: (tripId: string, memberName: string) => void;
  saveItineraryItem: (tripId: string, item: Omit<ItineraryItem, 'id'> & { id?: string }) => void;
  removeItineraryItem: (tripId: string, itemId: string) => void;
  toggleBundleItem: (item: BundleServiceItem, allowDuplicate?: boolean) => void;
  toggleCategorySkip: (category: BundleCategory) => void;
  syncCartToTrip: (tripId: string, allowDuplicates?: boolean) => { added: number; skippedDuplicates: number };
  completeDemoCheckout: (
    input: DemoCheckoutInput
  ) => { booking: DemoBookingConfirmation; tickets: ETicketRecord[] };
  removeTripService: (tripId: string, serviceId: string) => void;
  votePoll: (tripId: string, pollId: string, optionId: string) => void;
  postSuggestion: (tripId: string, title: string, category: string) => void;
  voteSuggestion: (tripId: string, suggestionId: string) => void;
  postDiscussion: (tripId: string, message: string) => void;
  deleteDiscussionPost: (tripId: string, postId: string) => void;
  uploadSnapMedia: (input: TripSnapUploadInput) => Promise<void>;
  uploadSnapBatch: (items: TripSnapUploadInput[]) => Promise<void>;
  refreshTripSnaps: () => Promise<void>;
  removeSnapMedia: (snapId: string) => void;
  likeSnapMedia: (snapId: string) => void;
  commentSnapMedia: (snapId: string, text: string) => void;
  sealTimeCapsule: (input: Omit<TimeCapsule, 'id' | 'createdAt' | 'demoUnlocked'>) => void;
  toggleDemoUnlockCapsule: (capsuleId: string) => void;
  editProfile: (patch: Partial<UserProfile>) => void;
  switchDemoPersona: (persona: 'host' | 'member' | 'guest') => void;
  loginDemoUser: (name?: string, email?: string) => void;
  logoutUser: () => void;
  resetDemoData: () => void;
}

const TripFlexContext = createContext<TripFlexContextValue | null>(null);

const isValidUuid = (value?: string | null): value is string =>
  !!value &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );

export function TripFlexProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<TripFlexStore>(() => loadStore());
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const toggleSaveDestination = useCallback(
    (slug: string) => {
      setStore((prev) => {
        const next = toggleDestinationSave(prev, slug);
        const dest = next.destinations.find((d) => d.slug === slug);
        if (dest) {
          showToast(dest.saved ? `${dest.name} saved to your places` : `Removed ${dest.name} from saved`);
        }
        return next;
      });
    },
    [showToast]
  );

  const toggleLikeReel = useCallback((reelId: string) => {
    setStore((prev) => toggleReelLike(prev, reelId));
  }, []);

  const toggleSaveReel = useCallback(
    (reelId: string) => {
      setStore((prev) => {
        const next = toggleReelSave(prev, reelId);
        const reel = next.reels.find((r) => r.id === reelId);
        if (reel) {
          showToast(reel.saved ? 'Saved travel reel' : 'Removed reel from saved');
        }
        return next;
      });
    },
    [showToast]
  );

  const createNewTrip = useCallback(
    (input: CreateTripInput): Trip => {
      let createdTrip!: Trip;
      setStore((prev) => {
        const res = createTrip(prev, input);
        createdTrip = res.trip;
        return res.store;
      });
      showToast(`Created trip "${input.name}" as Host`);
      return createdTrip;
    },
    [showToast]
  );

  const regenerateInvite = useCallback(
    (tripId: string): string => {
      let newCode = '';
      setStore((prev) => {
        const next = regenerateTripInviteCode(prev, tripId);
        newCode = next.trips.find((t) => t.id === tripId)?.inviteCode || '';
        return next;
      });
      showToast('Generated new Trip Group Code');
      return newCode;
    },
    [showToast]
  );

  const requestJoinTrip = useCallback(
    (input: {
      groupCode: string;
      name: string;
      email: string;
      ticketRef: string;
      journeyInfo: string;
    }) => {
      let result: { ok: boolean; error?: string; tripName?: string } = { ok: false };
      setStore((prev) => {
        const res = submitJoinTripRequest(prev, input);
        if (res.error) {
          result = { ok: false, error: res.error };
          return prev;
        }
        result = { ok: true, tripName: res.tripName };
        return res.store;
      });
      if (result.ok) {
        showToast(`Join request sent to ${result.tripName} host for approval`);
      }
      return result;
    },
    [showToast]
  );

  const approveMemberRequest = useCallback(
    (tripId: string, requestId: string) => {
      setStore((prev) => approveJoinRequest(prev, tripId, requestId));
      showToast('Participant approved and granted trip room access');
    },
    [showToast]
  );

  const rejectMemberRequest = useCallback(
    (tripId: string, requestId: string) => {
      setStore((prev) => rejectJoinRequest(prev, tripId, requestId));
      showToast('Join request declined');
    },
    [showToast]
  );

  const removeMember = useCallback(
    (tripId: string, memberName: string) => {
      setStore((prev) => removeTripMember(prev, tripId, memberName));
      showToast(`Removed ${memberName} from trip`);
    },
    [showToast]
  );

  const saveItineraryItem = useCallback(
    (tripId: string, item: Omit<ItineraryItem, 'id'> & { id?: string }) => {
      setStore((prev) => upsertItineraryItem(prev, tripId, item));
      showToast(item.id ? 'Itinerary activity updated' : 'Added activity to itinerary');
    },
    [showToast]
  );

  const removeItineraryItem = useCallback(
    (tripId: string, itemId: string) => {
      setStore((prev) => deleteItineraryItem(prev, tripId, itemId));
      showToast('Activity removed from itinerary');
    },
    [showToast]
  );

  const toggleBundleItem = useCallback(
    (item: BundleServiceItem, allowDuplicate = false) => {
      setStore((prev) => {
        const existed = prev.bundleCart.some((c) => c.id === item.id);
        const next = toggleBundleCartItem(prev, item, allowDuplicate);
        if (allowDuplicate) {
          showToast(`Added another "${item.title}" to flexible selection`);
        } else {
          showToast(existed ? `Removed ${item.title}` : `Selected ${item.title}`);
        }
        return next;
      });
    },
    [showToast]
  );

  const toggleCategorySkip = useCallback(
    (category: BundleCategory) => {
      setStore((prev) => {
        const wasSkipped = prev.skippedCategories.includes(category);
        const next = toggleSkipCategory(prev, category);
        const labels: Record<BundleCategory, string> = {
          bus: 'Buses',
          cab: 'Cabs & Taxis',
          bike: 'Bike Rentals',
          flight: 'Flights',
          stay: 'Stays',
          experience: 'Experiences',
        };
        showToast(
          wasSkipped
            ? `${labels[category]} enabled`
            : `Skipped ${labels[category]} — pay only for what you choose`
        );
        return next;
      });
    },
    [showToast]
  );

  const syncCartToTrip = useCallback(
    (tripId: string, allowDuplicates = false) => {
      let summary = { added: 0, skippedDuplicates: 0 };
      setStore((prev) => {
        const res = attachBundleCartToTrip(prev, tripId, allowDuplicates);
        summary = { added: res.addedCount, skippedDuplicates: res.skippedDuplicates };
        const trip = res.store.trips.find((t) => t.id === tripId);
        if (res.addedCount > 0) {
          showToast(`Added ${res.addedCount} service(s) to ${trip?.name || 'trip'}`);
        } else if (res.skippedDuplicates > 0) {
          showToast(`Selected services are already in ${trip?.name || 'trip'}`);
        }
        return res.store;
      });
      return summary;
    },
    [showToast]
  );

  const completeDemoCheckout = useCallback(
    (input: DemoCheckoutInput) => {
      let result!: { booking: DemoBookingConfirmation; tickets: ETicketRecord[] };
      setStore((prev) => {
        const res = recordDemoCheckout(prev, input);
        result = { booking: res.booking, tickets: res.tickets };
        return res.store;
      });
      if (input.status === 'confirmed') {
        const count = result.tickets.length;
        showToast(
          count > 1
            ? `Payment confirmed — generated ${count} TripFlex demo e-tickets`
            : `Payment confirmed — e-ticket ${result.booking.referenceId} generated`
        );
      } else if (input.status === 'cancelled') {
        showToast('Demo payment cancelled — no ticket generated');
      } else {
        showToast('Simulated payment failed — no ticket generated');
      }
      return result;
    },
    [showToast]
  );

  const removeTripService = useCallback(
    (tripId: string, serviceId: string) => {
      setStore((prev) => removeServiceFromTrip(prev, tripId, serviceId));
      showToast('Removed service from trip');
    },
    [showToast]
  );

  const votePoll = useCallback(
    (tripId: string, pollId: string, optionId: string) => {
      setStore((prev) => voteInCommunityPoll(prev, tripId, pollId, optionId));
      showToast('Vote recorded');
    },
    [showToast]
  );

  const postSuggestion = useCallback(
    (tripId: string, title: string, category: string) => {
      setStore((prev) => addCommunitySuggestion(prev, tripId, title, category));
      showToast('Added suggestion to group board');
    },
    [showToast]
  );

  const voteSuggestion = useCallback((tripId: string, suggestionId: string) => {
    setStore((prev) => toggleSuggestionVote(prev, tripId, suggestionId));
  }, []);

  const postDiscussion = useCallback((tripId: string, message: string) => {
    setStore((prev) => addCommunityDiscussion(prev, tripId, message));
  }, []);

  const deleteDiscussionPost = useCallback(
    (tripId: string, postId: string) => {
      setStore((prev) => deleteCommunityDiscussion(prev, tripId, postId));
      showToast('Removed discussion message');
    },
    [showToast]
  );

  // Resolve a local TripFlex trip to its actual Supabase UUID.
  const getOrCreateSupabaseTrip = useCallback(
    async (localTripId: string, userId: string): Promise<string> => {
      const localTrip = store.trips.find((trip) => trip.id === localTripId);

      if (!localTrip) {
        throw new Error('Selected TripFlex trip could not be found.');
      }

      // Never use a trip name as a database UUID.
      if (isValidUuid(localTrip.supabaseId)) {
        return localTrip.supabaseId;
      }

      // Reuse the existing cloud record for this owner and trip name.
      const { data: existingTrip, error: lookupError } = await supabase
        .from('trips')
        .select('id')
        .eq('name', localTrip.name)
        .eq('created_by', userId)
        .maybeSingle();

      if (lookupError) {
        throw new Error(`Could not find the cloud trip: ${lookupError.message}`);
      }

      let supabaseTripId: string;

      if (existingTrip?.id && isValidUuid(existingTrip.id)) {
        supabaseTripId = existingTrip.id;
      } else {
        const { data, error } = await supabase
          .from('trips')
          .insert({
            name: localTrip.name,
            destination: localTrip.destinationName,
            start_date: localTrip.startDate,
            end_date: localTrip.endDate,
            created_by: userId,
          })
          .select('id')
          .single();

        if (error) {
          throw new Error(`Could not create cloud trip: ${error.message}`);
        }

        if (!isValidUuid(data?.id)) {
          throw new Error('Supabase did not return a valid trip UUID.');
        }

        supabaseTripId = data.id;
      }

      setStore((prev) => {
        const next = {
          ...prev,
          trips: prev.trips.map((trip) =>
            trip.id === localTripId
              ? { ...trip, supabaseId: supabaseTripId }
              : trip
          ),
        };
        saveStore(next);
        return next;
      });

      return supabaseTripId;
    },
    [store.trips]
  );

  // Upload original image files to the private Supabase Storage bucket.
  const uploadSnapBatch = useCallback(
    async (items: TripSnapUploadInput[]) => {
      if (items.length === 0) return;

      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData.user;

      if (authError || !user) {
        throw new Error('Please sign in with your TripFlex account before uploading.');
      }

      const uploadedRecords: { id: string; path: string }[] = [];
      const createdItems: TripSnapItem[] = [];
      const tripIdCache = new Map<string, string>();

      try {
        for (const item of items) {
          if (!item.file || !item.file.type.startsWith('image/')) {
            throw new Error('Only image files can be uploaded to TripSnap.');
          }

          if (item.file.size > 10 * 1024 * 1024) {
            throw new Error(`${item.file.name} exceeds the 10 MB upload limit.`);
          }

          let supabaseTripId = tripIdCache.get(item.tripId);

          if (!supabaseTripId) {
            supabaseTripId = await getOrCreateSupabaseTrip(item.tripId, user.id);
            tripIdCache.set(item.tripId, supabaseTripId);
          }

          if (!isValidUuid(supabaseTripId)) {
            throw new Error('TripSnap received an invalid trip UUID. Please reopen the trip and retry.');
          }

          const extension = item.file.name.split('.').pop()?.toLowerCase() || 'jpg';
          const safeExtension = /^[a-z0-9]+$/.test(extension) ? extension : 'jpg';
          const fileName = `${crypto.randomUUID()}.${safeExtension}`;
          const storagePath = `${supabaseTripId}/${user.id}/${fileName}`;

          const { error: storageError } = await supabase.storage
            .from('trip-snap')
            .upload(storagePath, item.file, {
              cacheControl: '3600',
              upsert: false,
              contentType: item.file.type,
            });

          if (storageError) {
            throw new Error(`Image upload failed: ${storageError.message}`);
          }

          const { data: photo, error: photoError } = await supabase
            .from('trip_photos')
            .insert({
              trip_id: supabaseTripId,
              uploaded_by: user.id,
              storage_path: storagePath,
              caption: item.caption,
              day_number: item.dayNumber,
              uploader_name: item.uploader,
            })
            .select('id')
            .single();

          if (photoError) {
            // Remove the uploaded file if its metadata could not be saved.
            await supabase.storage.from('trip-snap').remove([storagePath]);
            throw new Error(`Could not save photo details: ${photoError.message}`);
          }

          uploadedRecords.push({ id: photo.id, path: storagePath });

          const { data: signedData, error: signedError } = await supabase.storage
            .from('trip-snap')
            .createSignedUrl(storagePath, 3600);

          if (signedError || !signedData?.signedUrl) {
            throw new Error(`Photo saved, but preview URL failed: ${signedError?.message || 'Unknown error'}`);
          }

          createdItems.push({
            id: photo.id,
            tripId: item.tripId,
            dayNumber: item.dayNumber,
            mediaType: 'image',
            url: signedData.signedUrl,
            mediaKey: storagePath,
            caption: item.caption,
            uploader: item.uploader,
            uploadedAt: new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            likes: 0,
            liked: false,
            comments: [],
          });
        }
      } catch (error) {
        // Roll back this batch so a failed batch does not leave orphaned records.
        for (const record of uploadedRecords) {
          await supabase.from('trip_photos').delete().eq('id', record.id);
          await supabase.storage.from('trip-snap').remove([record.path]);
        }
        throw error;
      }

      setStore((prev) => {
        const next = {
          ...prev,
          tripSnaps: [...createdItems, ...prev.tripSnaps],
        };
        saveStore(next);
        return next;
      });

      showToast(`Uploaded ${createdItems.length} image${createdItems.length === 1 ? '' : 's'} to TripSnap`);
    },
    [getOrCreateSupabaseTrip, showToast]
  );

  const uploadSnapMedia = useCallback(
    async (input: TripSnapUploadInput) => {
      await uploadSnapBatch([input]);
    },
    [uploadSnapBatch]
  );

  // Reload cloud photos and generate fresh signed URLs.
  const refreshTripSnaps = useCallback(async () => {
    const linkedTrips = store.trips.filter((trip) =>
      isValidUuid(trip.supabaseId)
    );

    if (linkedTrips.length === 0) return;

    const supabaseTripIds = linkedTrips.map((trip) => trip.supabaseId as string);
    const localTripBySupabaseId = new Map(
      linkedTrips.map((trip) => [trip.supabaseId as string, trip.id])
    );

    const { data, error } = await supabase
      .from('trip_photos')
      .select('id, trip_id, storage_path, caption, created_at, day_number, uploader_name')
      .in('trip_id', supabaseTripIds)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Could not load TripSnap photos: ${error.message}`);
    }

    const cloudItems: TripSnapItem[] = [];

    for (const photo of data || []) {
      const localTripId = localTripBySupabaseId.get(photo.trip_id);
      if (!localTripId) continue;

      const { data: signedData, error: signedError } = await supabase.storage
        .from('trip-snap')
        .createSignedUrl(photo.storage_path, 3600);

      if (signedError || !signedData?.signedUrl) continue;

      cloudItems.push({
        id: photo.id,
        tripId: localTripId,
        dayNumber: photo.day_number || 1,
        mediaType: 'image',
        url: signedData.signedUrl,
        mediaKey: photo.storage_path,
        caption: photo.caption || '',
        uploader: photo.uploader_name || 'Trip member',
        uploadedAt: new Date(photo.created_at).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        likes: 0,
        liked: false,
        comments: [],
      });
    }

    setStore((prev) => {
      const linkedLocalTripIds = new Set(linkedTrips.map((trip) => trip.id));
      const legacyItems = prev.tripSnaps.filter(
        (item) => !linkedLocalTripIds.has(item.tripId)
      );

      const next = { ...prev, tripSnaps: [...cloudItems, ...legacyItems] };
      saveStore(next);
      return next;
    });
  }, [store.trips]);

  const removeSnapMedia = useCallback(
    (snapId: string) => {
      setStore((prev) => deleteTripSnapItem(prev, snapId));
      showToast('Removed memory from album');
    },
    [showToast]
  );

  const likeSnapMedia = useCallback((snapId: string) => {
    setStore((prev) => toggleTripSnapLike(prev, snapId));
  }, []);

  const commentSnapMedia = useCallback((snapId: string, text: string) => {
    setStore((prev) => addTripSnapComment(prev, snapId, text));
  }, []);

  const sealTimeCapsule = useCallback(
    (input: Omit<TimeCapsule, 'id' | 'createdAt' | 'demoUnlocked'>) => {
      setStore((prev) => createTimeCapsule(prev, input));
      showToast(`Sealed Time Capsule "${input.title}"`);
    },
    [showToast]
  );

  const toggleDemoUnlockCapsule = useCallback(
    (capsuleId: string) => {
      setStore((prev) => {
        const next = toggleCapsuleDemoUnlock(prev, capsuleId);
        const cap = next.capsules.find((c) => c.id === capsuleId);
        showToast(
          cap?.demoUnlocked
            ? 'Demo unlock enabled — memory revealed'
            : 'Returned capsule to scheduled lock'
        );
        return next;
      });
    },
    [showToast]
  );

  const editProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setStore((prev) => updateUserProfile(prev, patch));
      showToast('Profile preferences saved');
    },
    [showToast]
  );

  const switchDemoPersona = useCallback(
    (persona: 'host' | 'member' | 'guest') => {
      if (persona === 'host') {
        setStore((prev) =>
          updateUserProfile(prev, {
            id: 'usr-aarav',
            name: 'Aarav Sharma',
            email: 'aarav.sharma@tripflex.demo',
            avatarInitials: 'AS',
            isAuthenticated: true,
          })
        );
        showToast('Switched demo view to Host (Aarav Sharma)');
      } else if (persona === 'member') {
        setStore((prev) =>
          updateUserProfile(prev, {
            id: 'usr-sneha',
            name: 'Sneha Reddy',
            email: 'sneha.reddy@tripflex.demo',
            avatarInitials: 'SR',
            isAuthenticated: true,
          })
        );
        showToast('Switched demo view to Approved Member (Sneha Reddy)');
      } else {
        setStore((prev) =>
          updateUserProfile(prev, {
            id: 'usr-guest',
            name: 'Rohan Guest',
            email: 'rohan.guest@tripflex.demo',
            avatarInitials: 'RG',
            isAuthenticated: true,
          })
        );
        showToast('Switched demo view to Non-Member (Rohan Guest)');
      }
    },
    [showToast]
  );

  const loginDemoUser = useCallback(
    (name?: string, email?: string) => {
      setStore((prev) => {
        const finalName = name?.trim() || prev.user.name || 'Aarav Sharma';
        const finalEmail = email?.trim() || prev.user.email || 'aarav.sharma@tripflex.demo';
        const initials = finalName
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() || '')
          .join('');
        return updateUserProfile(prev, {
          name: finalName,
          email: finalEmail,
          avatarInitials: initials || 'TF',
          isAuthenticated: true,
        });
      });
      showToast('Signed in to TripFlex workspace');
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    setStore((prev) => updateUserProfile(prev, { isAuthenticated: false }));
    showToast('Signed out of demo session');
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    setStore(resetDemoStore());
    showToast('Restored default Indian demo trips and inventory');
  }, [showToast]);

  return (
    <TripFlexContext.Provider
      value={{
        store,
        toast,
        showToast,
        toggleSaveDestination,
        toggleLikeReel,
        toggleSaveReel,
        createNewTrip,
        regenerateInvite,
        requestJoinTrip,
        approveMemberRequest,
        rejectMemberRequest,
        removeMember,
        saveItineraryItem,
        removeItineraryItem,
        toggleBundleItem,
        toggleCategorySkip,
        syncCartToTrip,
        completeDemoCheckout,
        removeTripService,
        votePoll,
        postSuggestion,
        voteSuggestion,
        postDiscussion,
        deleteDiscussionPost,
        uploadSnapMedia,
        uploadSnapBatch,
        refreshTripSnaps,
        removeSnapMedia,
        likeSnapMedia,
        commentSnapMedia,
        sealTimeCapsule,
        toggleDemoUnlockCapsule,
        editProfile,
        switchDemoPersona,
        loginDemoUser,
        logoutUser,
        resetDemoData,
      }}
    >
      {children}
    </TripFlexContext.Provider>
  );
}

export function useTripFlex(): TripFlexContextValue {
  const ctx = useContext(TripFlexContext);
  if (!ctx) {
    throw new Error('useTripFlex must be used inside TripFlexProvider');
  }
  return ctx;
}
