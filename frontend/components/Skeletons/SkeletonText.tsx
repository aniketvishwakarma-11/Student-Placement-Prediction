import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonTextProps {
  lines?: number;
  animation?: 'pulse' | 'shimmer' | 'wave';
  className?: string;
}

/**
 * Skeleton text component for text content placeholders.
 * Displays multiple lines with varying widths to simulate realistic text blocks.
 * 
 * @param lines - Number of text lines (default: 3)
 * @param animation - Animation type (default: 'pulse')
 * @param className - Additional container classes (default: 'space-y-2')
 */
export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  animation = 'pulse',
  className = 'space-y-2',
}) => {
  const widths = ['w-full', 'w-full', 'w-5/6', 'w-4/5', 'w-3/4'];

  return (
    <div className={className}>
      {Array.from({ length: lines }).map((_, index) => (
        <SkeletonBase
          key={`text-${index}`}
          animation={animation}
          className={`h-4 ${widths[index % widths.length]}`}
        />
      ))}
    </div>
  );
};

export default SkeletonText;
