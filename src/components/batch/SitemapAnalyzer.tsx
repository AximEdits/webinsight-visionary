
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBatchAnalysis } from "@/hooks/useBatchAnalysis";
import { Globe, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

const SitemapAnalyzer = () => {
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [analysisType, setAnalysisType] = useState<"quick" | "standard" | "deep">("quick");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [urls, setUrls] = useState<string[]>([]);
  const [maxUrls, setMaxUrls] = useState(100);
  const { startBatchAnalysis } = useBatchAnalysis();

  const fetchSitemap = async () => {
    if (!sitemapUrl) {
      setError("Please enter a sitemap URL");
      return;
    }

    try {
      // Validate the URL
      new URL(sitemapUrl);

      setLoading(true);
      setError("");

      // Call the fetchSitemap edge function
      const { data, error } = await supabase.functions.invoke("fetch-sitemap", {
        body: { 
          sitemapUrl,
          maxUrls
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data || !data.urls || data.urls.length === 0) {
        setError("No URLs found in the sitemap");
        setLoading(false);
        return;
      }

      setUrls(data.urls);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching sitemap:", err);
      setError(err instanceof Error ? err.message : "Error fetching sitemap");
      setLoading(false);
    }
  };

  const handleStartAnalysis = () => {
    if (urls.length === 0) {
      setError("No URLs to analyze");
      return;
    }
    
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
        <label htmlFor="sitemap-url" className="text-sm font-medium">
          Sitemap URL
        </label>
        <div className="flex gap-2">
          <Input
            id="sitemap-url"
            placeholder="https://example.com/sitemap.xml"
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            disabled={loading || urls.length > 0}
          />
          <Button 
            onClick={fetchSitemap} 
            disabled={loading || urls.length > 0}
            variant="outline"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Fetching...
              </>
            ) : (
              "Fetch"
            )}
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="w-full sm:w-1/2">
          <label htmlFor="max-urls" className="text-sm font-medium block mb-2">
            Max URLs to Process
          </label>
          <Select 
            value={maxUrls.toString()} 
            onValueChange={(value) => setMaxUrls(parseInt(value))}
            disabled={loading || urls.length > 0}
          >
            <SelectTrigger id="max-urls">
              <SelectValue placeholder="Max URLs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="50">50 URLs</SelectItem>
              <SelectItem value="100">100 URLs</SelectItem>
              <SelectItem value="200">200 URLs</SelectItem>
              <SelectItem value="500">500 URLs</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full sm:w-1/2">
          <label htmlFor="sitemap-analysis-type" className="text-sm font-medium block mb-2">
            Analysis Depth
          </label>
          <Select value={analysisType} onValueChange={(value) => setAnalysisType(value as "quick" | "standard" | "deep")}>
            <SelectTrigger id="sitemap-analysis-type">
              <SelectValue placeholder="Select analysis type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="quick">Quick Analysis</SelectItem>
              <SelectItem value="standard">Standard Analysis</SelectItem>
              <SelectItem value="deep">Deep Analysis</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {urls.length > 0 && (
        <div className="space-y-4">
          <div className="p-4 border rounded-md bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="h-5 w-5 text-primary" />
              <span className="font-medium">Sitemap Results</span>
              <span className="text-sm text-muted-foreground">({urls.length} URLs found)</span>
            </div>
            
            <div className="max-h-[200px] overflow-y-auto space-y-1 border-t pt-2">
              {urls.slice(0, 10).map((url, index) => (
                <div key={index} className="text-sm flex items-center gap-2">
                  <CheckCircle2 className="h-3 w-3 text-green-500" />
                  <span className="truncate">{url}</span>
                </div>
              ))}
              {urls.length > 10 && (
                <div className="text-sm text-muted-foreground italic">
                  ...and {urls.length - 10} more URLs
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button 
              variant="outline" 
              onClick={() => {
                setSitemapUrl("");
                setUrls([]);
              }}
            >
              Clear
            </Button>
            <Button onClick={handleStartAnalysis}>
              Start Batch Analysis
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SitemapAnalyzer;
