import Fastify from "fastify";
import { registerHealth } from "../src/index";

const app = Fastify();
registerHealth(app, { db: async () => { throw new Error("no db"); } });

for (const url of ["/health/live", "/health/ready"]) {
  const res = await app.inject(url);
  console.log(url, res.statusCode, res.body);
}
await app.close();