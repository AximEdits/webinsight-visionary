
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBatchAnalysis } from "@/hooks/useBatchAnalysis";
import { Upload, FileSpreadsheet, AlertCircle, Check } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CsvUploader = () => {
  const [file, setFile] = useState<File | null>(null);
  const [urls, setUrls] = useState<string[]>([]);
  const [analysisType, setAnalysisType] = useState<"quick" | "standard" | "deep">("quick");
  const [error, setError] = useState("");
  const [isPreview, setIsPreview] = useState(false);
  const { startBatchAnalysis } = useBatchAnalysis();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (selectedFile.type !== "text/csv" && !selectedFile.name.endsWith(".csv")) {
      setError("Please upload a CSV file");
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError("");
    parseCSV(selectedFile);
  };

  const parseCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (!evt.target?.result) return;
      
      try {
        const content = evt.target.result as string;
        const lines = content.split(/\r\n|\n/);
        
        // Assume the first line is a header, look for a URL column
        const header = lines[0].split(',');
        const urlColumnIndex = header.findIndex(col => 
          col.toLowerCase().includes('url') || 
          col.toLowerCase().includes('link') || 
          col.toLowerCase().includes('address')
        );
        
        if (urlColumnIndex === -1) {
          setError("Could not find a URL column in the CSV. Please ensure your CSV has a column with 'url', 'link', or 'address' in the header.");
          return;
        }
        
        // Parse URLs from the identified column
        const extractedUrls = [];
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          
          const columns = lines[i].split(',');
          if (columns.length <= urlColumnIndex) continue;
          
          const url = columns[urlColumnIndex].trim().replace(/^"|"$/g, '');
          if (url) extractedUrls.push(url);
        }
        
        if (extractedUrls.length === 0) {
          setError("No valid URLs found in the CSV file");
          return;
        }
        
        setUrls(extractedUrls);
        setIsPreview(true);
        setError("");
      } catch (e) {
        console.error("Error parsing CSV:", e);
        setError("Error parsing CSV file. Please check the format.");
      }
    };
    
    reader.readAsText(file);
  };

  const handleStartAnalysis = () => {
    if (urls.length === 0) {
      setError("No URLs to analyze");
      return;
    }
    
    startBatchAnalysis(urls.map(url => ({ url, analysisType })), analysisType);
  };

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isPreview ? (
        <div className="space-y-4">
          <div className="p-4 border rounded-md bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <FileSpreadsheet className="h-5 w-5 text-primary" />
              <span className="font-medium">{file?.name}</span>
              <span className="text-sm text-muted-foreground">({urls.length} URLs found)</span>
            </div>
            
            <div className="max-h-[200px] overflow-y-auto space-y-1 border-t pt-2">
              {urls.slice(0, 10).map((url, index) => (
                <div key={index} className="text-sm flex items-center gap-2">
                  <Check className="h-3 w-3 text-green-500" />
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

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-full sm:w-1/3">
              <label htmlFor="csv-analysis-type" className="text-sm font-medium block mb-2">
                Analysis Depth
              </label>
              <Select value={analysisType} onValueChange={(value) => setAnalysisType(value as "quick" | "standard" | "deep")}>
                <SelectTrigger id="csv-analysis-type">
                  <SelectValue placeholder="Select analysis type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="quick">Quick Analysis</SelectItem>
                  <SelectItem value="standard">Standard Analysis</SelectItem>
                  <SelectItem value="deep">Deep Analysis</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full sm:w-2/3 flex justify-end sm:self-end gap-2">
              <Button variant="outline" onClick={() => {
                setFile(null);
                setUrls([]);
                setIsPreview(false);
              }}>
                Cancel
              </Button>
              <Button onClick={handleStartAnalysis} className="flex items-center gap-2">
                Start Batch Analysis
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
          <input
            type="file"
            id="csv-upload"
            className="hidden"
            accept=".csv"
            onChange={handleFileChange}
          />
          <label
            htmlFor="csv-upload"
            className="cursor-pointer flex flex-col items-center justify-center"
          >
            <Upload className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-medium text-lg mb-2">Upload CSV File</h3>
            <p className="text-muted-foreground mb-4 max-w-sm mx-auto">
              Upload a CSV file with a column containing URLs to analyze. The file should have a header row with a column named "URL", "Link", or "Address".
            </p>
            <Button type="button" variant="outline" className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              Select CSV File
            </Button>
          </label>
        </div>
      )}
    </div>
  );
};

export default CsvUploader;
