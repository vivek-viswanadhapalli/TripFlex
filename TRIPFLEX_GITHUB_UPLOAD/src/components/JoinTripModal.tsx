import React, { useEffect, useState } from 'react';
import { CheckCircle2, Ticket, Users, X } from 'lucide-react';
import { useTripFlex } from '@/src/context/TripFlexContext';
import { SAMPLE_TICKET_REFERENCES } from '@/src/data/seedData';

interface JoinTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGroupCode?: string;
}

export function JoinTripModal({ isOpen, onClose, initialGroupCode = '' }: JoinTripModalProps) {
  const { store, requestJoinTrip } = useTripFlex();

  const [groupCode, setGroupCode] = useState(initialGroupCode || store.trips[0]?.inviteCode || '');
  const [name, setName] = useState(store.user.name);
  const [email, setEmail] = useState(store.user.email);
  const [ticketRef, setTicketRef] = useState(SAMPLE_TICKET_REFERENCES[0].code);
  const [journeyInfo, setJourneyInfo] = useState('');
  const [error, setError] = useState('');
  const [submittedTrip, setSubmittedTrip] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setGroupCode(initialGroupCode || store.trips[0]?.inviteCode || '');
      setName(store.user.name);
      setEmail(store.user.email);
      setError('');
      setSubmittedTrip(null);
    }
  }, [isOpen, initialGroupCode, store.trips, store.user.email, store.user.name]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!groupCode.trim() || !name.trim() || !email.trim() || !ticketRef.trim()) {
      setError('Please complete the Trip Group Code, your name, email, and sample ticket reference.');
      return;
    }

    const res = requestJoinTrip({
      groupCode,
      name,
      email,
      ticketRef,
      journeyInfo,
    });

    if (!res.ok) {
      setError(res.error || 'Could not submit join request.');
      return;
    }

    setSubmittedTrip(res.tripName || 'the trip');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#202824]/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#F8F7F2] max-w-lg w-full rounded-2xl border border-[#173D32]/15 p-6 sm:p-7 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#287A5A]">
              <Users className="w-3.5 h-3.5" />
              <span>Join Existing Trip</span>
            </div>
            <h2 className="font-serif text-2xl text-[#173D32] mt-1">
              Request Private Group Access
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg hover:bg-[#E7EEE7] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedTrip ? (
          <div className="bg-white rounded-xl border border-[#287A5A]/30 p-5 space-y-3 text-center">
            <CheckCircle2 className="w-8 h-8 text-[#287A5A] mx-auto" />
            <h3 className="font-serif text-xl text-[#173D32]">
              Join Request Sent to Host
            </h3>
            <p className="text-xs text-[#202824]/75 leading-relaxed">
              Your ticket reference (<span className="font-mono font-semibold">{ticketRef.toUpperCase()}</span>) was verified against demo records. Switch to the <strong>Host (Aarav)</strong> role and open <strong>{submittedTrip}</strong> to approve your request and unlock private Community, TripSnap, and Time Capsule rooms.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-[#173D32] text-[#F8F7F2] text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#E7EEE7]/70 rounded-xl p-3 text-xs text-[#173D32] space-y-1">
              <div className="font-semibold">Available Demo Trip Codes:</div>
              <div className="flex flex-wrap gap-2">
                {store.trips.slice(0, 3).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setGroupCode(t.inviteCode)}
                    className="px-2 py-1 rounded-md bg-white border border-[#173D32]/15 font-mono text-[11px] hover:border-[#287A5A] cursor-pointer"
                  >
                    {t.inviteCode} ({t.destinationName})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Trip Group Code
                </label>
                <input
                  type="text"
                  value={groupCode}
                  onChange={(e) => setGroupCode(e.target.value)}
                  placeholder="e.g., TF-VRK-4829"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Simulated Ticket Reference
                </label>
                <input
                  type="text"
                  value={ticketRef}
                  onChange={(e) => setTicketRef(e.target.value)}
                  placeholder="TF-BUS-1042"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm font-mono uppercase"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-1 text-[11px] text-[#202824]/65">
                <Ticket className="w-3 h-3 text-[#287A5A]" />
                <span>Quick-fill valid sample ticket reference:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_TICKET_REFERENCES.map((ref) => (
                  <button
                    key={ref.code}
                    type="button"
                    onClick={() => setTicketRef(ref.code)}
                    title={ref.label}
                    className={`px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer ${
                      ticketRef.toUpperCase() === ref.code
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#173D32] border-[#173D32]/15 hover:bg-[#E7EEE7]'
                    }`}
                  >
                    {ref.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#173D32] mb-1">
                  Your Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#173D32] mb-1">
                Journey Info (Arrival / Bus / Cab Note)
              </label>
              <input
                type="text"
                value={journeyInfo}
                onChange={(e) => setJourneyInfo(e.target.value)}
                placeholder="e.g., Arriving by morning APSRTC sleeper at 07:30 AM"
                className="w-full px-3 py-2 rounded-lg bg-white border border-[#173D32]/15 text-sm"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-[#E06D53]/12 border border-[#E06D53]/30 text-xs text-[#9b3420] font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Verify Ticket & Request Approval
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
