import React, { useEffect, useState } from 'react';
import { Mountain, Landmark, Compass } from 'lucide-react';
import { loadMediaBlob } from '@/src/services/mediaStorage';

interface DestinationVisualProps {
  src: string;
  alt: string;
  className?: string;
}

const AP_SCENE_PALETTES: Record<
  string,
  { skyTop: string; skyBot: string; back: string; mid: string; front: string; accent: string; label: string; motif: 'mountain' | 'canyon' | 'cave' | 'coast' | 'river' | 'temple' }
> = {
  'araku-valley': {
    skyTop: '#E9DDC8',
    skyBot: '#E7EEE7',
    back: '#5C8D76',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Eastern Ghats · Araku Valley',
    motif: 'mountain',
  },
  lambasingi: {
    skyTop: '#D9E4E0',
    skyBot: '#F8F7F2',
    back: '#7FA395',
    mid: '#3F6E5B',
    front: '#173D32',
    accent: '#F8F7F2',
    label: 'Misty Ridge · Lambasingi',
    motif: 'mountain',
  },
  visakhapatnam: {
    skyTop: '#E9DDC8',
    skyBot: '#DCEBE6',
    back: '#287A5A',
    mid: '#1E5B49',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Bay of Bengal · Visakhapatnam',
    motif: 'coast',
  },
  'borra-caves': {
    skyTop: '#24302B',
    skyBot: '#173D32',
    back: '#34473F',
    mid: '#202824',
    front: '#141B18',
    accent: '#E9DDC8',
    label: 'Limestone Caverns · Borra Caves',
    motif: 'cave',
  },
  vijayawada: {
    skyTop: '#E9DDC8',
    skyBot: '#F4EFE4',
    back: '#6A8F7D',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Krishna River · Vijayawada',
    motif: 'river',
  },
  amaravati: {
    skyTop: '#F3E8D3',
    skyBot: '#F8F7F2',
    back: '#C9B38C',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Satavahana Stupa · Amaravati',
    motif: 'temple',
  },
  rajahmundry: {
    skyTop: '#E9DDC8',
    skyBot: '#E7EEE7',
    back: '#4E7D68',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Godavari Bridge · Rajahmundry',
    motif: 'river',
  },
  papikondalu: {
    skyTop: '#DCE7DF',
    skyBot: '#E7EEE7',
    back: '#3B6F5A',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E9DDC8',
    label: 'Godavari Gorge · Papikondalu',
    motif: 'river',
  },
  maredumilli: {
    skyTop: '#D9E8DE',
    skyBot: '#E7EEE7',
    back: '#2E6A52',
    mid: '#20523E',
    front: '#173D32',
    accent: '#E9DDC8',
    label: 'Bamboo Forests · Maredumilli',
    motif: 'mountain',
  },
  konaseema: {
    skyTop: '#F2E7D3',
    skyBot: '#E7EEE7',
    back: '#3C7E63',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Delta Backwaters · Konaseema',
    motif: 'coast',
  },
  gandikota: {
    skyTop: '#F3DFC8',
    skyBot: '#E9DDC8',
    back: '#B86248',
    mid: '#8C4330',
    front: '#4D261D',
    accent: '#287A5A',
    label: 'Penna Gorge · Gandikota',
    motif: 'canyon',
  },
  'belum-caves': {
    skyTop: '#262422',
    skyBot: '#1A2420',
    back: '#3E3A35',
    mid: '#272926',
    front: '#151917',
    accent: '#E9DDC8',
    label: 'Subterranean Hall · Belum Caves',
    motif: 'cave',
  },
  'horsley-hills': {
    skyTop: '#E9DDC8',
    skyBot: '#E7EEE7',
    back: '#5B8872',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Eucalyptus Ridge · Horsley Hills',
    motif: 'mountain',
  },
  tirupati: {
    skyTop: '#F5E7CE',
    skyBot: '#E7EEE7',
    back: '#648374',
    mid: '#287A5A',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Seshachalam Hills · Tirupati',
    motif: 'temple',
  },
  lepakshi: {
    skyTop: '#EFE1CA',
    skyBot: '#F8F7F2',
    back: '#8B7963',
    mid: '#4C5A52',
    front: '#173D32',
    accent: '#E06D53',
    label: 'Vijayanagara Stone · Lepakshi',
    motif: 'temple',
  },
};

