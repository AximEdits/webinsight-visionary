
import React from "react";
import { AnalysisData } from "@/types/analysis";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import EnhancedPerformanceChart from "./EnhancedPerformanceChart";
import { BarChart3 } from "lucide-react";

interface PerformanceChartProps {
  analyses: AnalysisData[];
  className?: string;
}

export default function PerformanceChart({ analyses, className }: PerformanceChartProps) {
  if (analyses.length === 0) {
    return null;
  }

  return (
    <Card className={cn("glass-card overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center gap-3">
        <div className="p-2 rounded-full bg-primary/10">
          <BarChart3 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <CardTitle>Performance Analysis</CardTitle>
          <CardDescription>
            Comparison of key metrics across {analyses.length} page{analyses.length !== 1 ? 's' : ''}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-[500px] overflow-hidden rounded-md p-2">
          <EnhancedPerformanceChart analyses={analyses} />
          
          {/* Subtle animation effects */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/5 rounded-full blur-3xl animate-pulse-subtle"></div>
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: "2s" }}></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
