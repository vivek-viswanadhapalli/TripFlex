import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Footer } from '@/src/components/Footer';
import { Navbar } from '@/src/components/Navbar';
import { useTripFlex } from '@/src/context/TripFlexContext';

interface SiteLayoutProps {
  children: React.ReactNode;
  showAnnouncement?: boolean;
  compactHeader?: boolean;
  compactFooter?: boolean;
}

export function SiteLayout({
  children,
  showAnnouncement = false,
  compactHeader = false,
  compactFooter = false,
}: SiteLayoutProps) {
  const { toast } = useTripFlex();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#202824]">
      <Navbar showAnnouncement={showAnnouncement} compact={compactHeader} />
      <main className="flex-1">{children}</main>
      <Footer compact={compactFooter} />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm bg-[#173D32] text-[#F8F7F2] px-4 py-3 rounded-xl shadow-lg border border-white/10 flex items-center gap-2.5 text-sm font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-[#E9DDC8] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
