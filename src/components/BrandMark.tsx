import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false }) => {
  const size = compact ? '42px' : '72px';
  const fontSize = compact ? '23px' : '40px';
  const borderRadius = compact ? '14px' : '24px';

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius,
        backgroundColor: '#FFFFFF',
        boxShadow: compact ? '0 2px 8px rgba(0, 0, 0, 0.12)' : '0 8px 24px rgba(0, 0, 0, 0.2)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontWeight: 900,
        color: '#6D35D5',
        fontSize,
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      B
    </div>
  );
};
