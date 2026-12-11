import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Printer,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Ticket,
  X,
  XCircle,
} from 'lucide-react';
import { ETicketCard } from '@/src/components/ETicketCard';
import { useTripFlex } from '@/src/context/TripFlexContext';
import type { DemoBookingConfirmation, ETicketRecord } from '@/src/types/tripflex';
import { formatINR } from '@/src/utils/formatters';
import { downloadTicketAsPdf } from '@/src/utils/ticketGenerator';

interface DemoCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTripId: string;
  defaultTravelDate?: string;
  defaultRentalEndDate?: string;
  defaultPickupTime?: string;
  defaultPassengers?: number;
}

const DEMO_QR_MATRIX = [
  '111110101101111',
  '100010011010001',
  '101010110010101',
  '101010001110101',
  '100010101010001',
  '111110110111111',
  '000000101000000',
  '101101110110101',
  '011010001011010',
  '111110101101011',
  '100010011010100',
  '101010110111001',
  '101010010100110',
  '100010101101001',
  '111110110010111',
];

function DemoQrSvg({ amountLabel }: { amountLabel: string }) {
  return (
    <div className="bg-white p-4 rounded-xl border border-[#173D32]/15 inline-flex flex-col items-center gap-2 shadow-xs">
      <svg
        viewBox="0 0 150 150"
        className="w-40 h-40"
        role="img"
        aria-label={`Simulated demo QR code for ${amountLabel}`}
      >
        <rect width="150" height="150" fill="#FFFFFF" />
        {DEMO_QR_MATRIX.map((row, r) =>
          row.split('').map((cell, c) =>
            cell === '1' ? (
              <rect
                key={`${r}-${c}`}
                x={c * 10}
                y={r * 10}
                width="9.4"
                height="9.4"
                rx="1.2"
                fill="#173D32"
              />
            ) : null
          )
        )}
        <rect
          x="61"
          y="61"
          width="28"
          height="28"
          rx="5"
          fill="#F8F7F2"
          stroke="#E06D53"
          strokeWidth="2"
        />
        <text
          x="75"
          y="79"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#173D32"
        >
          DEMO
        </text>
      </svg>
      <div className="text-[11px] font-mono text-[#173D32] font-semibold tabular-nums">
        Merchant: TripFlex Demo · {amountLabel}
      </div>
    </div>
  );
}

