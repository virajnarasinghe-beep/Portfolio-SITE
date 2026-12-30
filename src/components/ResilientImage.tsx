import React, { useEffect, useState } from 'react';
import { Film } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  fallbackSrc?: string;
  alt: string;
  titleForFallback?: string;
  className?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  fallbackSrc,
  alt,
  titleForFallback,
  className = '',
}) => {
  const [activeSrc, setActiveSrc] = useState<string | undefined>(src || fallbackSrc);
  const [triedFallback, setTriedFallback] = useState(false);
  const [failed, setFailed] = useState(!src && !fallbackSrc);

  useEffect(() => {
    setActiveSrc(src || fallbackSrc);
    setTriedFallback(false);
    setFailed(!src && !fallbackSrc);
  }, [src, fallbackSrc]);

  const handleError = () => {
    if (!triedFallback && fallbackSrc && activeSrc !== fallbackSrc) {
      setTriedFallback(true);
      setActiveSrc(fallbackSrc);
      return;
    }
    setFailed(true);
  };

  if (failed || !activeSrc) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#16161A] via-[#0E0E11] to-[#1A1508] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 28% 24%, rgba(242, 183, 5, 0.28), transparent 55%)',
          }}
        />
        <Film className="relative mb-3 h-7 w-7 text-[#F2B705]/70" strokeWidth={1.5} />
        {titleForFallback && (
          <p className="relative max-w-[22ch] font-display text-sm font-medium text-zinc-300 line-clamp-2">
            {titleForFallback}
          </p>
        )}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      loading="lazy"
      className={className}
    />
  );
};