function ScenicIllustration({ type, alt }: { type: string; alt: string }) {
  if (type.startsWith('scenic:ap:')) {
    const slug = type.replace('scenic:ap:', '');
    const p = AP_SCENE_PALETTES[slug] || AP_SCENE_PALETTES['araku-valley'];
    const gradId = `apGrad-${slug}`;
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full relative overflow-hidden"
      >
        <svg viewBox="0 0 600 400" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={p.skyTop} />
              <stop offset="100%" stopColor={p.skyBot} />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill={`url(#${gradId})`} />

          {p.motif === 'canyon' && (
            <>
              <circle cx="465" cy="90" r="36" fill="#F8F7F2" opacity="0.8" />
              <path d="M0 155 L170 155 L245 310 L0 310 Z" fill={p.mid} />
              <path d="M600 140 L405 140 L330 315 L600 315 Z" fill={p.back} />
              <path d="M0 230 L130 230 L235 400 L0 400 Z" fill={p.front} />
              <path d="M600 220 L445 220 L355 400 L600 400 Z" fill={p.front} />
              <path d="M235 400 Q290 320 330 310 L360 400 Z" fill={p.accent} opacity="0.85" />
            </>
          )}

          {p.motif === 'cave' && (
            <>
              <ellipse cx="300" cy="85" rx="70" ry="26" fill={p.accent} opacity="0.28" />
              <path d="M0 0 L600 0 L600 130 L520 75 L460 145 L385 65 L310 130 L240 55 L155 150 L70 70 L0 120 Z" fill={p.front} />
              <path d="M0 400 L0 260 Q140 215 280 285 T600 245 L600 400 Z" fill={p.mid} />
              <path d="M170 300 L195 210 L220 300 Z" fill={p.back} />
              <path d="M405 320 L430 225 L455 320 Z" fill={p.back} />
            </>
          )}

          {p.motif === 'coast' && (
            <>
              <circle cx="445" cy="95" r="34" fill="#F8F7F2" opacity="0.85" />
              <path d="M0 205 Q140 165 290 210 L290 265 L0 265 Z" fill={p.back} />
              <rect x="0" y="250" width="600" height="150" fill={p.mid} opacity="0.8" />
              <path d="M0 305 Q175 270 365 325 T600 300 L600 400 L0 400 Z" fill={p.front} />
              <path d="M45 290 Q120 278 210 292" stroke="#F8F7F2" strokeWidth="3" fill="none" opacity="0.65" />
            </>
          )}

          {p.motif === 'river' && (
            <>
              <circle cx="145" cy="95" r="32" fill="#F8F7F2" opacity="0.85" />
              <path d="M0 215 Q160 135 310 195 T600 175 L600 285 L0 285 Z" fill={p.back} />
              <rect x="0" y="275" width="600" height="125" fill={p.mid} opacity="0.85" />
              <path d="M0 330 Q180 295 360 335 T600 320 L600 400 L0 400 Z" fill={p.front} />
              {/* Arched Bridge / Boat Accent */}
              <path d="M120 275 Q200 225 280 275 Q360 225 440 275" stroke={p.accent} strokeWidth="5" fill="none" />
            </>
          )}

          {p.motif === 'temple' && (
            <>
              <circle cx="470" cy="92" r="34" fill={p.accent} opacity="0.25" />
              <path d="M0 265 Q180 210 360 255 T600 245 L600 400 L0 400 Z" fill={p.back} opacity="0.45" />
              <rect x="245" y="155" width="110" height="170" fill={p.front} />
              <polygon points="235,155 300,95 365,155" fill={p.mid} />
              <rect x="175" y="210" width="250" height="115" fill={p.front} opacity="0.92" />
              <path d="M272 325 L272 250 Q300 222 328 250 L328 325 Z" fill={p.skyBot} />
              <rect x="0" y="325" width="600" height="75" fill={p.front} />
            </>
          )}

          {p.motif === 'mountain' && (
            <>
              <circle cx="455" cy="90" r="34" fill="#F8F7F2" opacity="0.85" />
              <path d="M0 245 Q135 160 285 215 T600 185 L600 400 L0 400 Z" fill={p.back} opacity="0.65" />
              <path d="M0 285 Q185 210 365 260 T600 235 L600 400 L0 400 Z" fill={p.mid} />
              <path d="M0 330 Q225 285 435 315 T600 295 L600 400 L0 400 Z" fill={p.front} />
            </>
          )}
        </svg>
        <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#F8F7F2]/92 tracking-wide">
          {p.label}
        </span>
      </div>
    );
  }

  if (type === 'scenic:ooty') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#D7E4DD] via-[#E7EEE7] to-[#287A5A]/30 flex items-end justify-center"
      >
        <svg viewBox="0 0 600 400" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ootySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9DDC8" />
              <stop offset="60%" stopColor="#E7EEE7" />
              <stop offset="100%" stopColor="#C8DBD0" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#ootySky)" />
          <circle cx="455" cy="95" r="36" fill="#F8F7F2" opacity="0.85" />
          <path d="M0 245 Q130 165 270 215 T600 190 L600 400 L0 400 Z" fill="#287A5A" opacity="0.35" />
          <path d="M0 280 Q170 210 340 255 T600 240 L600 400 L0 400 Z" fill="#173D32" opacity="0.65" />
          <path d="M0 325 Q220 275 430 310 T600 295 L600 400 L0 400 Z" fill="#173D32" />
          <path d="M90 315 L510 315 L510 340 L90 340 Z" fill="#E9DDC8" opacity="0.7" />
          <rect x="155" y="301" width="52" height="14" rx="2" fill="#E06D53" />
          <rect x="215" y="301" width="44" height="14" rx="2" fill="#202824" />
          <rect x="267" y="301" width="44" height="14" rx="2" fill="#202824" />
        </svg>
        <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#F8F7F2]/90 tracking-wide">
          Nilgiri Hills · Ooty
        </span>
      </div>
    );
  }

  if (type === 'scenic:hyderabad') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#E9DDC8] via-[#F2E9D8] to-[#173D32]/20"
      >
        <svg viewBox="0 0 600 400" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="hydSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E9DDC8" />
              <stop offset="70%" stopColor="#F8F7F2" />
              <stop offset="100%" stopColor="#D9C6A8" />
            </linearGradient>
          </defs>
          <rect width="600" height="400" fill="url(#hydSky)" />
          <circle cx="150" cy="110" r="42" fill="#E06D53" opacity="0.22" />
          <rect x="195" y="135" width="24" height="190" fill="#173D32" opacity="0.88" />
          <rect x="381" y="135" width="24" height="190" fill="#173D32" opacity="0.88" />
          <circle cx="207" cy="130" r="14" fill="#173D32" opacity="0.88" />
          <circle cx="393" cy="130" r="14" fill="#173D32" opacity="0.88" />
          <rect x="219" y="185" width="162" height="140" fill="#173D32" opacity="0.92" />
          <path d="M262 325 L262 248 Q300 205 338 248 L338 325 Z" fill="#F8F7F2" opacity="0.92" />
          <rect x="0" y="325" width="600" height="75" fill="#173D32" />
        </svg>
        <span className="absolute bottom-3 left-3 text-[11px] font-medium text-[#F8F7F2]/90 tracking-wide">
          Deccani Heritage · Hyderabad
        </span>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full bg-gradient-to-br from-[#E7EEE7] via-[#F8F7F2] to-[#E9DDC8] flex flex-col items-center justify-center p-6 text-center text-[#173D32]"
    >
      {type.includes('heritage') ? (
        <Landmark className="w-7 h-7 mb-2 opacity-70" />
      ) : type.includes('mountain') ? (
        <Mountain className="w-7 h-7 mb-2 opacity-70" />
      ) : (
        <Compass className="w-7 h-7 mb-2 opacity-70" />
      )}
      <span className="text-xs font-medium text-[#202824]/80 line-clamp-2">{alt}</span>
    </div>
  );
}

export function DestinationVisual({ src, alt, className = '' }: DestinationVisualProps) {
  const [failed, setFailed] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    setFailed(false);
    if (src?.startsWith('idb://')) {
      const key = src.slice(6);
      let active = true;
      loadMediaBlob(key).then((blobUrl) => {
        if (active && blobUrl) {
          setResolvedSrc(blobUrl);
        }
      });
      return () => {
        active = false;
      };
    }
    setResolvedSrc(src);
  }, [src]);

  if (!resolvedSrc || resolvedSrc.startsWith('scenic:') || resolvedSrc.startsWith('idb://') || failed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <ScenicIllustration type={resolvedSrc || 'scenic:default'} alt={alt} />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
