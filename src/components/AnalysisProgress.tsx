
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2, Check, AlertCircle, Zap, FileText, Search, Database, Brain, LineChart } from "lucide-react";
import { cn } from "@/lib/utils";

type AnalysisStep = {
  id: string;
  name: string;
  description: string;
  status: "pending" | "in_progress" | "completed" | "error";
  icon: React.ElementType;
};

type AnalysisProgressProps = {
  analysis: any;
};

const AnalysisProgress = ({ analysis }: AnalysisProgressProps) => {
  const [progress, setProgress] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [startTime] = useState<number>(Date.now());
  const [currentTip, setCurrentTip] = useState<number>(0);
  const [showAnimation, setShowAnimation] = useState(true);
  
  const webOptimizationTips = [
    "Optimize images to improve page load speed and SEO rankings.",
    "Use descriptive meta titles and descriptions to improve click-through rates.",
    "Structure your content with proper heading tags (H1, H2, H3) for better readability.",
    "Include relevant keywords naturally in your content for better SEO.",
    "Ensure your website is mobile-friendly as more than 50% of traffic comes from mobile devices.",
    "Use internal linking to help users and search engines navigate your website.",
    "Improve page speed by minifying CSS, JavaScript, and HTML files.",
    "Use alt text for images to improve accessibility and SEO.",
    "Create high-quality, engaging content that provides value to your audience.",
    "Regularly update your content to keep it fresh and relevant."
  ];
  
  const [steps, setSteps] = useState<AnalysisStep[]>([
    {
      id: "fetch",
      name: "Fetching Content",
      description: "Retrieving web content for analysis",
      status: "pending",
      icon: FileText
    },
    {
      id: "parse",
      name: "Parsing Content",
      description: "Extracting and preparing content for analysis",
      status: "pending",
      icon: Search
    },
    {
      id: "analyze",
      name: "Analyzing Content",
      description: analysis?.analysis_type === "deep" 
        ? "Performing deep content analysis with AI" 
        : "Performing quick content analysis",
      status: "pending",
      icon: Brain
    },
    {
      id: "generate",
      name: "Generating Insights",
      description: "Creating actionable insights and recommendations",
      status: "pending",
      icon: LineChart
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
      // Stop animation when completed
      setShowAnimation(false);
    } else if (analysis?.status === "error") {
      // Find which step is in progress and mark it as error
      const inProgressStep = steps.find(step => step.status === "in_progress");
      if (inProgressStep) {
        updateStepStatus(inProgressStep.id, "error");
      }
      // Stop animation on error
      setShowAnimation(false);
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

  useEffect(() => {
    // Rotate through web optimization tips
    const interval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % webOptimizationTips.length);
    }, 8000);
    
    return () => clearInterval(interval);
  }, []);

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

  const getCurrentStepName = () => {
    const currentStep = steps.find(step => step.status === "in_progress");
    return currentStep ? currentStep.name : "Initializing...";
  };

  const getProgressIndicatorColors = () => {
    if (progress < 30) return "bg-amber-500";
    if (progress < 70) return "bg-blue-500";
    return "bg-green-500";
  };

  return (
    <Card className="glass-card relative overflow-hidden">
      {/* Background animation elements */}
      {showAnimation && (
        <>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="animate-scan absolute h-full w-1/3 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
          </div>
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-pulse-subtle"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl animate-pulse-subtle" style={{ animationDelay: "2s" }}></div>
        </>
      )}
      
      <CardHeader className="relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10 animate-pulse">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle>Analysis in Progress</CardTitle>
            <CardDescription>
              {analysis?.url ? `Analyzing: ${analysis.url}` : 'Analyzing HTML content'}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-8 relative z-10">
        {/* Current status and progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="font-medium flex items-center">
              <Database className="h-4 w-4 mr-1.5 text-blue-400" />
              {getCurrentStepName()}
            </span>
            <span className="bg-background/80 px-2 py-0.5 rounded-full text-xs">
              {Math.round(progress)}%
            </span>
          </div>
          
          <div className="h-3 relative rounded-full overflow-hidden bg-secondary/50 shadow-inner">
            <Progress 
              value={progress} 
              className="h-full absolute inset-0" 
              indicatorClassName={cn(
                "transition-all duration-500", 
                getProgressIndicatorColors()
              )}
            />
            
            {/* Animated gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-scan" style={{ animationDuration: "3s" }}></div>
          </div>
          
          {timeRemaining !== null && timeRemaining > 0 && (
            <p className="text-xs text-muted-foreground text-center mt-1 animate-fade-in">
              Estimated time remaining: {formatTimeRemaining(timeRemaining)}
            </p>
          )}
        </div>
        
        {/* Visual representation of the content being analyzed */}
        <div className="bg-background/30 rounded-lg p-5 border border-white/5 animate-fade-in relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-purple-500/5"></div>
          
          {/* Simplified webpage representation */}
          <div className="relative space-y-3 max-w-md mx-auto">
            <div className="h-5 w-4/5 bg-white/10 rounded animate-pulse"></div>
            <div className="h-3 w-full bg-white/10 rounded"></div>
            <div className="h-3 w-11/12 bg-white/10 rounded"></div>
            <div className="h-3 w-10/12 bg-white/10 rounded"></div>
            <div className="space-y-2 py-2">
              <div className="h-2 w-full bg-white/5 rounded"></div>
              <div className="h-2 w-full bg-white/5 rounded"></div>
              <div className="h-2 w-4/5 bg-white/5 rounded"></div>
            </div>
            <div className="h-12 w-full bg-white/10 rounded flex items-center justify-center">
              <div className={cn(
                "h-3 w-3 rounded-full", 
                steps[0].status === "completed" ? "bg-green-500" : 
                steps[0].status === "in_progress" ? "bg-blue-500 animate-ping opacity-75" : 
                "bg-white/20"
              )}></div>
            </div>
            <div className="space-y-2 py-2">
              <div className="h-2 w-full bg-white/5 rounded"></div>
              <div className="h-2 w-full bg-white/5 rounded"></div>
              <div className="h-2 w-3/5 bg-white/5 rounded"></div>
            </div>
            
            {/* Scanning effect */}
            <div className={cn(
              "absolute left-0 right-0 h-1 bg-blue-500/30 transition-all duration-500",
              "after:content-[''] after:absolute after:w-full after:h-full after:bg-gradient-to-r after:from-transparent after:via-blue-400 after:to-transparent"
            )} style={{ 
              top: `${(progress / 100) * 100}%`,
              opacity: showAnimation ? 1 : 0
            }}></div>
          </div>
        </div>
        
        {/* WebOptimization tips */}
        <div className="bg-background/20 p-4 rounded border border-white/5 h-20 flex items-center">
          <div className="overflow-hidden h-full relative w-full">
            {webOptimizationTips.map((tip, index) => (
              <div 
                key={index}
                className={cn(
                  "absolute inset-0 transition-all duration-1000 flex items-center",
                  currentTip === index ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-primary">
                    <Zap className="h-4 w-4" />
                  </div>
                  <p className="text-sm text-muted-foreground">{tip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Process steps */}
        <div className="space-y-4">
          {steps.map((step) => (
            <div 
              key={step.id} 
              className={cn(
                "flex items-start gap-3 p-3 rounded-md transition-all duration-300",
                step.status === "in_progress" && "bg-blue-500/10 border border-blue-500/20",
                step.status === "completed" && "opacity-80"
              )}
            >
              <div className="mt-1">
                {step.status === "completed" && (
                  <div className="h-6 w-6 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Check className="h-3.5 w-3.5 text-green-500" />
                  </div>
                )}
                {step.status === "in_progress" && (
                  <div className="h-6 w-6 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Loader2 className="h-3.5 w-3.5 text-blue-500 animate-spin" />
                  </div>
                )}
                {step.status === "pending" && (
                  <div className="h-6 w-6 rounded-full border border-gray-500/30 flex items-center justify-center">
                    <step.icon className="h-3.5 w-3.5 text-gray-500/50" />
                  </div>
                )}
                {step.status === "error" && (
                  <div className="h-6 w-6 rounded-full bg-red-500/20 flex items-center justify-center">
                    <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                  </div>
                )}
              </div>
              <div>
                <h4 className="text-sm font-medium flex items-center">
                  {step.name}
                  {step.status === "in_progress" && (
                    <span className="text-blue-400 ml-2 animate-pulse">in progress...</span>
                  )}
                </h4>
                <p className="text-xs text-muted-foreground">{step.description}</p>
                
                {/* Mini progress for in-progress steps */}
                {step.status === "in_progress" && (
                  <div className="mt-2 h-1 w-full bg-blue-950 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-pulse w-2/3"></div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {analysis?.status === "completed" && analysis?.analysis_results?.[0]?.result_data && (
          <div className="mt-8 bg-secondary/30 p-4 rounded-md border border-white/10 animate-fade-in">
            <h3 className="text-lg font-medium mb-3 flex items-center">
              <Check className="h-5 w-5 text-green-500 mr-2" />
              Analysis Results
            </h3>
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
          <div className="bg-red-500/10 border border-red-500/20 rounded-md p-4 text-center animate-fade-in">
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
