import React from 'react';

interface AmbientMetaballsProps {
  className?: string;
  speed?: number;
}

export const AmbientMetaballs: React.FC<AmbientMetaballsProps> = ({ className = '' }) => {
  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* GPU-Accelerated Composite Blobs with CSS Blur (Zero Main-Thread CPU Overhead) */}
      <div
        className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-terracotta-200/25 blur-3xl animate-pulse"
        style={{ animationDuration: '8s' }}
      />
      <div
        className="absolute top-[40%] right-[-5%] w-[600px] h-[600px] rounded-full bg-ochre-100/40 blur-3xl animate-pulse"
        style={{ animationDuration: '12s', animationDelay: '2s' }}
      />
      <div
        className="absolute bottom-[-10%] left-[20%] w-[550px] h-[550px] rounded-full bg-emerald-100/20 blur-3xl animate-pulse"
        style={{ animationDuration: '10s', animationDelay: '4s' }}
      />
    </div>
  );
};
