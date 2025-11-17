import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { SiOpenai, SiGoogle } from "react-icons/si";
import type { AnalysisResult } from "@shared/schema";

type GroupedResults = {
  [queryText: string]: {
    openai?: AnalysisResult;
    anthropic?: AnalysisResult;
    gemini?: AnalysisResult;
  };
};

export default function Results() {
  const [, params] = useRoute("/results/:runId");
  const runId = params?.runId;

  const { data: results, isLoading } = useQuery<AnalysisResult[]>({
    queryKey: ["/api/analysis/results", runId],
    enabled: !!runId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data || data.length === 0) return 2000;
      return false;
    },
  });

  const groupedResults: GroupedResults = {};
  if (results) {
    results.forEach((result) => {
      if (!groupedResults[result.queryText]) {
        groupedResults[result.queryText] = {};
      }
      groupedResults[result.queryText][
        result.provider as "openai" | "anthropic" | "gemini"
      ] = result;
    });
  }

  const highlightUrl = (text: string, url: string) => {
    if (!url) return text;
    const urlPattern = new RegExp(
      url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "gi"
    );
    const parts = text.split(urlPattern);
    const matches = text.match(urlPattern) || [];

    return (
      <>
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {matches[i] && (
              <mark className="bg-green-200 dark:bg-green-900 font-mono font-semibold px-1 rounded">
                {matches[i]}
              </mark>
            )}
          </span>
        ))}
      </>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const queryCount = results ? Object.keys(groupedResults).length : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-results-title">
          Analysis Results
        </h1>
        <p className="text-muted-foreground mt-2">
          {queryCount > 0
            ? `Viewing results for ${queryCount} ${
                queryCount === 1 ? "query" : "queries"
              }`
            : "Loading results..."}
        </p>
      </div>

      {queryCount === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center space-y-2">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">
                Analyzing your queries across AI providers...
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedResults).map(([queryText, providers]) => (
            <Card key={queryText}>
              <CardHeader>
                <CardTitle className="text-lg" data-testid={`text-query-${queryText}`}>
                  "{queryText}"
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 lg:grid-cols-3">
                  <ProviderResultCard
                    provider="OpenAI"
                    icon={<SiOpenai className="h-5 w-5" />}
                    result={providers.openai}
                    queryText={queryText}
                    highlightUrl={highlightUrl}
                  />
                  <ProviderResultCard
                    provider="Anthropic"
                    icon={
                      <div className="h-5 w-5 rounded bg-foreground text-background flex items-center justify-center text-xs font-bold">
                        A
                      </div>
                    }
                    result={providers.anthropic}
                    queryText={queryText}
                    highlightUrl={highlightUrl}
                  />
                  <ProviderResultCard
                    provider="Google Gemini"
                    icon={<SiGoogle className="h-5 w-5" />}
                    result={providers.gemini}
                    queryText={queryText}
                    highlightUrl={highlightUrl}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function ProviderResultCard({
  provider,
  icon,
  result,
  queryText,
  highlightUrl,
}: {
  provider: string;
  icon: React.ReactNode;
  result?: AnalysisResult;
  queryText: string;
  highlightUrl: (text: string, url: string) => React.ReactNode;
}) {
  const user = JSON.parse(localStorage.getItem("aeo_user") || "{}");
  const websiteUrl = user.websiteUrl || "";

  return (
    <div className="border rounded-md p-4 space-y-3" data-testid={`card-${provider.toLowerCase().replace(/\s+/g, "-")}-${queryText}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-semibold">{provider}</span>
        </div>
        {result ? (
          result.urlFound ? (
            <Badge variant="default" className="bg-green-600 hover:bg-green-700" data-testid={`badge-found-${provider.toLowerCase()}`}>
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Found
            </Badge>
          ) : (
            <Badge variant="secondary" data-testid={`badge-not-found-${provider.toLowerCase()}`}>
              <XCircle className="h-3 w-3 mr-1" />
              Not Found
            </Badge>
          )
        ) : (
          <Badge variant="outline">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            Loading
          </Badge>
        )}
      </div>
      {result && (
        <div className="text-sm text-muted-foreground max-h-40 overflow-y-auto bg-muted/50 p-3 rounded-md">
          <p className="whitespace-pre-wrap break-words" data-testid={`text-response-${provider.toLowerCase()}`}>
            {highlightUrl(result.response, websiteUrl)}
          </p>
        </div>
      )}
    </div>
  );
}
