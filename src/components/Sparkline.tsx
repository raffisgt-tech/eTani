import React from 'react';

interface SparklineProps {
  values: number[];
  isUp?: boolean;
  className?: string;
}

export const Sparkline: React.FC<SparklineProps> = ({ values, isUp = true, className = 'w-24 h-7' }) => {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const width = 100;
  const height = 28;
  const padY = 4;

  const points = values.map((v, idx) => {
    const x = (idx / (values.length - 1)) * width;
    const y = height - padY - ((v - min) / range) * (height - padY * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const d = `M ${points.join(' L ')}`;

  return (
    <svg
      className={`${className} ${isUp ? 'text-primary' : 'text-price-down'}`}
      fill="none"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
