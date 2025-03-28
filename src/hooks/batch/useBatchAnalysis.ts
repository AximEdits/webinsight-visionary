
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisType } from "@/types/analysis";
import { QueueItem } from "./types";
import { useBatchData } from "./useBatchData";
import { useQueueProcessor } from "./useQueueProcessor";

export const useBatchAnalysis = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  
  // Get batch data
  const { batchAnalyses, refetchBatchAnalyses } = useBatchData();
  
  // Queue processor
  const { 
    isProcessing,
    progress,
    batchStatus,
    analysisIds,
    startProcessing,
    cancelProcessing,
    setIsProcessing
  } = useQueueProcessor(refetchBatchAnalyses);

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
    startProcessing(sortedItems, analysisType);
  };

  // Clear batch and start fresh
  const clearBatch = () => {
    setQueue([]);
    setIsProcessing(false);
  };

  return {
    startBatchAnalysis,
    batchStatus,
    progress,
    queue,
    isProcessing,
    analysisIds,
    batchAnalyses,
    cancelBatch: cancelProcessing,
    clearBatch
  };
};
