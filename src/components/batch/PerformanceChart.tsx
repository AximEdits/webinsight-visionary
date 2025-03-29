
import React from "react";
import { AnalysisData } from "@/types/analysis";
import { cn } from "@/lib/utils";
import EnhancedPerformanceChart from "./EnhancedPerformanceChart";

interface PerformanceChartProps {
  analyses: AnalysisData[];
  className?: string;
}

export default function PerformanceChart({ analyses, className }: PerformanceChartProps) {
  if (analyses.length === 0) {
    return null;
  }

  return (
    <div className={cn("w-full h-auto p-4 animate-fade-in", className)}>
      <EnhancedPerformanceChart analyses={analyses} />
    </div>
  );
}
