
import React from "react";
import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  colorScale?: "standard" | "inverted";
  showLabel?: boolean;
  className?: string;
}

export function ScoreGauge({
  score,
  size = "md",
  label,
  colorScale = "standard",
  showLabel = true,
  className,
}: ScoreGaugeProps) {
  // Normalize score to 0-100 range if needed
  const normalizedScore = Math.max(0, Math.min(100, score));
  
  // Calculate the color based on the score
  const getColor = () => {
    if (colorScale === "standard") {
      if (normalizedScore >= 80) return "text-green-500";
      if (normalizedScore >= 60) return "text-yellow-500";
      return "text-red-500";
    } else {
      // Inverted scale (e.g., for reading complexity where lower is better)
      if (normalizedScore <= 30) return "text-green-500";
      if (normalizedScore <= 60) return "text-yellow-500";
      return "text-red-500";
    }
  };
  
  // Get background color for the arc
  const getBgColor = () => {
    if (colorScale === "standard") {
      if (normalizedScore >= 80) return "bg-green-500";
      if (normalizedScore >= 60) return "bg-yellow-500";
      return "bg-red-500";
    } else {
      if (normalizedScore <= 30) return "bg-green-500";
      if (normalizedScore <= 60) return "bg-yellow-500";
      return "bg-red-500";
    }
  };
  
  // Calculate dimensions based on size
  const dimensions = {
    sm: {
      width: 100,
      height: 100,
      fontSize: "text-xl",
      labelSize: "text-xs",
    },
    md: {
      width: 150,
      height: 150,
      fontSize: "text-2xl",
      labelSize: "text-sm",
    },
    lg: {
      width: 200,
      height: 200,
      fontSize: "text-4xl",
      labelSize: "text-base",
    },
  }[size];
  
  // Calculate stroke dash values
  const radius = dimensions.width / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference * (1 - normalizedScore / 100);
  
  return (
    <div className={cn("flex flex-col items-center justify-center", className)}>
      <div className="relative" style={{ width: dimensions.width, height: dimensions.height }}>
        {/* Background circle */}
        <svg
          width={dimensions.width}
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="transform -rotate-90"
        >
          <circle
            cx={dimensions.width / 2}
            cy={dimensions.height / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted/30"
          />
          <circle
            cx={dimensions.width / 2}
            cy={dimensions.height / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={getBgColor()}
          />
        </svg>
        
        {/* Score display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn(dimensions.fontSize, "font-bold", getColor())}>
            {Math.round(normalizedScore)}
          </span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      
      {showLabel && label && (
        <span className={cn(dimensions.labelSize, "mt-2 text-center font-medium")}>
          {label}
        </span>
      )}
    </div>
  );
}
