import { useMemo } from 'react';

const STAR_COUNT = 120;

function generateStars(count: number) {
  const stars: { x: number; y: number; size: number; opacity: number; delay: number; color: string }[] = [];
  const colors = [
    'hsl(190 100% 50%)',
    'hsl(200 20% 90%)',
    'hsl(310 100% 60%)',
    'hsl(220 100% 60%)',
    'hsl(160 100% 45%)',
  ];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.6 + 0.1,
      delay: Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
  return stars;
}

export function SpaceBackground() {
  const stars = useMemo(() => generateStars(STAR_COUNT), []);

  return (
    <div className="star-field">
      {/* Nebula gradients */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(800px 600px at 20% 30%, hsl(270 100% 65% / 0.06) 0%, transparent 70%),
            radial-gradient(600px 400px at 80% 70%, hsl(190 100% 50% / 0.05) 0%, transparent 70%),
            radial-gradient(1000px 500px at 50% 50%, hsl(310 100% 60% / 0.03) 0%, transparent 70%)
          `,
        }}
      />

      {/* Stars */}
      <svg className="absolute inset-0 w-full h-full">
        {stars.map((star, i) => (
          <circle
            key={i}
            cx={`${star.x}%`}
            cy={`${star.y}%`}
            r={star.size}
            fill={star.color}
            opacity={star.opacity}
          >
            <animate
              attributeName="opacity"
              values={`${star.opacity};${star.opacity * 0.3};${star.opacity}`}
              dur={`${3 + star.delay}s`}
              repeatCount="indefinite"
              begin={`${star.delay}s`}
            />
          </circle>
        ))}
      </svg>
    </div>
  );
}
