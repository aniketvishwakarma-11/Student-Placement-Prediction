import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonCardProps {
  animation?: 'pulse' | 'shimmer' | 'wave';
  count?: number;
}

/**
 * Skeleton card component for predicting card-like content layouts.
 * Displays multiple lines of text with an optional header section.
 * 
 * @param animation - Animation type (default: 'pulse')
 * @param count - Number of skeleton cards to display (default: 1)
 */
export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  animation = 'pulse',
  count = 1,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-3"
        >
          {/* Header line (wider) */}
          <SkeletonBase animation={animation} className="h-4 w-3/4" />

          {/* Content lines */}
          <div className="space-y-2">
            <SkeletonBase animation={animation} className="h-3 w-full" />
            <SkeletonBase animation={animation} className="h-3 w-5/6" />
            <SkeletonBase animation={animation} className="h-3 w-4/5" />
          </div>

          {/* Footer line (shorter) */}
          <div className="pt-2">
            <SkeletonBase animation={animation} className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </>
  );
};

export default SkeletonCard;
