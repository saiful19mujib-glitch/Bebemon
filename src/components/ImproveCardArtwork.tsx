import React from 'react';
import { IMPROVE_CARDS } from '../data/gameData';
import { ImproveCardId } from '../types/game';

interface ImproveCardArtworkProps {
  cardId: ImproveCardId;
  className?: string;
}

export const ImproveCardArtwork: React.FC<ImproveCardArtworkProps> = ({
  cardId,
  className = 'w-9 h-12 shrink-0',
}) => {
  const def = IMPROVE_CARDS[cardId];
  return (
    <svg
      viewBox="0 0 40 52"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={def.name}
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="48"
        rx="6"
        fill="#FFFDF8"
        stroke={def.accentColor}
        strokeWidth="2.2"
      />
      <rect
        x="5"
        y="5"
        width="30"
        height="42"
        rx="4"
        fill={def.secondaryColor}
        fillOpacity="0.45"
      />
      <rect
        x="7.5"
        y="37"
        width="25"
        height="7.5"
        rx="2"
        fill={def.accentColor}
      />
      {cardId === 'fusion_card' && (
        <>
          <circle cx="16.5" cy="21" r="6.2" stroke={def.accentColor} strokeWidth="2.2" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="23.5" cy="21" r="6.2" stroke={def.accentColor} strokeWidth="2.2" fill="#FFFFFF" fillOpacity="0.7" />
          <circle cx="20" cy="21" r="2.2" fill={def.accentColor} />
        </>
      )}
      {cardId === 'mega_card' && (
        <>
          <polygon
            points="20,11 29,21 20,31 11,21"
            fill="#FFFFFF"
            fillOpacity="0.85"
            stroke={def.accentColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 24V17.5L20 21.5L24.5 17.5V24"
            stroke={def.accentColor}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {cardId === 'hyper_card' && (
        <>
          <polygon
            points="20,10.5 23,17.5 30,20.5 23,23.5 20,30.5 17,23.5 10,20.5 17,17.5"
            fill="#FFFFFF"
            fillOpacity="0.85"
            stroke={def.accentColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="20.5" r="2.3" fill={def.accentColor} />
        </>
      )}
      <text
        x="20"
        y="42.4"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="5.6"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        10×
      </text>
    </svg>
  );
};
