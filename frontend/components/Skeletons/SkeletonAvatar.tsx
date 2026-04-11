import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  animation?: 'pulse' | 'shimmer' | 'wave';
  withText?: boolean;
}

/**
 * Skeleton avatar component for user avatar placeholders.
 * Displays a circular avatar with optional text underneath.
 * 
 * @param size - Size variant: 'sm' (h-8), 'md' (h-10), 'lg' (h-12)
 * @param animation - Animation type (default: 'pulse')
 * @param withText - Show text placeholder below avatar (default: false)
 */
export const SkeletonAvatar: React.FC<SkeletonAvatarProps> = ({
  size = 'md',
  animation = 'pulse',
  withText = false,
}) => {
  const sizeMap = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <SkeletonBase
        animation={animation}
        className={`${sizeMap[size]} rounded-full`}
      />
      {withText && (
        <>
          <SkeletonBase animation={animation} className="h-3 w-24" />
          <SkeletonBase animation={animation} className="h-2 w-20" />
        </>
      )}
    </div>
  );
};

export default SkeletonAvatar;
