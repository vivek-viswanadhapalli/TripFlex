import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import type { BundleCategory, ETicketRecord } from '@/src/types/tripflex';

export const CATEGORY_VOUCHER_LABEL: Record<BundleCategory, string> = {
  bus: 'Intercity Bus E-Ticket',
  cab: 'Cab & Transfer Voucher',
  bike: 'Bike Rental Pass',
  flight: 'Flight Demo Itinerary',
  stay: 'Stay Reservation Voucher',
  experience: 'Experience Activity Pass',
};

export interface TicketFieldRow {
  label: string;
  value: string;
}

export function formatPdfINR(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString('en-IN')}`;
}

export function buildQrPayload(ticket: ETicketRecord): string {
  return [
    `TFX-REF:${ticket.bookingReference}`,
    `SVC:${ticket.service.category.toUpperCase()}`,
    `TITLE:${ticket.service.title}`,
    `DATE:${ticket.travelDate}`,
    `PAX:${ticket.travellerName}`,
    `STATUS:${ticket.paymentStatus}`,
    'DEMO BOOKING - NOT VALID FOR ACTUAL TRAVEL',
  ].join(' | ');
}

export async function generateDemoQrDataUrl(ticket: ETicketRecord): Promise<string> {
  return QRCode.toDataURL(buildQrPayload(ticket), {
    width: 240,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#173D32',
      light: '#FFFFFF',
    },
  });
}

export function getServiceSpecificRows(ticket: ETicketRecord): TicketFieldRow[] {
  const s = ticket.service;

  if (s.category === 'bus') {
    const busType = [s.acType, s.seatType, s.subType].filter(Boolean).join(' · ') || s.subType;
    const timing =
      s.departureTime && s.arrivalTime
        ? `${s.departureTime} → ${s.arrivalTime}${s.durationLabel ? ` (${s.durationLabel})` : ''}`
        : s.scheduleOrMeta;
    return [
      { label: 'Bus Operator', value: s.provider },
      { label: 'Coach & Service', value: `${s.title} (${busType})` },
      { label: 'Route', value: s.routeOrLocation },
      { label: 'Departure & Arrival', value: timing },
      { label: 'Boarding Point', value: s.boardingPoint || s.originCity || s.routeOrLocation },
      { label: 'Drop Point', value: s.droppingPoint || s.destinationCity || 'Destination Terminal' },
      { label: 'Travel Date', value: ticket.travelDate },
      {
        label: 'Seat / Passenger Info',
        value: `${ticket.passengerCount} Passenger(s) · ${s.seatType || 'Standard'} Demo Record (No live seat # assigned)`,
      },
    ];
  }

  if (s.category === 'cab') {
    const distanceEta = [
      s.distanceKm ? `${s.distanceKm} km` : null,
      s.durationLabel || null,
      s.etaMinutes ? `Est. ${s.etaMinutes} min pickup ETA (sample)` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    return [
      { label: 'Cab Provider', value: s.provider },
      { label: 'Vehicle & Class', value: `${s.title} (${s.vehicleClass || s.subType})` },
      { label: 'Pickup Location', value: s.originCity ? `${s.originCity} — ${s.routeOrLocation}` : s.routeOrLocation },
      { label: 'Drop Location', value: s.destinationCity || s.routeOrLocation },
      {
        label: 'Pickup Date & Time',
        value: `${ticket.travelDate}${ticket.pickupTime ? ` at ${ticket.pickupTime}` : ''}`,
      },
      { label: 'Distance & Timing', value: distanceEta || s.scheduleOrMeta },
      {
        label: 'Passengers & Capacity',
        value: `${ticket.passengerCount} Passenger(s)${s.capacity ? ` (Vehicle capacity: up to ${s.capacity})` : ''}`,
      },
    ];
  }

  if (s.category === 'bike') {
    const rentalPeriod = ticket.rentalEndDate
      ? `${ticket.travelDate} to ${ticket.rentalEndDate}`
      : ticket.travelDate;
    return [
      { label: 'Rental Provider', value: s.provider },
      { label: 'Vehicle & Category', value: `${s.title} (${s.bikeCategory || s.subType})` },
      { label: 'Pickup Hub', value: s.routeOrLocation },
      { label: 'Rental Period / Start', value: `${rentalPeriod} · ${s.scheduleOrMeta}` },
      {
        label: 'Helmet & Gear Note',
        value:
          s.helmetIncluded === undefined
            ? s.scheduleOrMeta
            : s.helmetIncluded
              ? 'Helmets included as listed in demo package'
              : 'Helmet not included (bring own or rent at hub)',
      },
      { label: 'Booking Details', value: `${ticket.passengerCount} Rider(s) · Demo Self-Drive Pass` },
    ];
  }

  if (s.category === 'flight') {
    const schedule =
      s.departureTime && s.arrivalTime
        ? `${s.departureTime} → ${s.arrivalTime}${s.durationLabel ? ` (${s.durationLabel})` : ''}`
        : s.scheduleOrMeta;
    return [
      { label: 'Airline (Demo)', value: s.provider },
      { label: 'Flight & Route', value: `${s.title} · ${s.routeOrLocation}` },
      { label: 'Travel Date', value: ticket.travelDate },
      { label: 'Flight Schedule', value: schedule },
      { label: 'Service Type', value: `${s.subType} · ${ticket.passengerCount} Traveller(s)` },
      { label: 'PNR / Boarding Note', value: 'Simulated TripFlex Reference Only (No live airline PNR)' },
    ];
  }

  if (s.category === 'stay') {
    return [
      { label: 'Property', value: s.title },
      { label: 'Host / Collective', value: s.provider },
      { label: 'Location', value: s.routeOrLocation },
      { label: 'Check-In Date', value: ticket.travelDate },
      {
        label: 'Stay Period / Notes',
        value: ticket.rentalEndDate
          ? `Check-out ${ticket.rentalEndDate} · ${s.scheduleOrMeta}`
          : `${s.subType} · ${s.scheduleOrMeta}`,
      },
      { label: 'Guest Reservation', value: `${ticket.passengerCount} Guest(s) · Demo Stay Voucher` },
    ];
  }

  return [
    { label: 'Organizer', value: s.provider },
    { label: 'Experience', value: `${s.title} (${s.subType})` },
    { label: 'Location', value: s.routeOrLocation },
    { label: 'Scheduled Date', value: ticket.travelDate },
    { label: 'Session Details', value: s.scheduleOrMeta },
    { label: 'Participants', value: `${ticket.passengerCount} Guest(s)` },
  ];
}

