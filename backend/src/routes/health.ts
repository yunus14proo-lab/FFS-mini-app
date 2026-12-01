import { Router } from "express";
import { describeConfig, telegramConfigured } from "../config/env.js";
import { getRepo } from "../db/index.js";
import { asyncHandler } from "../middleware/errors.js";

export const healthRouter: Router = Router();

const startedAt = Date.now();

healthRouter.get(
  "/health",
  asyncHandler(async (_req, res) => {
    const repo = getRepo();
    const dbAlive = await repo.ping();

    res.json({
      ok: dbAlive,
      service: "ffs-backend",
      uptimeSec: Math.round((Date.now() - startedAt) / 1000),
      storage: repo.kind,
      dbAlive,
      kitchenGroup: telegramConfigured ? "connected" : "not-configured",
      config: describeConfig(repo.kind),
    });
  }),
);
