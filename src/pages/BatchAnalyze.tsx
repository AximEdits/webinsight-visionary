
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { FileSpreadsheet, Upload, Rss, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import BatchUrlInput from "@/components/batch/BatchUrlInput";
import CsvUploader from "@/components/batch/CsvUploader";
import SitemapAnalyzer from "@/components/batch/SitemapAnalyzer";
import BatchAnalyticsView from "@/components/batch/BatchAnalyticsView";
import BatchProgress from "@/components/batch/BatchProgress";
import { useBatchAnalysis } from "@/hooks/useBatchAnalysis";
import { Separator } from "@/components/ui/separator";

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
    <div className="container max-w-6xl py-12">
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
              <BatchAnalyticsView analysisIds={analysisIds} />
              
              <div className="flex justify-center mt-8">
                <Button onClick={clearBatch}>Start New Batch</Button>
              </div>
            </>
          )}
        </div>
      ) : (
        <Card className="glass-card">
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
                <BatchUrlInput />
              </TabsContent>
              
              <TabsContent value="csv">
                <CsvUploader />
              </TabsContent>
              
              <TabsContent value="sitemap">
                <SitemapAnalyzer />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
      
      <Separator className="my-12" />
      
      <Card className="glass-card">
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
          <p className="text-center text-muted-foreground mb-4">
            Complete a batch analysis to view advanced analytics or select existing batch results
          </p>
          <BatchAnalyticsView />
        </CardContent>
      </Card>
    </div>
  );
};

export default BatchAnalyze;
