import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, CheckCircle2, Clock, Search } from "lucide-react";

type DashboardStats = {
  totalQueries: number;
  totalRuns: number;
  averageVisibility: number;
  lastScan: string | null;
};

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const statCards = [
    {
      title: "Total Queries",
      value: stats?.totalQueries ?? 0,
      icon: Search,
      testId: "stat-total-queries",
    },
    {
      title: "Analysis Runs",
      value: stats?.totalRuns ?? 0,
      icon: Activity,
      testId: "stat-total-runs",
    },
    {
      title: "Avg. Visibility",
      value: stats?.averageVisibility
        ? `${Math.round(stats.averageVisibility)}%`
        : "0%",
      icon: CheckCircle2,
      testId: "stat-avg-visibility",
    },
    {
      title: "Last Scan",
      value: stats?.lastScan
        ? new Date(stats.lastScan).toLocaleDateString()
        : "Never",
      icon: Clock,
      testId: "stat-last-scan",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-2">
          Monitor your brand's visibility across AI search platforms
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <div
                  className="text-2xl font-bold tabular-nums"
                  data-testid={stat.testId}
                >
                  {stat.value}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
              1
            </div>
            <div>
              <h3 className="font-semibold mb-1">Add your queries</h3>
              <p className="text-sm text-muted-foreground">
                Go to the Queries page and add 5-10 search queries that are
                relevant to your business.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
              2
            </div>
            <div>
              <h3 className="font-semibold mb-1">Set your website URL</h3>
              <p className="text-sm text-muted-foreground">
                Make sure your website URL is configured so we can check if it
                appears in AI responses.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
              3
            </div>
            <div>
              <h3 className="font-semibold mb-1">Run your analysis</h3>
              <p className="text-sm text-muted-foreground">
                Click "Run Analysis" to query OpenAI, Anthropic, and Google
                Gemini and see where your brand appears.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
