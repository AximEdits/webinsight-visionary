
import React, { useState, lazy, Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { FileSpreadsheet, Upload, Rss, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Eager load critical components
import BatchProgress from "@/components/batch/BatchProgress";
import { useBatchAnalysis } from "@/hooks/useBatchAnalysis";

// Lazy load non-critical components for better performance
const BatchUrlInput = lazy(() => import("@/components/batch/BatchUrlInput"));
const CsvUploader = lazy(() => import("@/components/batch/CsvUploader"));
const SitemapAnalyzer = lazy(() => import("@/components/batch/SitemapAnalyzer"));
const EnhancedBatchAnalytics = lazy(() => import("@/components/batch/EnhancedBatchAnalytics"));

const BatchAnalyze = () => {
  const { isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("urls");
  const { 
    batchStatus, 
    analysisIds, 
    progress,
    isProcessing,
    clearBatch,
    cancelBatch
  } = useBatchAnalysis();

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-12 animate-fade-in">
      <h1 className="text-4xl font-bold text-center mb-8">Batch Content Analysis</h1>
      
      {isProcessing ? (
        <div className="space-y-8">
          <BatchProgress 
            progress={progress} 
            total={batchStatus.total} 
            completed={batchStatus.completed} 
            failed={batchStatus.failed} 
            onCancel={cancelBatch}
          />
          
          {progress >= 100 && (
            <>
              <Suspense fallback={<Skeleton className="h-[400px] w-full rounded-md" />}>
                <EnhancedBatchAnalytics analysisIds={analysisIds} />
              </Suspense>
              
              <div className="flex justify-center mt-8">
                <Button onClick={clearBatch} className="animate-fade-in">Start New Batch</Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <Card className="glass-card animate-fade-in transition-all duration-300 hover:shadow-neon">
          <CardHeader>
            <CardTitle>Batch Analysis</CardTitle>
            <CardDescription>
              Analyze multiple URLs, upload files, or process sitemaps
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full mb-6 grid grid-cols-3">
                <TabsTrigger value="urls" className="flex items-center gap-2">
                  <FileSpreadsheet className="h-4 w-4" />
                  Multiple URLs
                </TabsTrigger>
                <TabsTrigger value="csv" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  CSV Upload
                </TabsTrigger>
                <TabsTrigger value="sitemap" className="flex items-center gap-2">
                  <Rss className="h-4 w-4" />
                  Sitemap
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="urls">
                <Suspense fallback={<Skeleton className="h-[300px] w-full rounded-md" />}>
                  <BatchUrlInput />
                </Suspense>
              </TabsContent>
              
              <TabsContent value="csv">
                <Suspense fallback={<Skeleton className="h-[300px] w-full rounded-md" />}>
                  <CsvUploader />
                </Suspense>
              </TabsContent>
              
              <TabsContent value="sitemap">
                <Suspense fallback={<Skeleton className="h-[300px] w-full rounded-md" />}>
                  <SitemapAnalyzer />
                </Suspense>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
      
      <Separator className="my-12" />
      
      <Card className="glass-card animate-fade-in transition-all duration-300 hover:shadow-neon">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Advanced Analytics
          </CardTitle>
          <CardDescription>
            View performance trends and comparative insights
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<Skeleton className="h-[400px] w-full rounded-md" />}>
            <EnhancedBatchAnalytics />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
};

export default BatchAnalyze;
