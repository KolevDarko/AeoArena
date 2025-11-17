import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useLocation } from "wouter";
import type { AnalysisRun } from "@shared/schema";

type HistoryItem = AnalysisRun & {
  totalQueries: number;
  foundCount: number;
};

export default function History() {
  const [, setLocation] = useLocation();

  const { data: history, isLoading } = useQuery<HistoryItem[]>({
    queryKey: ["/api/analysis/history"],
  });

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
        <h1 className="text-3xl font-bold" data-testid="text-history-title">
          Analysis History
        </h1>
        <p className="text-muted-foreground mt-2">
          View past analysis runs and their results
        </p>
      </div>

      {!history || history.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Clock className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No analysis history</h3>
            <p className="text-muted-foreground mb-6">
              Run your first analysis to see results here
            </p>
            <Button onClick={() => setLocation("/queries")} data-testid="button-go-to-queries">
              Go to Queries
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {history.map((run) => {
            const visibilityRate =
              run.totalQueries > 0
                ? Math.round((run.foundCount / (run.totalQueries * 3)) * 100)
                : 0;

            return (
              <Card key={run.id} className="hover-elevate" data-testid={`card-history-${run.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base">
                          Analysis Run
                        </CardTitle>
                        {run.status === "completed" ? (
                          <Badge variant="default" className="bg-green-600">
                            Completed
                          </Badge>
                        ) : run.status === "pending" ? (
                          <Badge variant="secondary">Pending</Badge>
                        ) : (
                          <Badge variant="destructive">Failed</Badge>
                        )}
                      </div>
                      <CardDescription>
                        {run.createdAt ? new Date(run.createdAt).toLocaleString() : 'Unknown date'} •{" "}
                        {run.totalQueries} queries
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation(`/results/${run.id}`)}
                      data-testid={`button-view-results-${run.id}`}
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Results
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      <span className="text-sm">
                        <span className="font-semibold" data-testid={`text-found-count-${run.id}`}>
                          {run.foundCount}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          URLs found
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        <span className="font-semibold">
                          {run.totalQueries * 3 - run.foundCount}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          URLs not found
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-sm text-muted-foreground">
                        Visibility Rate:
                      </span>
                      <span className="text-sm font-semibold" data-testid={`text-visibility-rate-${run.id}`}>
                        {visibilityRate}%
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-mono text-muted-foreground truncate">
                    {run.websiteUrl}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
