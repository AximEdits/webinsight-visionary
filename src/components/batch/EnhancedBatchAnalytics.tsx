
import React, { Suspense, lazy, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBatchAnalytics } from "@/hooks/batch/useBatchAnalytics";
import { BarChart3, PieChart, LineChart, AlertTriangle } from "lucide-react";

// Lazy load the PerformanceChart component
const PerformanceChart = lazy(() => import("./PerformanceChart"));

interface EnhancedBatchAnalyticsProps {
  analysisIds?: string[];
}

export default function EnhancedBatchAnalytics({ analysisIds }: EnhancedBatchAnalyticsProps) {
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("performance");
  
  const { 
    batchGroups, 
    batchesLoading, 
    batchAnalyses, 
    analysesLoading 
  } = useBatchAnalytics(selectedBatchId, analysisIds);

  // If no analyses are available, show guidance message
  if (!analysesLoading && batchAnalyses.length === 0 && batchGroups.length === 0 && !analysisIds?.length) {
    return (
      <Card className="glass-card animate-fade-in transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            No Analysis Data Available
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="mb-4 text-muted-foreground">
            Complete a batch analysis to view performance metrics and insights.
          </p>
          <div className="p-8 flex justify-center">
            <div className="relative w-64 h-64 animate-float">
              <div className="absolute inset-0 bg-gradient-to-br from-webanalyzer-purple-dark to-webanalyzer-purple-light opacity-20 rounded-full blur-xl"></div>
              <BarChart3 className="absolute inset-0 m-auto h-24 w-24 text-webanalyzer-purple-light animate-pulse-subtle" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {!analysisIds && batchGroups.length > 0 && (
        <div className="w-full flex justify-end animate-fade-in">
          <Select 
            value={selectedBatchId || ""} 
            onValueChange={(value) => setSelectedBatchId(value || null)}
          >
            <SelectTrigger className="w-[280px]">
              <SelectValue placeholder="Select batch to analyze" />
            </SelectTrigger>
            <SelectContent>
              {batchGroups.map((group) => (
                <SelectItem key={group.ids[0]} value={group.ids[0]}>
                  {group.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <Card className="glass-card transition-all duration-300 hover:shadow-neon">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Analytics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full mb-6 grid grid-cols-3">
              <TabsTrigger value="performance" className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Performance
              </TabsTrigger>
              <TabsTrigger value="comparison" className="flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Content Quality
              </TabsTrigger>
              <TabsTrigger value="trends" className="flex items-center gap-2">
                <LineChart className="h-4 w-4" />
                Historical Trends
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="performance" className="min-h-[400px]">
              {analysesLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-[400px] w-full rounded-md" />
                </div>
              ) : (
                <Suspense fallback={<Skeleton className="h-[400px] w-full rounded-md" />}>
                  <PerformanceChart analyses={batchAnalyses} />
                </Suspense>
              )}
            </TabsContent>
            
            <TabsContent value="comparison" className="min-h-[400px]">
              <div className="h-[400px] flex items-center justify-center">
                <p className="text-muted-foreground">
                  Content quality comparison coming soon
                </p>
              </div>
            </TabsContent>
            
            <TabsContent value="trends" className="min-h-[400px]">
              <div className="h-[400px] flex items-center justify-center">
                <p className="text-muted-foreground">
                  Historical trends analysis coming soon
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
