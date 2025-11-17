import {
  type User,
  type InsertUser,
  type Query,
  type InsertQuery,
  type AnalysisRun,
  type InsertAnalysisRun,
  type AnalysisResult,
  type InsertAnalysisResult,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserWebsiteUrl(userId: string, websiteUrl: string): Promise<void>;

  getQueriesByUserId(userId: string): Promise<Query[]>;
  saveQueries(userId: string, queries: InsertQuery[]): Promise<Query[]>;
  deleteQueriesByUserId(userId: string): Promise<void>;

  createAnalysisRun(run: InsertAnalysisRun): Promise<AnalysisRun>;
  getAnalysisRun(id: string): Promise<AnalysisRun | undefined>;
  updateAnalysisRunStatus(
    id: string,
    status: string,
    completedAt?: Date
  ): Promise<void>;
  getAnalysisRunsByUserId(userId: string): Promise<AnalysisRun[]>;

  createAnalysisResult(result: InsertAnalysisResult): Promise<AnalysisResult>;
  getAnalysisResultsByRunId(runId: string): Promise<AnalysisResult[]>;
  getAnalysisResultsByUserId(userId: string): Promise<AnalysisResult[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private queries: Map<string, Query>;
  private analysisRuns: Map<string, AnalysisRun>;
  private analysisResults: Map<string, AnalysisResult>;

  constructor() {
    this.users = new Map();
    this.queries = new Map();
    this.analysisRuns = new Map();
    this.analysisResults = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, websiteUrl: insertUser.websiteUrl || null };
    this.users.set(id, user);
    return user;
  }

  async updateUserWebsiteUrl(userId: string, websiteUrl: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.websiteUrl = websiteUrl;
      this.users.set(userId, user);
    }
  }

  async getQueriesByUserId(userId: string): Promise<Query[]> {
    return Array.from(this.queries.values())
      .filter((q) => q.userId === userId)
      .sort((a, b) => a.position - b.position);
  }

  async saveQueries(userId: string, queries: InsertQuery[]): Promise<Query[]> {
    await this.deleteQueriesByUserId(userId);

    const savedQueries: Query[] = [];
    for (const insertQuery of queries) {
      const id = randomUUID();
      const query: Query = {
        ...insertQuery,
        id,
        createdAt: new Date(),
      };
      this.queries.set(id, query);
      savedQueries.push(query);
    }
    return savedQueries;
  }

  async deleteQueriesByUserId(userId: string): Promise<void> {
    const userQueries = await this.getQueriesByUserId(userId);
    userQueries.forEach((q) => this.queries.delete(q.id));
  }

  async createAnalysisRun(insertRun: InsertAnalysisRun): Promise<AnalysisRun> {
    const id = randomUUID();
    const run: AnalysisRun = {
      id,
      userId: insertRun.userId,
      websiteUrl: insertRun.websiteUrl,
      status: insertRun.status || "pending",
      createdAt: new Date(),
      completedAt: null,
    };
    this.analysisRuns.set(id, run);
    return run;
  }

  async getAnalysisRun(id: string): Promise<AnalysisRun | undefined> {
    return this.analysisRuns.get(id);
  }

  async updateAnalysisRunStatus(
    id: string,
    status: string,
    completedAt?: Date
  ): Promise<void> {
    const run = this.analysisRuns.get(id);
    if (run) {
      run.status = status;
      if (completedAt) {
        run.completedAt = completedAt;
      }
      this.analysisRuns.set(id, run);
    }
  }

  async getAnalysisRunsByUserId(userId: string): Promise<AnalysisRun[]> {
    return Array.from(this.analysisRuns.values())
      .filter((run) => run.userId === userId)
      .sort((a, b) => {
        const aTime = a.createdAt ? a.createdAt.getTime() : 0;
        const bTime = b.createdAt ? b.createdAt.getTime() : 0;
        return bTime - aTime;
      });
  }

  async createAnalysisResult(
    insertResult: InsertAnalysisResult
  ): Promise<AnalysisResult> {
    const id = randomUUID();
    const result: AnalysisResult = {
      id,
      runId: insertResult.runId,
      queryId: insertResult.queryId,
      queryText: insertResult.queryText,
      provider: insertResult.provider,
      response: insertResult.response,
      urlFound: insertResult.urlFound || false,
      createdAt: new Date(),
    };
    this.analysisResults.set(id, result);
    return result;
  }

  async getAnalysisResultsByRunId(runId: string): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values()).filter(
      (result) => result.runId === runId
    );
  }

  async getAnalysisResultsByUserId(userId: string): Promise<AnalysisResult[]> {
    const userRuns = await this.getAnalysisRunsByUserId(userId);
    const runIds = new Set(userRuns.map((run) => run.id));

    return Array.from(this.analysisResults.values()).filter((result) =>
      runIds.has(result.runId)
    );
  }
}

export const storage = new MemStorage();
