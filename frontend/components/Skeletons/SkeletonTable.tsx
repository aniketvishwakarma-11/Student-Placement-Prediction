import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  animation?: 'pulse' | 'shimmer' | 'wave';
}

/**
 * Skeleton table component for predicting table layouts.
 * Each row has multiple columns of varying widths to simulate realistic data.
 * 
 * @param rows - Number of skeleton rows (default: 5)
 * @param columns - Number of columns per row (default: 4)
 * @param animation - Animation type (default: 'pulse')
 */
export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 4,
  animation = 'pulse',
}) => {
  const columnWidths = [
    'w-1/4',
    'w-1/3',
    'w-1/4',
    'w-1/6',
    'w-1/5',
    'w-1/3',
  ];

  return (
    <div className="space-y-2">
      {/* Header row */}
      <div className="grid gap-4 mb-4 px-4 py-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, col) => (
          <SkeletonBase
            key={`header-${col}`}
            animation={animation}
            className="h-4 w-full"
          />
        ))}
      </div>

      {/* Data rows */}
      {Array.from({ length: rows }).map((_, row) => (
        <div
          key={`row-${row}`}
          className="grid gap-4 px-4 py-2 border-b border-slate-200 dark:border-slate-700"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((_, col) => (
            <SkeletonBase
              key={`cell-${row}-${col}`}
              animation={animation}
              className={`h-3 ${columnWidths[col % columnWidths.length]}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

export default SkeletonTable;