export function DemoCheckoutModal({
  isOpen,
  onClose,
  defaultTripId,
  defaultTravelDate,
  defaultRentalEndDate,
  defaultPickupTime,
  defaultPassengers,
}: DemoCheckoutModalProps) {
  const navigate = useNavigate();
  const { store, completeDemoCheckout, showToast } = useTripFlex();

  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'upi' | 'card'>('qr');
  const [travellerName, setTravellerName] = useState(store.user.name);
  const [travellerEmail, setTravellerEmail] = useState(store.user.email);
  const [travellerPhone, setTravellerPhone] = useState('');
  const [travelDate, setTravelDate] = useState(
    defaultTravelDate || new Date().toISOString().slice(0, 10)
  );
  const [passengerCount, setPassengerCount] = useState(String(defaultPassengers || 1));
  const [targetTripId, setTargetTripId] = useState(defaultTripId || store.trips[0]?.id || '');
  const [demoUpiHandle, setDemoUpiHandle] = useState('tripflex.student@okdemo');
  const [demoCardChoice, setDemoCardChoice] = useState('Visa Demo •••• 4242');
  const [qrScanned, setQrScanned] = useState(false);

  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [resultBooking, setResultBooking] = useState<DemoBookingConfirmation | null>(null);
  const [resultTickets, setResultTickets] = useState<ETicketRecord[]>([]);
  const [activeTicketIdx, setActiveTicketIdx] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setTravellerName(store.user.name);
      setTravellerEmail(store.user.email);
      setTargetTripId(defaultTripId || store.trips[0]?.id || '');
      setTravelDate(defaultTravelDate || new Date().toISOString().slice(0, 10));
      setPassengerCount(String(Math.max(1, defaultPassengers || 1)));
      setQrScanned(false);
      setResultBooking(null);
      setResultTickets([]);
      setActiveTicketIdx(0);
      setIsProcessing(false);
      setIdempotencyKey(`chk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
    }
  }, [
    isOpen,
    defaultTripId,
    defaultTravelDate,
    defaultPassengers,
    store.trips,
    store.user.email,
    store.user.name,
  ]);

  useEffect(() => {
    const cleanupPrint = () => {
      document.body.classList.remove('printing-ticket');
    };
    window.addEventListener('afterprint', cleanupPrint);
    return () => {
      window.removeEventListener('afterprint', cleanupPrint);
      cleanupPrint();
    };
  }, []);

  if (!isOpen) return null;

  const totalAmount = store.bundleCart.reduce((sum, item) => sum + item.price, 0);
  const targetTrip = store.trips.find((t) => t.id === targetTripId);
  const activeTicket = resultTickets[activeTicketIdx] || resultTickets[0];

  const runOutcome = (status: 'confirmed' | 'failed' | 'cancelled') => {
    if (isProcessing) return;
    if (status === 'confirmed' && resultTickets.length > 0) return;
    if (store.bundleCart.length === 0) return;

    setIsProcessing(true);
    const { booking, tickets } = completeDemoCheckout({
      paymentMethod,
      travellerName: travellerName.trim() || store.user.name,
      travellerEmail: travellerEmail.trim() || store.user.email,
      travellerPhone: travellerPhone.trim() || undefined,
      travelDate: travelDate || defaultTravelDate,
      rentalEndDate: defaultRentalEndDate,
      pickupTime: defaultPickupTime,
      passengerCount: Math.max(1, Number(passengerCount) || 1),
      status,
      targetTripId: targetTripId || undefined,
      idempotencyKey,
    });

    setResultBooking(booking);
    setResultTickets(tickets);
    setActiveTicketIdx(0);
    setIsProcessing(false);
  };

  const handleDownloadPdf = async () => {
    if (!activeTicket) return;
    setDownloadingPdf(true);
    try {
      await downloadTicketAsPdf(activeTicket);
      showToast(`Downloaded PDF for ${activeTicket.bookingReference}`);
    } catch {
      showToast('Could not generate PDF — use Print Ticket as PDF fallback');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handlePrintTicket = () => {
    document.body.classList.add('printing-ticket');
    window.setTimeout(() => {
      window.print();
      window.setTimeout(() => {
        document.body.classList.remove('printing-ticket');
      }, 600);
    }, 60);
  };

  const handleReturnToTrips = () => {
    onClose();
    if (targetTripId) {
      navigate(`/trips/${targetTripId}`);
    } else {
      navigate('/trips');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#202824]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`bg-[#F8F7F2] w-full rounded-2xl border border-[#173D32]/15 shadow-2xl overflow-hidden max-h-[94vh] flex flex-col ${
          resultBooking?.status === 'confirmed' ? 'max-w-4xl' : 'max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mandatory Non-Real-Money Warning Strip */}
        <div className="no-print bg-[#173D32] text-[#F8F7F2] px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wide uppercase text-[#E9DDC8]">
            <ShieldAlert className="w-4 h-4 text-[#E06D53] shrink-0" />
            <span>DEMO PAYMENT — NO REAL MONEY IS CHARGED</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo checkout"
            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          {resultBooking ? (
            resultBooking.status === 'confirmed' && resultTickets.length > 0 && activeTicket ? (
              <div className="space-y-5">
                {/* Confirmation Header + Actions */}
                <div className="no-print bg-white rounded-2xl border border-[#287A5A]/30 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-8 h-8 text-[#287A5A] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#287A5A]">
                        Simulated Payment Successful · E-Ticket Ready
                      </div>
                      <h2 className="font-serif text-xl sm:text-2xl text-[#173D32]">
                        {resultTickets.length === 1
                          ? `Issued ${activeTicket.bookingReference}`
                          : `Issued ${resultTickets.length} TripFlex E-Tickets`}
                      </h2>
                      <p className="text-xs text-[#202824]/75">
                        Total simulated payment:{' '}
                        <strong className="tabular-nums">{formatINR(resultBooking.totalAmount)}</strong>
                        {targetTrip ? ` · Saved to "${targetTrip.name}" and My Trips` : ' · Saved to My Trips'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={downloadingPdf}
                      onClick={handleDownloadPdf}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                    >
                      {downloadingPdf ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>{downloadingPdf ? 'Generating PDF...' : 'Download Ticket as PDF'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintTicket}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Ticket</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleReturnToTrips}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] text-xs font-semibold cursor-pointer"
                    >
                      <span>Return to My Trips</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Multi-Service Ticket Tabs */}
                {resultTickets.length > 1 && (
                  <div className="no-print flex items-center gap-2 overflow-x-auto pb-1">
                    <span className="text-xs font-semibold text-[#173D32] shrink-0 flex items-center gap-1">
                      <Ticket className="w-3.5 h-3.5 text-[#287A5A]" />
                      <span>Service Tickets:</span>
                    </span>
                    {resultTickets.map((tk, idx) => (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => setActiveTicketIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                          idx === activeTicketIdx
                            ? 'bg-[#173D32] text-white border-[#173D32]'
                            : 'bg-white text-[#173D32] border-[#173D32]/15 hover:bg-[#E7EEE7]'
                        }`}
                      >
                        <span className="font-mono">{tk.bookingReference}</span> ·{' '}
                        <span className="uppercase">{tk.service.category}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Printable E-Ticket Preview */}
                <ETicketCard ticket={activeTicket} printable />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E06D53]/40 p-6 sm:p-8 text-center space-y-4">
                <XCircle className="w-11 h-11 text-[#E06D53] mx-auto" />
                <div className="text-xs font-bold uppercase tracking-wider text-[#E06D53]">
                  No E-Ticket Issued
                </div>
                <h2 className="font-serif text-2xl text-[#173D32]">
                  Simulated Payment {resultBooking.status === 'cancelled' ? 'Cancelled' : 'Failed'}
                </h2>
                <p className="text-xs text-[#202824]/75 max-w-md mx-auto leading-relaxed">
                  Controlled demo {resultBooking.status} outcome (Attempt Ref:{' '}
                  <span className="font-mono">{resultBooking.referenceId}</span>). No confirmed
                  ticket was generated, no trip was modified, and your selected services remain in
                  your flexible plan.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setResultBooking(null);
                      setResultTickets([]);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#E06D53] text-white text-xs font-semibold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retry Demo Payment</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 text-[#173D32] text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )
          ) : store.bundleCart.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#173D32]/12 p-8 text-center space-y-3">
              <p className="text-sm text-[#202824]/75">
                No services are currently selected for checkout.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-lg bg-[#173D32] text-white text-xs font-semibold cursor-pointer"
              >
                Browse Services
              </button>
            </div>
          ) : (
            <>
              {/* Itemized Summary + Traveller Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-[#173D32]/12 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-[#173D32]">
                    <span>Selected Services ({store.bundleCart.length})</span>
                    <span className="text-[#287A5A]">1 Ticket / Service</span>
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-xs">
                    {store.bundleCart.map((item, idx) => (
                      <div key={`${item.id}-${idx}`} className="flex items-center justify-between gap-2">
                        <span className="text-[#202824]/80 truncate">
                          <span className="uppercase font-semibold text-[#287A5A] mr-1">
                            {item.category}
                          </span>
                          {item.title}
                        </span>
                        <span className="font-semibold text-[#173D32] tabular-nums shrink-0">
                          {formatINR(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-[#173D32]/10 flex items-center justify-between text-sm font-bold text-[#173D32]">
                    <span>Demo Total</span>
                    <span className="tabular-nums">{formatINR(totalAmount)}</span>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#173D32]/12 p-4 space-y-2.5 text-xs">
                  <div className="font-bold text-[#173D32]">Traveller &amp; Ticket Details</div>
                  <input
                    type="text"
                    value={travellerName}
                    onChange={(e) => setTravellerName(e.target.value)}
                    placeholder="Traveller Name"
                    aria-label="Traveller Name"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="email"
                      value={travellerEmail}
                      onChange={(e) => setTravellerEmail(e.target.value)}
                      placeholder="Traveller Email"
                      aria-label="Traveller Email"
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15"
                    />
                    <input
                      type="tel"
                      value={travellerPhone}
                      onChange={(e) => setTravellerPhone(e.target.value)}
                      placeholder="Phone (Optional)"
                      aria-label="Contact Phone"
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      aria-label="Travel Date"
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 tabular-nums"
                    />
                    <select
                      value={passengerCount}
                      onChange={(e) => setPassengerCount(e.target.value)}
                      aria-label="Passengers or Guests"
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          {n} Traveller{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    value={targetTripId}
                    onChange={(e) => setTargetTripId(e.target.value)}
                    aria-label="Attach booking to trip"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8F7F2] border border-[#173D32]/15 font-semibold text-[#173D32]"
                  >
                    <option value="">Save only in My Trips Ticket Log</option>
                    {store.trips.map((t) => (
                      <option key={t.id} value={t.id}>
                        Sync to Trip: {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Payment Method Tabs */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-[#173D32]">
                  Choose Simulated Demo Payment Mode
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'qr'
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#173D32] border-[#173D32]/15'
                    }`}
                  >
                    <QrCode className="w-4 h-4" />
                    <span>QR Scanner Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'upi'
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#173D32] border-[#173D32]/15'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>UPI Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#173D32] border-[#173D32]/15'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Card Demo</span>
                  </button>
                </div>

                {/* Method Body */}
                <div className="bg-white rounded-2xl border border-[#173D32]/12 p-5">
                  {paymentMethod === 'qr' && (
                    <div className="flex flex-col sm:flex-row items-center gap-6">
                      <DemoQrSvg amountLabel={formatINR(totalAmount)} />
                      <div className="space-y-3 flex-1 text-center sm:text-left">
                        <div className="text-sm font-bold text-[#173D32]">
                          Simulated QR Payment Interface
                        </div>
                        <p className="text-xs text-[#202824]/75 leading-relaxed">
                          This demo generates a static QR preview for classroom presentation. Click
                          &ldquo;Simulate QR Scan&rdquo; or trigger any outcome below to test
                          e-ticket generation.
                        </p>
                        <button
                          type="button"
                          onClick={() => setQrScanned(true)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                            qrScanned
                              ? 'bg-[#E7EEE7] text-[#287A5A]'
                              : 'bg-[#E9DDC8] text-[#173D32] hover:bg-[#dfd0b6]'
                          }`}
                        >
                          {qrScanned ? 'QR Code Scanned (Ready to Confirm)' : 'Simulate QR Scan'}
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div className="space-y-3 text-xs">
                      <div className="font-bold text-[#173D32] text-sm">
                        Select Demo UPI Profile (No UPI PIN required)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {['tripflex.student@okdemo', 'group.split@ybldemo'].map((vpa) => (
                          <button
                            key={vpa}
                            type="button"
                            onClick={() => setDemoUpiHandle(vpa)}
                            className={`p-3 rounded-xl border text-left font-mono cursor-pointer ${
                              demoUpiHandle === vpa
                                ? 'bg-[#E7EEE7] border-[#287A5A] text-[#173D32] font-bold'
                                : 'bg-[#F8F7F2] border-[#173D32]/12 text-[#202824]/80'
                            }`}
                          >
                            {vpa}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-3 text-xs">
                      <div className="font-bold text-[#173D32] text-sm">
                        Select Pre-Seeded Masked Demo Card (No real card or CVV entered)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {['Visa Demo •••• 4242', 'RuPay Student Demo •••• 1089'].map((card) => (
                          <button
                            key={card}
                            type="button"
                            onClick={() => setDemoCardChoice(card)}
                            className={`p-3 rounded-xl border text-left font-semibold cursor-pointer ${
                              demoCardChoice === card
                                ? 'bg-[#E7EEE7] border-[#287A5A] text-[#173D32]'
                                : 'bg-[#F8F7F2] border-[#173D32]/12 text-[#202824]/80'
                            }`}
                          >
                            {card}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Explicit Simulation Outcome Buttons */}
              <div className="bg-[#E9DDC8]/40 rounded-xl p-3 flex items-center gap-2 text-[11px] text-[#173D32]">
                <AlertTriangle className="w-4 h-4 text-[#E06D53] shrink-0" />
                <span>
                  Presentation controls: only simulated success issues TripFlex e-tickets. Failed or
                  cancelled attempts never generate confirmed tickets.
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => runOutcome('confirmed')}
                  className="flex-1 py-3 rounded-lg bg-[#287A5A] hover:bg-[#173D32] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Simulate Payment Success ({formatINR(totalAmount)})
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => runOutcome('failed')}
                  className="py-3 px-4 rounded-lg bg-white border border-[#E06D53]/40 text-[#E06D53] hover:bg-[#E06D53]/10 text-xs font-semibold cursor-pointer"
                >
                  Simulate Failed
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => runOutcome('cancelled')}
                  className="py-3 px-4 rounded-lg bg-white border border-[#173D32]/20 text-[#173D32] hover:bg-[#E7EEE7] text-xs font-semibold cursor-pointer"
                >
                  Cancel Payment
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
