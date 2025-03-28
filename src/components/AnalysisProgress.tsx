
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Check, AlertCircle } from "lucide-react";

type AnalysisStep = {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "error";
};

type AnalysisProgressProps = {
  analysis: any;
};

const AnalysisProgress = ({ analysis }: AnalysisProgressProps) => {
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [startTime] = useState<number>(Date.now());
  const [steps, setSteps] = useState<AnalysisStep[]>([
    {
      id: "fetch",
      name: "Fetching Content",
      description: "Retrieving web content for analysis",
      status: "pending",
    },
    {
      id: "parse",
      name: "Parsing Content",
      description: "Extracting and preparing content for analysis",
      status: "pending",
    },
    {
      id: "analyze",
      name: "Analyzing Content",
      description: analysis?.analysis_type === "deep" 
        ? "Performing deep content analysis with AI" 
        : "Performing quick content analysis",
      status: "pending",
    },
    {
      id: "generate",
      name: "Generating Insights",
      description: "Creating actionable insights and recommendations",
      status: "pending",
    },
  ]);

  useEffect(() => {
    if (analysis?.status === "fetching") {
      updateStepStatus("fetch", "in_progress");
    } else if (analysis?.status === "parsing") {
      updateStepStatus("fetch", "completed");
      updateStepStatus("parse", "in_progress");
    } else if (analysis?.status === "analyzing") {
      updateStepStatus("fetch", "completed");
      updateStepStatus("parse", "completed");
      updateStepStatus("analyze", "in_progress");
    } else if (analysis?.status === "generating") {
      updateStepStatus("fetch", "completed");
      updateStepStatus("parse", "completed");
      updateStepStatus("analyze", "completed");
      updateStepStatus("generate", "in_progress");
    } else if (analysis?.status === "completed") {
      updateStepStatus("fetch", "completed");
      updateStepStatus("parse", "completed");
      updateStepStatus("analyze", "completed");
      updateStepStatus("generate", "completed");
    } else if (analysis?.status === "error") {
      // Find which step is in progress and mark it as error
      const inProgressStep = steps.find(step => step.status === "in_progress");
      if (inProgressStep) {
        updateStepStatus(inProgressStep.id, "error");
      }
    }
  }, [analysis?.status]);

  useEffect(() => {
    // Calculate progress based on completed steps
    const completedSteps = steps.filter(step => step.status === "completed").length;
    const inProgressSteps = steps.filter(step => step.status === "in_progress").length;
    
    // Each completed step is worth 25%, in-progress steps are worth 12.5%
    const newProgress = (completedSteps * 25) + (inProgressSteps * 12.5);
    setProgress(newProgress);

    // Estimate time remaining
    if (newProgress > 0 && newProgress < 100) {
      const elapsedTime = (Date.now() - startTime) / 1000; // in seconds
      const estimatedTotalTime = (elapsedTime / newProgress) * 100;
      const remaining = Math.round(estimatedTotalTime - elapsedTime);
      setTimeRemaining(remaining);
    } else if (newProgress >= 100) {
      setTimeRemaining(0);
    }
  }, [steps, startTime]);

  const updateStepStatus = (stepId: string, newStatus: AnalysisStep["status"]) => {
    setSteps(prevSteps => 
      prevSteps.map(step => 
        step.id === stepId ? { ...step, status: newStatus } : step
      )
    );
  };

  const formatTimeRemaining = (seconds: number): string => {
    if (seconds < 60) {
      return `${seconds} second${seconds !== 1 ? 's' : ''}`;
    } else {
      const minutes = Math.floor(seconds / 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>Analysis in Progress</CardTitle>
        <CardDescription>
          {analysis?.url ? `Analyzing: ${analysis.url}` : 'Analyzing HTML content'}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          
          {timeRemaining !== null && timeRemaining > 0 && (
            <p className="text-xs text-muted-foreground text-center mt-1">
              Estimated time remaining: {formatTimeRemaining(timeRemaining)}
            </p>
          )}
        </div>
        
        <div className="space-y-4">
          {steps.map((step) => (
            <div key={step.id} className="flex items-start gap-3">
              <div className="mt-1">
                {step.status === "completed" && (
                  <div className="h-5 w-5 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="h-3 w-3 text-green-500" />
                  </div>
                )}
                {step.status === "in_progress" && (
                  <div className="h-5 w-5 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Loader2 className="h-3 w-3 text-blue-500 animate-spin" />
                  </div>
                )}
                {step.status === "pending" && (
                  <div className="h-5 w-5 rounded-full border border-gray-500/30 flex items-center justify-center">
                    <div className="h-1.5 w-1.5 rounded-full bg-gray-500/30"></div>
                  </div>
                )}
                {step.status === "error" && (
                  <div className="h-5 w-5 rounded-full bg-red-500/20 flex items-center justify-center">
                    <AlertCircle className="h-3 w-3 text-red-500" />
                  </div>
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium">
                  {step.name}
                  {step.status === "in_progress" && (
                    <span className="text-blue-400 ml-2">in progress...</span>
                  )}
                </h4>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        {analysis?.status === "completed" && analysis?.analysis_results?.[0]?.result_data && (
          <div className="mt-8 bg-secondary/30 p-4 rounded-md">
            <h3 className="text-lg font-medium mb-3">Analysis Results</h3>
            <div className="space-y-4">
              {Object.entries(analysis.analysis_results[0].result_data).map(([key, value]: [string, any]) => (
                <div key={key}>
                  <h4 className="text-sm font-medium capitalize">{key.replace(/_/g, ' ')}</h4>
                  <p className="text-sm mt-1">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {analysis?.status === "error" && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-center">
            <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <h3 className="text-lg font-medium text-red-500">Analysis Failed</h3>
            <p className="text-sm">There was an error analyzing the content. Please try again.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AnalysisProgress;
