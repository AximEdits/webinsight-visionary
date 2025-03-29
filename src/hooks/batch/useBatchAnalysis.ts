
import { useState, useEffect } from "react";
import { useQueueProcessor } from "./useQueueProcessor";
import { useBatchData } from "./useBatchData";
import { AnalysisType } from "@/types/analysis";
import { QueueItem, BatchStatus } from "./types";

export function useBatchAnalysis() {
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisIds, setAnalysisIds] = useState<string[]>([]);
  const [batchStatus, setBatchStatus] = useState<BatchStatus>({
    total: 0,
    completed: 0,
    failed: 0,
    inProgress: 0
  });
  const [progress, setProgress] = useState(0);
  
  const { batchAnalyses, refetchBatchAnalyses } = useBatchData();

  // Initialize useQueueProcessor with batch completion callback
  const { 
    isProcessing: queueProcessing,
    progress: queueProgress,
    batchStatus: queueStatus,
    analysisIds: queueAnalysisIds,
    startProcessing,
    cancelProcessing,
    setIsProcessing: setQueueProcessing
  } = useQueueProcessor(() => {
    refetchBatchAnalyses();
  });

  // Update status from queue processor
  useEffect(() => {
    if (queueStatus) {
      setBatchStatus(queueStatus);
      
      const total = queueStatus.total;
      const done = queueStatus.completed + queueStatus.failed;
      
      if (total > 0) {
        setProgress(Math.round((done / total) * 100));
      }
      
      // When complete, refresh batch analyses list
      if (done === total && total > 0) {
        refetchBatchAnalyses();
      }
    }
  }, [queueStatus, refetchBatchAnalyses]);

  // Update analysis IDs from queue processor
  useEffect(() => {
    if (queueAnalysisIds?.length > 0) {
      setAnalysisIds(queueAnalysisIds);
    }
  }, [queueAnalysisIds]);

  // Update processing state from queue processor
  useEffect(() => {
    setIsProcessing(queueProcessing);
  }, [queueProcessing]);

  // Start processing batch
  const startBatchAnalysis = (items: QueueItem[], analysisType: AnalysisType = "standard") => {
    // Prepare queue items
    const queueItemsWithType = items.map(item => ({
      ...item,
      analysisType: item.analysisType || analysisType
    }));
    
    // Store queue
    setQueueItems(queueItemsWithType);
    
    // Start processing using the queue processor
    startProcessing(queueItemsWithType, analysisType);
    setIsProcessing(true);
  };

  // Clear batch state
  const clearBatch = () => {
    setQueueItems([]);
    setIsProcessing(false);
    setAnalysisIds([]);
    setBatchStatus({
      total: 0,
      completed: 0,
      failed: 0,
      inProgress: 0
    });
    setProgress(0);
  };

  // Cancel batch processing
  const cancelBatch = () => {
    cancelProcessing();
    clearBatch();
  };

  return {
    startBatchAnalysis,
    clearBatch,
    cancelBatch,
    isProcessing,
    batchStatus,
    progress,
    analysisIds,
    queueItems
  };
}