export async function buildTicketPdfDocument(ticket: ETicketRecord): Promise<jsPDF> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Warm ivory page canvas
  doc.setFillColor(248, 247, 242);
  doc.rect(0, 0, pageWidth, 297, 'F');

  // Forest green voucher header
  doc.setFillColor(23, 61, 50);
  doc.roundedRect(margin, 12, contentWidth, 30, 3, 3, 'F');

  doc.setTextColor(248, 247, 242);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('TRIPFLEX', margin + 7, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(233, 221, 200);
  doc.text('Every Journey, Connected. · E-Ticket & Booking Voucher', margin + 7, 32);

  // Confirmed badge on right of header
  doc.setFillColor(40, 122, 90);
  doc.roundedRect(pageWidth - margin - 47, 19, 41, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('CONFIRMED · DEMO', pageWidth - margin - 26.5, 25.5, { align: 'center' });

  // Mandatory demo warning banner
  let y = 47;
  doc.setFillColor(252, 236, 232);
  doc.setDrawColor(224, 109, 83);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, 14, 2, 2, 'FD');
  doc.setTextColor(180, 62, 38);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('DEMO BOOKING — NOT VALID FOR ACTUAL TRAVEL', margin + 5, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 45, 38);
  doc.text(
    'Academic demonstration voucher issued after simulated payment. Do not present for real boarding or hotel check-in.',
    margin + 5,
    y + 11
  );

  // Booking Reference & Voucher Summary Strip
  y = 66;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(214, 222, 215);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, y, contentWidth, 28, 2.5, 2.5, 'FD');

  doc.setTextColor(40, 122, 90);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(CATEGORY_VOUCHER_LABEL[ticket.service.category].toUpperCase(), margin + 6, y + 7);

  doc.setTextColor(23, 61, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(ticket.bookingReference, margin + 6, y + 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(70, 82, 76);
  doc.text(`Issued: ${ticket.issuedAt}`, margin + 6, y + 22);

  const rightMetaX = margin + contentWidth * 0.56;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(23, 61, 50);
  doc.text('Travel Date:', rightMetaX, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.text(ticket.travelDate, rightMetaX + 24, y + 8);

  doc.setFont('helvetica', 'bold');
  doc.text('Payment Mode:', rightMetaX, y + 15);
  doc.setFont('helvetica', 'normal');
  doc.text(`${ticket.paymentMethod.toUpperCase()} Demo`, rightMetaX + 24, y + 15);

  if (ticket.tripName) {
    doc.setFont('helvetica', 'bold');
    doc.text('Synced Trip:', rightMetaX, y + 22);
    doc.setFont('helvetica', 'normal');
    const tripLabel = doc.splitTextToSize(ticket.tripName, 50)[0] || ticket.tripName;
    doc.text(tripLabel, rightMetaX + 24, y + 22);
  }

  // Service-Specific Information Card
  y = 100;
  const rows = getServiceSpecificRows(ticket);
  const colWidth = (contentWidth - 18) / 2;
  const rowPairs: Array<[TicketFieldRow, TicketFieldRow | null]> = [];
  for (let i = 0; i < rows.length; i += 2) {
    rowPairs.push([rows[i], rows[i + 1] || null]);
  }

  // Measure height dynamically to avoid clipping
  let gridHeight = 14;
  const preparedPairs = rowPairs.map(([left, right]) => {
    const leftLines = doc.splitTextToSize(left.value, colWidth);
    const rightLines = right ? doc.splitTextToSize(right.value, colWidth) : [];
    const maxLines = Math.max(leftLines.length, rightLines.length, 1);
    const blockH = 5.5 + maxLines * 4.4 + 3;
    gridHeight += blockH;
    return { left, leftLines, right, rightLines, blockH };
  });

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(214, 222, 215);
  doc.roundedRect(margin, y, contentWidth, gridHeight + 3, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 61, 50);
  doc.text('Service & Travel Details', margin + 6, y + 8.5);
  doc.setDrawColor(231, 238, 231);
  doc.line(margin + 6, y + 11.5, pageWidth - margin - 6, y + 11.5);

  let rowY = y + 17;
  preparedPairs.forEach((pair) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(95, 110, 102);
    doc.text(pair.left.label.toUpperCase(), margin + 6, rowY);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(32, 40, 36);
    doc.text(pair.leftLines, margin + 6, rowY + 4.5);

    if (pair.right) {
      const rightX = margin + 12 + colWidth;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(95, 110, 102);
      doc.text(pair.right.label.toUpperCase(), rightX, rowY);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(32, 40, 36);
      doc.text(pair.rightLines, rightX, rowY + 4.5);
    }

    rowY += pair.blockH;
  });

  // Lower Section: Traveller + Fare Breakdown (Left) and QR Code (Right)
  const lowerY = y + gridHeight + 9;
  const leftCardW = 122;
  const rightCardW = contentWidth - leftCardW - 5;
  const lowerH = 68;

  // Traveller & Fare Card
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(214, 222, 215);
  doc.roundedRect(margin, lowerY, leftCardW, lowerH, 2.5, 2.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(23, 61, 50);
  doc.text('Traveller & Fare Summary', margin + 6, lowerY + 8.5);
  doc.setDrawColor(231, 238, 231);
  doc.line(margin + 6, lowerY + 11.5, margin + leftCardW - 6, lowerY + 11.5);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(95, 110, 102);
  doc.text('Lead Traveller:', margin + 6, lowerY + 18);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(32, 40, 36);
  doc.text(`${ticket.travellerName} (${ticket.passengerCount} pax)`, margin + 35, lowerY + 18);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(95, 110, 102);
  doc.text('Email:', margin + 6, lowerY + 24);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(32, 40, 36);
  const emailStr = doc.splitTextToSize(ticket.travellerEmail, 78)[0] || ticket.travellerEmail;
  doc.text(emailStr, margin + 35, lowerY + 24);

  if (ticket.travellerPhone) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(95, 110, 102);
    doc.text('Contact:', margin + 6, lowerY + 30);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(32, 40, 36);
    doc.text(ticket.travellerPhone, margin + 35, lowerY + 30);
  }

  // Fare lines
  const fareTop = lowerY + 38;
  doc.setDrawColor(231, 238, 231);
  doc.line(margin + 6, fareTop - 3, margin + leftCardW - 6, fareTop - 3);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(70, 82, 76);
  doc.text('Base Demo Service Fare', margin + 6, fareTop + 2);
  doc.text(formatPdfINR(ticket.fareBase), margin + leftCardW - 6, fareTop + 2, { align: 'right' });

  doc.text('Demo Convenience Fee', margin + 6, fareTop + 8);
  doc.text(formatPdfINR(ticket.demoConvenienceFee), margin + leftCardW - 6, fareTop + 8, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(23, 61, 50);
  doc.text('Total Paid (Simulated)', margin + 6, fareTop + 17);
  doc.text(formatPdfINR(ticket.totalAmount), margin + leftCardW - 6, fareTop + 17, { align: 'right' });

  doc.setFontSize(8);
  doc.setTextColor(40, 122, 90);
  doc.text(
    `Payment Status: ${ticket.paymentStatus} (${ticket.paymentMethod.toUpperCase()} Demo)`,
    margin + 6,
    fareTop + 24
  );

  // QR Verification Card
  const qrBoxX = margin + leftCardW + 5;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(214, 222, 215);
  doc.roundedRect(qrBoxX, lowerY, rightCardW, lowerH, 2.5, 2.5, 'FD');

  const qrDataUrl = await generateDemoQrDataUrl(ticket);
  const qrSize = 40;
  const qrImgX = qrBoxX + (rightCardW - qrSize) / 2;
  doc.addImage(qrDataUrl, 'PNG', qrImgX, lowerY + 6, qrSize, qrSize);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(23, 61, 50);
  doc.text(ticket.bookingReference, qrBoxX + rightCardW / 2, lowerY + 53, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(95, 110, 102);
  doc.text('Demo Verification QR', qrBoxX + rightCardW / 2, lowerY + 59, { align: 'center' });
  doc.text('Not valid for actual travel', qrBoxX + rightCardW / 2, lowerY + 63.5, { align: 'center' });

  // Footer
  doc.setDrawColor(214, 222, 215);
  doc.line(margin, 275, pageWidth - margin, 275);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(95, 110, 102);
  doc.text(
    'TripFlex — Every Journey, Connected. · Generated locally for educational demonstration.',
    margin,
    281
  );
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(180, 62, 38);
  doc.text('DEMO BOOKING', pageWidth - margin, 281, { align: 'right' });

  return doc;
}

export async function downloadTicketAsPdf(ticket: ETicketRecord): Promise<void> {
  const doc = await buildTicketPdfDocument(ticket);
  doc.save(`TripFlex-Ticket-${ticket.bookingReference}.pdf`);
}
