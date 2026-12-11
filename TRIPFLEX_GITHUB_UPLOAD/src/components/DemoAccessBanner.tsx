import React from 'react';
import { ShieldCheck, Ticket, UserCheck, UserX } from 'lucide-react';
import { useTripFlex } from '@/src/context/TripFlexContext';

interface DemoAccessBannerProps {
  onOpenJoinModal?: () => void;
}

export function DemoAccessBanner({ onOpenJoinModal }: DemoAccessBannerProps) {
  const { store, switchDemoPersona } = useTripFlex();
  const activeEmail = store.user.email.toLowerCase();

  const currentPersona: 'host' | 'member' | 'guest' = activeEmail.includes('aarav')
    ? 'host'
    : activeEmail.includes('sneha')
      ? 'member'
      : 'guest';

  return (
    <div className="bg-[#E7EEE7]/70 border border-[#173D32]/12 rounded-xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-xs text-[#173D32]">
        <ShieldCheck className="w-4 h-4 text-[#287A5A] shrink-0" />
        <span>
          <strong className="font-semibold">Demo Access Role:</strong> Viewing as{' '}
          <strong className="font-semibold">{store.user.name}</strong>{' '}
          <span className="text-[#202824]/70">
            ({currentPersona === 'host'
              ? 'Host / Admin on seeded trips'
              : currentPersona === 'member'
                ? 'Approved Member'
                : 'Non-Member — private rooms locked'}
            )
          </span>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => switchDemoPersona('host')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            currentPersona === 'host'
              ? 'bg-[#173D32] text-[#F8F7F2]'
              : 'bg-white text-[#173D32] border border-[#173D32]/15 hover:bg-[#F8F7F2]'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          <span>Host (Aarav)</span>
        </button>
        <button
          type="button"
          onClick={() => switchDemoPersona('member')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            currentPersona === 'member'
              ? 'bg-[#287A5A] text-white'
              : 'bg-white text-[#173D32] border border-[#173D32]/15 hover:bg-[#F8F7F2]'
          }`}
        >
          <UserCheck className="w-3 h-3" />
          <span>Member (Sneha)</span>
        </button>
        <button
          type="button"
          onClick={() => switchDemoPersona('guest')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
            currentPersona === 'guest'
              ? 'bg-[#E06D53] text-white'
              : 'bg-white text-[#173D32] border border-[#173D32]/15 hover:bg-[#F8F7F2]'
          }`}
        >
          <UserX className="w-3 h-3" />
          <span>Non-Member (Guest)</span>
        </button>

        {onOpenJoinModal && (
          <button
            type="button"
            onClick={onOpenJoinModal}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#E9DDC8] hover:bg-[#dfd0b6] text-[#173D32] cursor-pointer ml-1"
          >
            <Ticket className="w-3 h-3 text-[#E06D53]" />
            <span>Join with Code</span>
          </button>
        )}
      </div>
    </div>
  );
}
