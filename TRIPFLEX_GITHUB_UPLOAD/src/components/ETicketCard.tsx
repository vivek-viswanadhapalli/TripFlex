import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Bus,
  Car,
  CheckCircle2,
  Compass,
  Hotel,
  Plane,
} from 'lucide-react';
import { BrandLogo } from '@/src/components/BrandLogo';
import type { BundleCategory, ETicketRecord } from '@/src/types/tripflex';
import { formatINR } from '@/src/utils/formatters';
import {
  CATEGORY_VOUCHER_LABEL,
  generateDemoQrDataUrl,
  getServiceSpecificRows,
} from '@/src/utils/ticketGenerator';

const CATEGORY_ICONS: Record<BundleCategory, React.ComponentType<{ className?: string }>> = {
  bus: Bus,
  cab: Car,
  bike: Bike,
  flight: Plane,
  stay: Hotel,
  experience: Compass,
};

interface ETicketCardProps {
  ticket: ETicketRecord;
  printable?: boolean;
}

export function ETicketCard({ ticket, printable = true }: ETicketCardProps) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const [qrError, setQrError] = useState(false);

  useEffect(() => {
    let active = true;
    setQrError(false);
    generateDemoQrDataUrl(ticket)
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrError(true);
      });
    return () => {
      active = false;
    };
  }, [ticket]);

  const Icon = CATEGORY_ICONS[ticket.service.category] || Bus;
  const serviceRows = getServiceSpecificRows(ticket);

  return (
    <article
      className={`${
        printable ? 'tripflex-print-target ' : ''
      }bg-[#F8F7F2] rounded-2xl border border-[#173D32]/20 overflow-hidden shadow-sm text-[#202824]`}
    >
      {/* Forest Green Branded Header */}
      <div className="bg-[#173D32] text-[#F8F7F2] px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <BrandLogo variant="horizontal-white" className="h-7 w-auto" />
          <div className="h-6 w-px bg-white/20 hidden sm:block" />
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-wider text-[#E9DDC8] font-semibold flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-[#E9DDC8]" />
              <span className="truncate">{CATEGORY_VOUCHER_LABEL[ticket.service.category]}</span>
            </div>
            <div className="text-xs text-[#F8F7F2]/80 truncate">
              Every Journey, Connected.
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#287A5A] text-white text-xs font-bold tracking-wide uppercase self-start sm:self-auto shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>CONFIRMED</span>
        </div>
      </div>

      {/* Explicit Demo Disclaimer Banner */}
      <div className="bg-[#FCECE8] border-b border-[#E06D53]/35 px-5 sm:px-7 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-[#B43E26] tracking-wide uppercase">
          <AlertTriangle className="w-4 h-4 text-[#E06D53] shrink-0" />
          <span>DEMO BOOKING — NOT VALID FOR ACTUAL TRAVEL</span>
        </div>
        <span className="text-[11px] text-[#502D26]">
          Simulated checkout voucher · Academic project output
        </span>
      </div>

      {/* Voucher Body */}
      <div className="p-5 sm:p-7 space-y-5">
        {/* Reference & Metadata Strip */}
        <div className="bg-white rounded-xl border border-[#173D32]/12 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#287A5A]">
              TripFlex Booking Reference
            </div>
            <div className="font-mono text-xl sm:text-2xl font-bold text-[#173D32] tracking-tight tabular-nums mt-0.5">
              {ticket.bookingReference}
            </div>
          </div>
          <div className="text-xs space-y-1">
            <div>
              <span className="text-[#202824]/60">Travel Date: </span>
              <span className="font-bold text-[#173D32] tabular-nums">{ticket.travelDate}</span>
            </div>
            <div>
              <span className="text-[#202824]/60">Issued On: </span>
              <span className="font-medium text-[#173D32] tabular-nums">{ticket.issuedAt}</span>
            </div>
          </div>
          <div className="text-xs space-y-1 sm:text-right">
            <div>
              <span className="text-[#202824]/60">Payment Status: </span>
              <span className="font-bold text-[#287A5A]">
                {ticket.paymentStatus} ({ticket.paymentMethod.toUpperCase()} Demo)
              </span>
            </div>
            {ticket.tripName && (
              <div className="truncate">
                <span className="text-[#202824]/60">Trip: </span>
                <span className="font-semibold text-[#173D32]">{ticket.tripName}</span>
              </div>
            )}
          </div>
        </div>

        {/* Service-Specific Travel Information */}
        <div className="bg-white rounded-xl border border-[#173D32]/12 p-4 sm:p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#173D32]/10 pb-2.5">
            <h3 className="font-serif text-lg text-[#173D32]">
              Service &amp; Travel Information
            </h3>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#287A5A]">
              {ticket.service.category} · {ticket.service.subType}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {serviceRows.map((row) => (
              <div key={row.label} className="space-y-0.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#202824]/55">
                  {row.label}
                </div>
                <div className="text-xs sm:text-[13px] font-semibold text-[#173D32] leading-snug">
                  {row.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Traveller Details, Fare Breakdown & QR Code */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
          <div className="md:col-span-8 bg-white rounded-xl border border-[#173D32]/12 p-4 sm:p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <h3 className="font-serif text-base text-[#173D32] border-b border-[#173D32]/10 pb-2">
                Traveller &amp; Fare Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div>
                  <span className="text-[#202824]/60 block text-[10px] uppercase font-bold tracking-wider">
                    Traveller Name
                  </span>
                  <span className="font-bold text-[#173D32]">
                    {ticket.travellerName} ({ticket.passengerCount}{' '}
                    {ticket.passengerCount === 1 ? 'Traveller' : 'Travellers'})
                  </span>
                </div>
                <div>
                  <span className="text-[#202824]/60 block text-[10px] uppercase font-bold tracking-wider">
                    Contact Email
                  </span>
                  <span className="font-medium text-[#173D32] break-all">
                    {ticket.travellerEmail}
                  </span>
                </div>
                {ticket.travellerPhone && (
                  <div>
                    <span className="text-[#202824]/60 block text-[10px] uppercase font-bold tracking-wider">
                      Phone
                    </span>
                    <span className="font-medium text-[#173D32] tabular-nums">
                      {ticket.travellerPhone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-dashed border-[#173D32]/20 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#202824]/75">
                <span>Base Demo Fare</span>
                <span className="tabular-nums font-medium">{formatINR(ticket.fareBase)}</span>
              </div>
              <div className="flex justify-between text-[#202824]/75">
                <span>Demo Convenience Fee</span>
                <span className="tabular-nums font-medium">
                  {formatINR(ticket.demoConvenienceFee)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-[#173D32]/10 text-sm font-bold text-[#173D32]">
                <span>Total Paid (Simulated)</span>
                <span className="tabular-nums text-base">{formatINR(ticket.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Demo QR Code */}
          <div className="md:col-span-4 bg-white rounded-xl border border-[#173D32]/12 p-4 flex flex-col items-center justify-center text-center gap-2">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={`Demo verification QR for ${ticket.bookingReference}`}
                className="w-32 h-32 rounded-lg border border-[#173D32]/10"
              />
            ) : (
              <div className="w-32 h-32 rounded-lg bg-[#F8F7F2] border border-[#173D32]/10 flex items-center justify-center text-[11px] text-[#202824]/60 px-2">
                {qrError ? 'QR preview unavailable' : 'Generating QR...'}
              </div>
            )}
            <div className="font-mono text-xs font-bold text-[#173D32] tabular-nums">
              {ticket.bookingReference}
            </div>
            <div className="text-[10px] text-[#202824]/60 leading-tight">
              Encodes demo booking reference · Not valid for actual travel
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
