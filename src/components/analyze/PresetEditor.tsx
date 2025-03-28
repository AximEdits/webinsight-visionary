
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { X, Check, ChevronsUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePresets } from "@/hooks/usePresets";
import { AnalysisPreset, AnalysisConfiguration } from "@/types/analysis";

const presetTypes = [
  { value: "blog", label: "Blog Post" },
  { value: "landing", label: "Landing Page" },
  { value: "product", label: "Product Description" },
  { value: "news", label: "News Article" },
  { value: "technical", label: "Technical Documentation" },
  { value: "custom", label: "Custom" },
];

const focusAreas = [
  { value: "seo", label: "SEO" },
  { value: "readability", label: "Readability" },
  { value: "engagement", label: "Engagement" },
  { value: "conversion", label: "Conversion" },
  { value: "clarity", label: "Clarity" },
  { value: "persuasion", label: "Persuasion" },
  { value: "factualPresentation", label: "Factual Presentation" },
  { value: "accuracy", label: "Accuracy" },
  { value: "structure", label: "Structure" },
];

const analysisDepths = [
  { value: "quick", label: "Quick (less detail, faster)" },
  { value: "standard", label: "Standard (balanced)" },
  { value: "deep", label: "Deep (more detail, slower)" },
];

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  description: z.string().optional(),
  preset_type: z.enum(["blog", "landing", "product", "news", "technical", "custom"]),
  is_public: z.boolean().default(false),
  configuration: z.object({
    focusAreas: z.array(z.string()).min(1, { message: "Select at least one focus area" }),
    analysisDepth: z.enum(["quick", "standard", "deep"]),
    audienceType: z.string().min(1, { message: "Audience type is required" }),
    industryContext: z.string().min(1, { message: "Industry context is required" }),
  }),
});

type FormValues = z.infer<typeof formSchema>;

export default function PresetEditor({ 
  preset, 
  onSaveComplete 
}: { 
  preset: AnalysisPreset | null;
  onSaveComplete: () => void;
}) {
  const { createPreset, updatePreset, isCreating, isUpdating } = usePresets();
  const [open, setOpen] = useState(false);

  const defaultValues: FormValues = preset ? {
    name: preset.name,
    description: preset.description || "",
    preset_type: preset.preset_type,
    is_public: preset.is_public,
    configuration: {
      focusAreas: preset.configuration.focusAreas,
      analysisDepth: preset.configuration.analysisDepth,
      audienceType: preset.configuration.audienceType,
      industryContext: preset.configuration.industryContext,
    }
  } : {
    name: "",
    description: "",
    preset_type: "custom",
    is_public: false,
    configuration: {
      focusAreas: ["readability", "seo"],
      analysisDepth: "standard",
      audienceType: "general",
      industryContext: "general",
    }
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmit = (values: FormValues) => {
    if (preset) {
      // Ensure we're passing a valid AnalysisPreset type when updating
      updatePreset({
        ...preset,
        name: values.name,
        description: values.description || null,
        preset_type: values.preset_type,
        is_public: values.is_public,
        configuration: values.configuration as AnalysisConfiguration
      });
    } else {
      // Ensure we're passing a valid type when creating
      createPreset({
        name: values.name,
        description: values.description || null,
        preset_type: values.preset_type,
        is_public: values.is_public,
        configuration: values.configuration as AnalysisConfiguration
      });
    }
    onSaveComplete();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Name</FormLabel>
              <FormControl>
                <Input placeholder="My Analysis Template" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Describe the purpose of this template" 
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="preset_type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a content type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {presetTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="configuration.focusAreas"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Focus Areas</FormLabel>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between"
                    >
                      {field.value.length > 0
                        ? `${field.value.length} areas selected`
                        : "Select focus areas"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search focus areas..." />
                    <CommandEmpty>No focus area found.</CommandEmpty>
                    <CommandGroup>
                      {focusAreas.map((area) => (
                        <CommandItem
                          value={area.value}
                          key={area.value}
                          onSelect={() => {
                            const newValues = field.value.includes(area.value)
                              ? field.value.filter((value) => value !== area.value)
                              : [...field.value, area.value];
                            
                            form.setValue("configuration.focusAreas", newValues);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              field.value.includes(area.value)
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          {area.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              <div className="flex flex-wrap gap-1 mt-1">
                {field.value.map(area => {
                  const areaObj = focusAreas.find(a => a.value === area);
                  return (
                    <Badge
                      key={area}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {areaObj?.label || area}
                      <button
                        type="button"
                        className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                        onClick={() => {
                          form.setValue(
                            "configuration.focusAreas",
                            field.value.filter(v => v !== area)
                          );
                        }}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="configuration.analysisDepth"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Analysis Depth</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select analysis depth" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {analysisDepths.map(depth => (
                    <SelectItem key={depth.value} value={depth.value}>
                      {depth.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="configuration.audienceType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Audience</FormLabel>
              <FormControl>
                <Input placeholder="general, technical, beginners..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="configuration.industryContext"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Industry Context</FormLabel>
              <FormControl>
                <Input placeholder="technology, healthcare, education..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="is_public"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
              <div className="space-y-0.5">
                <FormLabel>Public Template</FormLabel>
                <FormDescription>
                  Make this template available to all users
                </FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
            </FormItem>
          )}
        />
        
        <div className="flex justify-end space-x-2">
          <Button 
            type="button" 
            variant="outline"
            onClick={onSaveComplete}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isCreating || isUpdating}
          >
            {preset ? 'Update Template' : 'Create Template'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
