
import React from "react";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { AnalysisData } from "@/types/analysis";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface PerformanceChartProps {
  analyses: AnalysisData[];
  className?: string;
}

export default function PerformanceChart({ analyses, className }: PerformanceChartProps) {
  const chartData = useMemo(() => {
    // Transform analyses into chart data
    return analyses.map(analysis => {
      // Extract results from analysis
      const results = analysis.analysis_results || [];
      
      // Calculate performance metrics
      const performanceScore = results.reduce((score, result) => {
        if (result.result_type === 'performance') {
          return (result.result_data?.overall_score || 0);
        }
        return score;
      }, 0);
      
      const seoScore = results.reduce((score, result) => {
        if (result.result_type === 'seo') {
          return (result.result_data?.overall_score || 0);
        }
        return score;
      }, 0);
      
      const accessibilityScore = results.reduce((score, result) => {
        if (result.result_type === 'accessibility') {
          return (result.result_data?.overall_score || 0);
        }
        return score;
      }, 0);
      
      // Extract page URL for display
      const url = new URL(analysis.url);
      const displayUrl = url.pathname === '/' ? url.hostname : url.pathname;
      
      return {
        name: displayUrl,
        performance: performanceScore,
        seo: seoScore,
        accessibility: accessibilityScore,
        url: analysis.url,
      };
    });
  }, [analyses]);

  const chartConfig = {
    performance: { 
      label: "Performance",
      color: "#a855f7" // purple
    },
    seo: { 
      label: "SEO", 
      color: "#3b82f6" // blue 
    },
    accessibility: { 
      label: "Accessibility",
      color: "#10b981" // green
    }
  };

  if (analyses.length === 0) {
    return null;
  }

  return (
    <div className={cn("w-full h-[400px] p-4 animate-fade-in", className)}>
      <ChartContainer config={chartConfig} className="h-full">
        <BarChart
          data={chartData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 60
          }}
        >
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={80} 
            className="text-xs"
          />
          <YAxis 
            domain={[0, 100]} 
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-background border border-border p-3 rounded-lg shadow-lg">
                    <p className="text-sm font-medium mb-2">{data.name}</p>
                    {payload.map((entry, index) => (
                      <div key={`item-${index}`} className="flex justify-between items-center mb-1">
                        <div className="flex items-center">
                          <div 
                            className="w-3 h-3 rounded-full mr-2" 
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-xs">{entry.name}:</span>
                        </div>
                        <span className="text-xs font-medium ml-2">{entry.value.toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend />
          <Bar 
            dataKey="performance" 
            fill="var(--color-performance)" 
            className="animate-fade-in"
            animationDuration={1000}
          />
          <Bar 
            dataKey="seo" 
            fill="var(--color-seo)" 
            className="animate-fade-in"
            animationDuration={1000}
            animationDelay={300}
          />
          <Bar 
            dataKey="accessibility" 
            fill="var(--color-accessibility)" 
            className="animate-fade-in"
            animationDuration={1000}
            animationDelay={600}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
