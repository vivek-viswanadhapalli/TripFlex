import React from 'react';

type LogoVariant =
  | 'full-light'
  | 'horizontal-white'
  | 'horizontal-dark'
  | 'lettermark-badge'
  | 'lettermark-white';

interface BrandLogoProps {
  variant?: LogoVariant;
  className?: string;
  alt?: string;
}

const LOGO_ASSETS: Record<LogoVariant, string> = {
  'full-light': '/assets/brand/tripflex-full-light.png',
  'horizontal-white': '/assets/brand/tripflex-horizontal-white.png',
  'horizontal-dark': '/assets/brand/tripflex-horizontal-dark.png',
  'lettermark-badge': '/assets/brand/tripflex-lettermark-badge.png',
  'lettermark-white': '/assets/brand/tripflex-lettermark-white.png',
};

export function BrandLogo({
  variant = 'horizontal-white',
  className = 'h-7 w-auto',
  alt = 'TripFlex — Discover. Plan. Experience. Remember.',
}: BrandLogoProps) {
  return (
    <img
      src={LOGO_ASSETS[variant]}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}
