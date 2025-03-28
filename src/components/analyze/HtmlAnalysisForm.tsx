
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Zap, Upload, Cog, ChevronDown, ChevronUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisType } from "@/types/analysis";

const htmlSchema = z.object({
  html: z.string().min(50, { message: "HTML content must be at least 50 characters" }),
  analysisType: z.enum(["quick", "standard", "deep"]),
});

type HtmlAnalysisFormProps = {
  onSubmit: (values: z.infer<typeof htmlSchema>) => Promise<void>;
};

const HtmlAnalysisForm = ({ onSubmit }: HtmlAnalysisFormProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const form = useForm<z.infer<typeof htmlSchema>>({
    resolver: zodResolver(htmlSchema),
    defaultValues: {
      html: "",
      analysisType: "quick",
    },
  });

  const handleSubmit = async (values: z.infer<typeof htmlSchema>) => {
    if (!session?.user) {
      toast({
        title: "Authentication required",
        description: "Please log in to analyze HTML content",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    await onSubmit(values);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      form.setValue("html", content);
    };
    reader.readAsText(file);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="html"
          render={({ field }) => (
            <FormItem>
              <FormLabel>HTML Content</FormLabel>
              <div className="mb-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("html-upload")?.click()}
                  className="w-full justify-start"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload HTML File
                </Button>
                <input
                  id="html-upload"
                  type="file"
                  accept=".html,.htm"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
              <FormControl>
                <Textarea
                  placeholder="Paste HTML content here"
                  className="min-h-[200px] font-mono text-sm"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div>
          <button
            type="button"
            className="flex items-center text-sm mb-4 text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <Cog className="mr-2 h-4 w-4" />
            Advanced Options
            {showAdvanced ? (
              <ChevronUp className="ml-2 h-4 w-4" />
            ) : (
              <ChevronDown className="ml-2 h-4 w-4" />
            )}
          </button>
          
          {showAdvanced && (
            <div className="p-4 rounded-md bg-secondary/50 mb-6">
              <FormField
                control={form.control}
                name="analysisType"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel>Analysis Type</FormLabel>
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="quick"
                          checked={field.value === "quick"}
                          onChange={() => field.onChange("quick")}
                          className="w-4 h-4 text-primary"
                        />
                        <span>Quick Analysis</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="standard"
                          checked={field.value === "standard"}
                          onChange={() => field.onChange("standard")}
                          className="w-4 h-4 text-primary"
                        />
                        <span>Standard Analysis</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="deep"
                          checked={field.value === "deep"}
                          onChange={() => field.onChange("deep")}
                          className="w-4 h-4 text-primary"
                        />
                        <span>Deep Analysis</span>
                      </label>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}
        </div>
        
        <div className="flex justify-center">
          <Button type="submit" size="lg" className="w-full sm:w-auto">
            <Zap className="mr-2 h-4 w-4" />
            {form.getValues("analysisType") === "quick" ? "Quick Analysis" : 
             form.getValues("analysisType") === "standard" ? "Standard Analysis" : "Deep Analysis"}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default HtmlAnalysisForm;
