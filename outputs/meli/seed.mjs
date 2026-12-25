import { PrismaClient } from "@prisma/client";
import { defaults } from "./lib/defaults.ts";
const db = new PrismaClient();
await db.site.upsert({
  where: { id: 1 },
  create: { id: 1, data: defaults },
  update: {},
});
await db.$disconnect();
