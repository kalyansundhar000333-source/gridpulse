import { useMemo } from 'react';

interface NervousSystemProps {
  riskScore: number;
  feedersCount: number;
}

export function NervousSystem({ riskScore, feedersCount }: NervousSystemProps) {
  const color = useMemo(() => {
    if (riskScore > 60) return 'hsl(0 100% 55%)';
    if (riskScore > 30) return 'hsl(45 100% 55%)';
    return 'hsl(190 100% 50%)';
  }, [riskScore]);

  const paths = useMemo(() => {
    // Generate nerve paths from center to left/right sides
    const result: { d: string; delay: number; side: 'left' | 'right' }[] = [];
    const centerX = 50;
    const centerY = 38;

    for (let i = 0; i < Math.min(feedersCount, 6); i++) {
      const side = i < 3 ? 'left' : 'right';
      const idx = side === 'left' ? i : i - 3;
      const targetX = side === 'left' ? 8 : 92;
      const targetY = 18 + idx * 22;

      // Create organic curving paths
      const cp1x = side === 'left' ? centerX - 12 : centerX + 12;
      const cp1y = centerY + (idx - 1) * 5;
      const cp2x = side === 'left' ? 22 : 78;
      const cp2y = targetY - 3;

      result.push({
        d: `M${centerX},${centerY} C${cp1x},${cp1y} ${cp2x},${cp2y} ${targetX},${targetY}`,
        delay: i * 0.3,
        side,
      });
    }
    return result;
  }, [feedersCount]);

  return (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      style={{ zIndex: 1 }}
    >
      <defs>
        <filter id="nerve-glow">
          <feGaussianBlur stdDeviation="0.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {paths.map((path, i) => (
        <g key={i}>
          {/* Base dim line */}
          <path
            d={path.d}
            fill="none"
            stroke={color}
            strokeWidth="0.15"
            opacity="0.15"
          />
          {/* Animated pulse */}
          <path
            d={path.d}
            fill="none"
            stroke={color}
            strokeWidth="0.25"
            strokeDasharray="3 5"
            filter="url(#nerve-glow)"
            style={{
              animation: `nerve-pulse 2s linear ${path.delay}s infinite`,
            }}
          />
          {/* Junction dots */}
          <circle
            cx={path.side === 'left' ? '8' : '92'}
            cy={`${18 + (path.side === 'left' ? i : i - 3) * 22}`}
            r="0.6"
            fill={color}
            opacity="0.5"
          >
            <animate
              attributeName="opacity"
              values="0.3;0.8;0.3"
              dur="2s"
              begin={`${path.delay}s`}
              repeatCount="indefinite"
            />
          </circle>
        </g>
      ))}

      {/* Central junction */}
      <circle cx="50" cy="38" r="1.2" fill={color} opacity="0.3">
        <animate attributeName="opacity" values="0.2;0.6;0.2" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="r" values="1;1.5;1" dur="1.5s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
