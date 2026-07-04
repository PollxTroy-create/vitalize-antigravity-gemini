import { useEffect, useState } from "react";

interface ScoreRingProps {
  score: number;
  maxScore?: number;
}

export function ScoreRing({ score, maxScore = 100 }: ScoreRingProps) {
  const [currentScore, setCurrentScore] = useState(0);
  
  // Size constraints from spec
  const size = 128;
  const strokeWidth = 9;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate percentage and dash offset
  const percentage = Math.min(100, Math.max(0, (currentScore / maxScore) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  useEffect(() => {
    // Simple count up animation on mount
    const timer = setTimeout(() => {
      setCurrentScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="var(--color-primary)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-[1400ms] ease-out"
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-display text-[30px] font-bold text-foreground tabular">
          {Math.round(currentScore)}
        </span>
      </div>
    </div>
  );
}
