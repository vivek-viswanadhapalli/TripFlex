import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Download, Loader2, Printer, Ticket, X } from 'lucide-react';
import { ETicketCard } from '@/src/components/ETicketCard';
import { useTripFlex } from '@/src/context/TripFlexContext';
import type { ETicketRecord } from '@/src/types/tripflex';
import { downloadTicketAsPdf } from '@/src/utils/ticketGenerator';

interface ETicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: ETicketRecord[];
  initialTicketId?: string;
}

export function ETicketModal({
  isOpen,
  onClose,
  tickets,
  initialTicketId,
}: ETicketModalProps) {
  const navigate = useNavigate();
  const { showToast } = useTripFlex();
  const [selectedId, setSelectedId] = useState<string>('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    if (!isOpen || tickets.length === 0) return;
    const match = initialTicketId
      ? tickets.find((t) => t.id === initialTicketId)
      : tickets[0];
    setSelectedId(match?.id || tickets[0].id);
  }, [isOpen, tickets, initialTicketId]);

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

  if (!isOpen || tickets.length === 0) return null;

  const activeTicket = tickets.find((t) => t.id === selectedId) || tickets[0];

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await downloadTicketAsPdf(activeTicket);
      showToast(`Downloaded PDF for ${activeTicket.bookingReference}`);
    } catch {
      showToast('Could not generate PDF — try Print Ticket as PDF fallback');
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
    if (activeTicket.tripId) {
      navigate(`/trips/${activeTicket.tripId}`);
    } else {
      navigate('/trips');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#202824]/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="bg-white max-w-4xl w-full rounded-2xl border border-[#173D32]/20 shadow-2xl overflow-hidden max-h-[94vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden when printing) */}
        <div className="no-print bg-[#F8F7F2] border-b border-[#173D32]/12 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#173D32]">
            <Ticket className="w-4 h-4 text-[#287A5A]" />
            <span>
              TripFlex E-Ticket Viewer ({tickets.length}{' '}
              {tickets.length === 1 ? 'Voucher' : 'Vouchers'})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloadingPdf}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E06D53] hover:bg-[#d15e45] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#173D32] hover:bg-[#287A5A] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Ticket</span>
            </button>

            <button
              type="button"
              onClick={handleReturnToTrips}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E7EEE7] hover:bg-[#d7e5d7] text-[#173D32] text-xs font-semibold cursor-pointer"
            >
              <span>Return to My Trips</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close e-ticket modal"
              className="w-8 h-8 rounded-lg hover:bg-[#173D32]/10 flex items-center justify-center text-[#173D32] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Multi-Ticket Switcher if multiple services */}
        {tickets.length > 1 && (
          <div className="no-print px-5 py-2.5 bg-white border-b border-[#173D32]/10 flex items-center gap-2 overflow-x-auto">
            {tickets.map((tk) => {
              const active = tk.id === activeTicket.id;
              return (
                <button
                  key={tk.id}
                  type="button"
                  onClick={() => setSelectedId(tk.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#173D32] text-white border-[#173D32]'
                      : 'bg-[#F8F7F2] text-[#173D32] border-[#173D32]/12 hover:bg-[#E7EEE7]'
                  }`}
                >
                  <span className="font-mono">{tk.bookingReference}</span> ·{' '}
                  <span className="uppercase">{tk.service.category}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable Ticket Preview */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-[#E7EEE7]/35">
          <ETicketCard ticket={activeTicket} printable />
        </div>
      </div>
    </div>
  );
}
