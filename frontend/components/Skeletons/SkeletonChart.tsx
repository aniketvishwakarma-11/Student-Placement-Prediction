import React from 'react';
import { SkeletonBase } from './SkeletonBase';

interface SkeletonChartProps {
  height?: string;
  animation?: 'pulse' | 'shimmer' | 'wave';
  showLegend?: boolean;
}

/**
 * Skeleton chart component for chart placeholder areas.
 * Displays a rectangular placeholder with optional legend indicators.
 * 
 * @param height - Height of the chart (default: 'h-80')
 * @param animation - Animation type (default: 'shimmer' - indicates processing)
 * @param showLegend - Show legend placeholder (default: true)
 */
export const SkeletonChart: React.FC<SkeletonChartProps> = ({
  height = 'h-80',
  animation = 'shimmer',
  showLegend = true,
}) => {
  return (
    <div className="space-y-3">
      {/* Chart area */}
      <SkeletonBase
        animation={animation}
        className={`w-full ${height} rounded-lg`}
      />

      {/* Legend or labels */}
      {showLegend && (
        <div className="flex gap-3 justify-center flex-wrap">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={`legend-${index}`} className="flex items-center gap-2">
              <SkeletonBase
                animation={animation}
                className="h-3 w-3 rounded-full"
              />
              <SkeletonBase animation={animation} className="h-3 w-20" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkeletonChart;
