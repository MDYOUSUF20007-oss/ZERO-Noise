import React from 'react';

interface ZeroTubeFeedSkeletonProps {
  count?: number;
}

export const ZeroTubeFeedSkeleton: React.FC<ZeroTubeFeedSkeletonProps> = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-busy="true" aria-label="Loading lectures">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="w-full rounded-2xl overflow-hidden liquid-glass flex flex-col animate-pulse"
        >
          <div
            className="w-full aspect-video"
            style={{ backgroundColor: 'var(--bg-input)' }}
          />
          <div className="p-3 flex items-start gap-2.5">
            <div
              className="w-8 h-8 rounded-full shrink-0"
              style={{ backgroundColor: 'var(--bg-input)' }}
            />
            <div className="flex-1 space-y-2 py-0.5">
              <div
                className="h-3.5 rounded-md w-5/6"
                style={{ backgroundColor: 'var(--bg-input)' }}
              />
              <div
                className="h-2.5 rounded-md w-1/2"
                style={{ backgroundColor: 'var(--bg-input)' }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
