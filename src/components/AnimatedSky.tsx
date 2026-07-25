import React from 'react';

interface AnimatedSkyProps {
  height?: string;
  showBirds?: boolean;
}

export const AnimatedSky: React.FC<AnimatedSkyProps> = ({ height = '330px', showBirds = true }) => {
  return (
    <div
      aria-hidden="true"
      aria-label="Animated Sky Background"
      style={{
        width: '100%',
        height,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #42108B 0%, #6D35D5 35%, #8D3ED0 65%, #FF2B9A 100%)',
      }}
    >
      {/* Cloud 1 */}
      <div
        aria-hidden="true"
        aria-label="Soft Cloud 1"
        style={{
          position: 'absolute',
          top: '25%',
          left: 0,
          width: '130px',
          height: '38px',
          background: 'rgba(255, 255, 255, 0.92)',
          borderRadius: '20px',
          filter: 'blur(1px)',
          animation: 'floatCloudFast 18s linear infinite',
        }}
      >
        <div style={{ position: 'absolute', top: '-14px', left: '20px', width: '48px', height: '48px', background: 'rgba(255, 255, 255, 0.92)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: '-22px', left: '50px', width: '56px', height: '56px', background: 'rgba(255, 255, 255, 0.92)', borderRadius: '50%' }} />
      </div>

      {/* Cloud 2 */}
      <div
        aria-hidden="true"
        aria-label="Soft Cloud 2"
        style={{
          position: 'absolute',
          top: '55%',
          left: 0,
          width: '90px',
          height: '28px',
          background: 'rgba(255, 255, 255, 0.72)',
          borderRadius: '15px',
          filter: 'blur(1px)',
          animation: 'floatCloudSlow 31s linear infinite',
          animationDelay: '-12s',
        }}
      >
        <div style={{ position: 'absolute', top: '-10px', left: '15px', width: '32px', height: '32px', background: 'rgba(255, 255, 255, 0.72)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', top: '-16px', left: '35px', width: '40px', height: '40px', background: 'rgba(255, 255, 255, 0.72)', borderRadius: '50%' }} />
      </div>

      {/* Birds */}
      {showBirds && (
        <div
          aria-hidden="true"
          aria-label="Flying Birds"
          style={{
            position: 'absolute',
            top: '20%',
            left: 0,
            animation: 'flyBirds 16s ease-in-out infinite',
            animationDelay: '-5s',
          }}
        >
          <svg width="60" height="30" viewBox="0 0 60 30" fill="none">
            <path d="M5 15 Q 15 5, 25 15 Q 35 5, 45 15" stroke="rgba(255,255,255,0.85)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M35 22 Q 41 15, 47 22 Q 53 15, 59 22" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
};
