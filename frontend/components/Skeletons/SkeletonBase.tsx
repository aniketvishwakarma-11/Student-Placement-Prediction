import React from 'react';

interface SkeletonBaseProps {
  className?: string;
  animation?: 'pulse' | 'shimmer' | 'wave';
  children?: React.ReactNode;
}

/**
 * Base skeleton component with configurable animation styles.
 * Use this for custom skeleton shapes or wrap it in specialized skeleton components.
 * 
 * @param animation - Animation type: 'pulse' (default fade in/out), 'shimmer' (wave effect), 'wave' (rolling effect)
 * @param className - Additional Tailwind classes for shape/size
 */
export const SkeletonBase: React.FC<SkeletonBaseProps> = ({
  className = 'h-12 w-full',
  animation = 'pulse',
  children,
}) => {
  const baseClasses = 'rounded-md bg-slate-200 dark:bg-slate-700';

  const animationClasses = {
    pulse: 'animate-pulse',
    shimmer: 'animate-shimmer',
    wave: 'animate-wave',
  };

  const combinedClasses = `${baseClasses} ${animationClasses[animation]} ${className}`;

  return children ? (
    <div className={combinedClasses}>{children}</div>
  ) : (
    <div className={combinedClasses} />
  );
};

export default SkeletonBase;
