import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  queryOpenAI,
  queryAnthropic,
  queryGemini,
  checkUrlInResponse,
} from "./ai-providers";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/queries", async (req, res) => {
    try {
      const user = JSON.parse(req.headers["x-user"] as string || "{}");
      if (!user.id) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const queries = await storage.getQueriesByUserId(user.id);
      res.json(queries);
    } catch (error) {
      console.error("Error fetching queries:", error);
      res.status(500).json({ error: "Failed to fetch queries" });
    }
  });

  app.post("/api/queries", async (req, res) => {
    try {
      const user = JSON.parse(req.headers["x-user"] as string || "{}");
      if (!user.id) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { websiteUrl, queries } = req.body;

      if (!websiteUrl || !queries || !Array.isArray(queries)) {
        return res.status(400).json({ error: "Invalid request data" });
      }

      await storage.updateUserWebsiteUrl(user.id, websiteUrl);

      const insertQueries = queries
        .filter((q: string) => q.trim() !== "")
        .map((queryText: string, index: number) => ({
          userId: user.id,
          queryText: queryText.trim(),
          position: index,
        }));

      const savedQueries = await storage.saveQueries(user.id, insertQueries);
      res.json(savedQueries);
    } catch (error) {
      console.error("Error saving queries:", error);
      res.status(500).json({ error: "Failed to save queries" });
    }
  });

  app.post("/api/analysis/run", async (req, res) => {
    try {
      const user = JSON.parse(req.headers["x-user"] as string || "{}");
      if (!user.id) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { websiteUrl, queries } = req.body;

      if (!websiteUrl || !queries || !Array.isArray(queries)) {
        return res.status(400).json({ error: "Invalid request data" });
      }

      const savedQueries = await storage.getQueriesByUserId(user.id);

      const run = await storage.createAnalysisRun({
        userId: user.id,
        websiteUrl,
        status: "pending",
      });

      res.json({ runId: run.id });

      setImmediate(async () => {
        try {
          await storage.updateAnalysisRunStatus(run.id, "running");

          for (let i = 0; i < queries.length; i++) {
            const queryText = queries[i].trim();
            if (!queryText) continue;

            const savedQuery = savedQueries.find(q => q.queryText === queryText && q.position === i);
            const queryId = savedQuery ? savedQuery.id : `temp-${i}`;

            const providers = [
              { name: "openai", fn: queryOpenAI },
              { name: "anthropic", fn: queryAnthropic },
              { name: "gemini", fn: queryGemini },
            ];

            await Promise.all(
              providers.map(async (provider) => {
                try {
                  const response = await provider.fn(queryText);
                  const urlFound = checkUrlInResponse(response, websiteUrl);

                  await storage.createAnalysisResult({
                    runId: run.id,
                    queryId,
                    queryText,
                    provider: provider.name,
                    response,
                    urlFound,
                  });
                } catch (error) {
                  console.error(
                    `Error querying ${provider.name} for "${queryText}":`,
                    error
                  );
                  await storage.createAnalysisResult({
                    runId: run.id,
                    queryId,
                    queryText,
                    provider: provider.name,
                    response: `Error: ${error instanceof Error ? error.message : String(error)}`,
                    urlFound: false,
                  });
                }
              })
            );
          }

          await storage.updateAnalysisRunStatus(
            run.id,
            "completed",
            new Date()
          );
        } catch (error) {
          console.error("Error running analysis:", error);
          await storage.updateAnalysisRunStatus(run.id, "failed", new Date());
        }
      });
    } catch (error) {
      console.error("Error creating analysis run:", error);
      res.status(500).json({ error: "Failed to create analysis run" });
    }
  });

  app.get("/api/analysis/results/:runId", async (req, res) => {
    try {
      const { runId } = req.params;
      const results = await storage.getAnalysisResultsByRunId(runId);
      res.json(results);
    } catch (error) {
      console.error("Error fetching results:", error);
      res.status(500).json({ error: "Failed to fetch results" });
    }
  });

  app.get("/api/analysis/history", async (req, res) => {
    try {
      const user = JSON.parse(req.headers["x-user"] as string || "{}");
      if (!user.id) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const runs = await storage.getAnalysisRunsByUserId(user.id);

      const historyWithStats = await Promise.all(
        runs.map(async (run) => {
          const results = await storage.getAnalysisResultsByRunId(run.id);
          const foundCount = results.filter((r) => r.urlFound).length;
          const uniqueQueries = new Set(results.map((r) => r.queryText));

          return {
            ...run,
            totalQueries: uniqueQueries.size,
            foundCount,
          };
        })
      );

      res.json(historyWithStats);
    } catch (error) {
      console.error("Error fetching history:", error);
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const user = JSON.parse(req.headers["x-user"] as string || "{}");
      if (!user.id) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const queries = await storage.getQueriesByUserId(user.id);
      const runs = await storage.getAnalysisRunsByUserId(user.id);
      const allResults = await storage.getAnalysisResultsByUserId(user.id);

      const totalQueries = queries.length;
      const totalRuns = runs.length;

      const foundCount = allResults.filter((r) => r.urlFound).length;
      const totalChecks = allResults.length;
      const averageVisibility =
        totalChecks > 0 ? (foundCount / totalChecks) * 100 : 0;

      const lastScan = runs.length > 0 ? runs[0].createdAt : null;

      res.json({
        totalQueries,
        totalRuns,
        averageVisibility,
        lastScan,
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
