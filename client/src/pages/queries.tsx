import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Play, Trash2 } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import type { Query } from "@shared/schema";

export default function Queries() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [queries, setQueries] = useState<string[]>(Array(10).fill(""));

  const user = JSON.parse(localStorage.getItem("aeo_user") || "{}");

  const { data: savedQueries, isLoading } = useQuery<Query[]>({
    queryKey: ["/api/queries"],
  });

  useEffect(() => {
    if (savedQueries && savedQueries.length > 0) {
      const newQueries = Array(10).fill("");
      savedQueries.forEach((q) => {
        if (q.position >= 0 && q.position < 10) {
          newQueries[q.position] = q.queryText;
        }
      });
      setQueries(newQueries);
    }
    if (user.websiteUrl) {
      setWebsiteUrl(user.websiteUrl);
    }
  }, [savedQueries, user.websiteUrl]);

  const saveMutation = useMutation({
    mutationFn: async (data: { websiteUrl: string; queries: string[] }) => {
      return apiRequest("POST", "/api/queries", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your queries have been saved",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/queries"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save queries",
        variant: "destructive",
      });
    },
  });

  const runAnalysisMutation = useMutation({
    mutationFn: async (data: { websiteUrl: string; queries: string[] }) => {
      const response = await apiRequest("POST", "/api/analysis/run", data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({
        title: "Analysis started",
        description: "Your queries are being analyzed across all AI providers",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setLocation(`/results/${data.runId}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start analysis",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!websiteUrl) {
      toast({
        title: "Error",
        description: "Please enter your website URL",
        variant: "destructive",
      });
      return;
    }

    const filledQueries = queries.filter((q) => q.trim() !== "");
    if (filledQueries.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one query",
        variant: "destructive",
      });
      return;
    }

    saveMutation.mutate({ websiteUrl, queries });
  };

  const handleRunAnalysis = () => {
    if (!websiteUrl) {
      toast({
        title: "Error",
        description: "Please enter your website URL",
        variant: "destructive",
      });
      return;
    }

    const filledQueries = queries.filter((q) => q.trim() !== "");
    if (filledQueries.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one query",
        variant: "destructive",
      });
      return;
    }

    runAnalysisMutation.mutate({ websiteUrl, queries: filledQueries });
  };

  const handleQueryChange = (index: number, value: string) => {
    const newQueries = [...queries];
    newQueries[index] = value;
    setQueries(newQueries);
  };

  const handleClearQuery = (index: number) => {
    const newQueries = [...queries];
    newQueries[index] = "";
    setQueries(newQueries);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-queries-title">
          Manage Queries
        </h1>
        <p className="text-muted-foreground mt-2">
          Add up to 10 search queries to monitor your brand visibility
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Website URL</CardTitle>
          <CardDescription>
            Enter your website URL to check if it appears in AI responses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="websiteUrl">Your Website</Label>
            <Input
              id="websiteUrl"
              type="url"
              placeholder="https://yourwebsite.com"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              data-testid="input-website-url"
              className="font-mono"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Search Queries</CardTitle>
          <CardDescription>
            Add 5-10 queries that potential customers might use to find
            businesses like yours
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {queries.map((query, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-medium">
                {index + 1}
              </div>
              <div className="flex-1">
                <Input
                  placeholder={`Query ${index + 1}`}
                  value={query}
                  onChange={(e) => handleQueryChange(index, e.target.value)}
                  data-testid={`input-query-${index}`}
                  maxLength={200}
                />
              </div>
              {query && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleClearQuery(index)}
                  data-testid={`button-clear-query-${index}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          data-testid="button-save-queries"
        >
          {saveMutation.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Save Queries
        </Button>
        <Button
          onClick={handleRunAnalysis}
          disabled={runAnalysisMutation.isPending}
          variant="default"
          data-testid="button-run-analysis"
        >
          {runAnalysisMutation.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Play className="mr-2 h-4 w-4" />
          )}
          Run Analysis
        </Button>
      </div>
    </div>
  );
}
