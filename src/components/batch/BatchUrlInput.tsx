
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBatchAnalysis } from "@/hooks/useBatchAnalysis";
import { ChevronRight, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AnalysisType } from "@/types/analysis";

const BatchUrlInput = () => {
  const [urlText, setUrlText] = useState("");
  const [analysisType, setAnalysisType] = useState<AnalysisType>("quick");
  const { startBatchAnalysis } = useBatchAnalysis();
  const [error, setError] = useState("");

  const handleSubmit = () => {
    // Basic validation
    if (!urlText.trim()) {
      setError("Please enter at least one URL");
      return;
    }

    // Parse URLs (one per line)
    const urls = urlText
      .split("\n")
      .map(url => url.trim())
      .filter(url => url.length > 0);

    if (urls.length === 0) {
      setError("Please enter at least one valid URL");
      return;
    }

    // Basic URL validation
    const invalidUrls = urls.filter(url => {
      try {
        new URL(url);
        return false;
      } catch (e) {
        return true;
      }
    });

    if (invalidUrls.length > 0) {
      setError(`Some URLs are invalid: ${invalidUrls.slice(0, 3).join(", ")}${invalidUrls.length > 3 ? "..." : ""}`);
      return;
    }

    setError("");
    startBatchAnalysis(urls.map(url => ({ url, analysisType })), analysisType);
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <label htmlFor="batch-urls" className="text-sm font-medium">
          Enter URLs (one per line)
        </label>
        <Textarea
          id="batch-urls"
          placeholder="https://example.com/page1&#10;https://example.com/page2&#10;https://example.com/page3"
          value={urlText}
          onChange={(e) => setUrlText(e.target.value)}
          className="h-[200px]"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-full sm:w-1/3">
          <label htmlFor="analysis-type" className="text-sm font-medium block mb-2">
            Analysis Depth
          </label>
          <Select value={analysisType} onValueChange={(value) => setAnalysisType(value as AnalysisType)}>
            <SelectTrigger id="analysis-type">
              <SelectValue placeholder="Select analysis type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="quick">Quick Analysis</SelectItem>
              <SelectItem value="standard">Standard Analysis</SelectItem>
              <SelectItem value="deep">Deep Analysis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="w-full sm:w-2/3 flex justify-end sm:self-end">
          <Button onClick={handleSubmit} className="w-full sm:w-auto flex items-center gap-2">
            Start Batch Analysis
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BatchUrlInput;
