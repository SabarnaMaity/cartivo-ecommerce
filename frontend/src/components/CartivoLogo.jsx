import React from 'react';

export const CartivoIcon = ({ size = 36, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    fill="none"
    className={`cartivo-logo-icon ${className}`.trim()}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cartivoMarkGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fb923c" />
        <stop offset="55%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#ea580c" />
      </linearGradient>
      <linearGradient id="cartivoMarkShine" x1="12" y1="8" x2="52" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#cartivoMarkGrad)" />
    <rect x="4" y="4" width="56" height="28" rx="14" fill="url(#cartivoMarkShine)" />
    <path
      d="M14.5 18H19.5L23.4 36.2C23.9 38.4 25.8 40 28.1 40H44.6C46.8 40 48.7 38.5 49.3 36.4L52 25.2C52.3 23.9 51.3 22.6 49.9 22.6H26.4"
      stroke="#ffffff"
      strokeWidth="4.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M31 29.8H43.5"
      stroke="#fff7ed"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeOpacity="0.92"
    />
    <circle cx="27.5" cy="47.8" r="3.4" fill="#ffffff" />
    <circle cx="44.2" cy="47.8" r="3.4" fill="#ffffff" />
  </svg>
);

const CartivoLogo = ({
  size = 36,
  showText = true,
  showTagline = false,
  textSize = '1.45rem',
  className = ''
}) => {
  return (
    <span className={`cartivo-logo ${className}`.trim()}>
      <CartivoIcon size={size} />
      {showText && (
        <span className="cartivo-logo-copy">
          <span className="cartivo-logo-wordmark" style={{ fontSize: textSize }}>
            Cartivo<span className="cartivo-logo-dot">.</span>
          </span>
          {showTagline && (
            <span className="cartivo-logo-tagline">
              Everything You Love, Just a Click Away.
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export default CartivoLogo;
