
import React from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";

interface BatchProgressProps {
  progress: number;
  total: number;
  completed: number;
  failed: number;
  onCancel: () => void;
}

const BatchProgress = ({ progress, total, completed, failed, onCancel }: BatchProgressProps) => {
  const inProgress = total - completed - failed;
  
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2">
            <h3 className="text-lg font-medium flex items-center gap-2">
              {progress < 100 ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  Processing Batch
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Batch Complete
                </>
              )}
            </h3>
            
            {progress < 100 && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onCancel}
                className="mt-2 sm:mt-0"
              >
                Cancel
              </Button>
            )}
          </div>
          
          <Progress value={progress} className="h-2" />
          
          <div className="text-sm text-muted-foreground">
            Analyzing {total} URLs ({progress}% complete)
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-3">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <div>
                <div className="font-medium">{completed}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-3">
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <div className="font-medium">{inProgress}</div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-3">
              <XCircle className="h-5 w-5 text-red-500" />
              <div>
                <div className="font-medium">{failed}</div>
                <div className="text-sm text-muted-foreground">Failed</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BatchProgress;
