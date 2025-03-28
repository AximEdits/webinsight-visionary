
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisType } from "@/types/analysis";

interface BatchStatus {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
}

interface QueueItem {
  url: string;
  analysisType: AnalysisType;
  priority?: number;
  id?: string;
}

interface BatchAnalysis {
  id: string;
  url: string | null;
  status: string;
  analysis_type: string;
  created_at: string;
}

export const useBatchAnalysis = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [analysisIds, setAnalysisIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [batchStatus, setBatchStatus] = useState<BatchStatus>({
    total: 0,
    completed: 0,
    failed: 0,
    inProgress: 0
  });
  const [isProcessingCancelled, setIsProcessingCancelled] = useState(false);

  // Get all batch analyses for the current user - Fixed type instantiation issue
  const batchAnalysesQuery = useQuery<BatchAnalysis[], Error>({
    queryKey: ["batch-analyses", user?.id],
    queryFn: async () => {
      if (!user) return [] as BatchAnalysis[];
      
      const { data, error } = await supabase
        .from("analyses")
        .select("id, url, status, analysis_type, created_at")
        .eq("user_id", user.id)
        .eq("is_batch", true)
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      return (data || []) as BatchAnalysis[];
    },
    enabled: !!user
  });

  // Expose data, refetch method for batch analyses
  const { data: batchAnalyses, refetch: refetchBatchAnalyses } = batchAnalysesQuery;

  // Start a new batch analysis
  const startBatchAnalysis = async (items: QueueItem[], analysisType: AnalysisType = "quick") => {
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to run batch analyses",
        variant: "destructive",
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one URL to analyze",
        variant: "destructive",
      });
      return;
    }

    // Sort queue by priority if specified
    const sortedItems = [...items].sort((a, b) => {
      return (b.priority || 0) - (a.priority || 0);
    });

    setQueue(sortedItems);
    setAnalysisIds([]);
    setIsProcessingCancelled(false);
    setIsProcessing(true);
    setBatchStatus({
      total: sortedItems.length,
      completed: 0,
      failed: 0,
      inProgress: 0
    });
    setProgress(0);

    processQueue(sortedItems, analysisType);
  };

  // Process the queue with intelligent chunking
  const processQueue = async (items: QueueItem[], analysisType: AnalysisType) => {
    // Calculate how many items to process in parallel
    // Start with a conservative number for parallel processing
    const batchSize = 3;
    const newIds: string[] = [];
    let completedCount = 0;
    let failedCount = 0;
    
    // Process the queue in batches
    for (let i = 0; i < items.length; i += batchSize) {
      if (isProcessingCancelled) {
        toast({
          title: "Batch processing cancelled",
          description: `Completed ${completedCount} of ${items.length} analyses`,
        });
        break;
      }

      const currentBatch = items.slice(i, i + batchSize);
      const batchPromises = currentBatch.map(item => 
        processItem(item, analysisType)
          .then(id => {
            if (id) {
              newIds.push(id);
              completedCount++;
              setBatchStatus(prev => ({
                ...prev,
                completed: prev.completed + 1,
                inProgress: Math.max(0, prev.inProgress - 1)
              }));
            } else {
              failedCount++;
              setBatchStatus(prev => ({
                ...prev,
                failed: prev.failed + 1,
                inProgress: Math.max(0, prev.inProgress - 1)
              }));
            }
            
            // Update progress
            const currentProgress = Math.round(((completedCount + failedCount) / items.length) * 100);
            setProgress(currentProgress);
            
            return id;
          })
          .catch(err => {
            console.error("Error processing item:", err);
            failedCount++;
            setBatchStatus(prev => ({
              ...prev,
              failed: prev.failed + 1,
              inProgress: Math.max(0, prev.inProgress - 1)
            }));
            return null;
          })
      );

      // Update in-progress count
      setBatchStatus(prev => ({
        ...prev,
        inProgress: prev.inProgress + currentBatch.length
      }));

      // Wait for current batch to complete
      await Promise.all(batchPromises);
      
      // Implement a small delay between batches to avoid rate limits
      if (i + batchSize < items.length && !isProcessingCancelled) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setAnalysisIds(newIds.filter(Boolean) as string[]);
    refetchBatchAnalyses();
    
    toast({
      title: "Batch processing complete",
      description: `Completed ${completedCount} of ${items.length} analyses`,
    });
  };

  // Process a single item in the queue
  const processItem = async (item: QueueItem, analysisType: AnalysisType): Promise<string | null> => {
    try {
      // Insert analysis record
      const { data, error } = await supabase
        .from("analyses")
        .insert({
          url: item.url,
          analysis_type: item.analysisType || analysisType,
          status: "pending",
          user_id: user?.id,
          is_batch: true
        })
        .select()
        .single();

      if (error) throw error;

      // Call the analyze function
      await supabase.functions.invoke("analyze-content", {
        body: { analysisId: data.id },
      });

      return data.id;
    } catch (error) {
      console.error("Error processing item:", error);
      return null;
    }
  };

  // Cancel batch processing
  const cancelBatch = () => {
    setIsProcessingCancelled(true);
    toast({
      title: "Cancelling batch processing",
      description: "Waiting for current analyses to complete...",
    });
  };

  // Clear batch and start fresh
  const clearBatch = () => {
    setQueue([]);
    setAnalysisIds([]);
    setIsProcessing(false);
    setProgress(0);
    setBatchStatus({
      total: 0,
      completed: 0,
      failed: 0,
      inProgress: 0
    });
  };

  return {
    startBatchAnalysis,
    batchStatus,
    progress,
    queue,
    isProcessing,
    analysisIds,
    batchAnalyses,
    cancelBatch,
    clearBatch
  };
};
