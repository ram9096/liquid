import type { FastifyInstance } from "fastify";

export type HealthChecks = Record<string, () => Promise<unknown>>;

async function withTimeout(check: () => Promise<unknown>, ms = 2000) {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("timeout")), ms);
  });
  try {
    await Promise.race([check(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function registerHealth(app: FastifyInstance, checks: HealthChecks) {
  app.get("/health/live", async () => ({ status: "ok" }));

  app.get("/health/ready", async (_req, reply) => {
    const results = await Promise.all(
      Object.entries(checks).map(async ([name, check]) => {
        try {
          await withTimeout(check);
          return [name, "up"] as const;
        } catch {
          return [name, "down"] as const;
        }
      }),
    );
    const ok = results.every(([, state]) => state === "up");
    return reply.code(ok ? 200 : 503).send({
      status: ok ? "ok" : "unavailable",
      checks: Object.fromEntries(results),
    });
  });
}