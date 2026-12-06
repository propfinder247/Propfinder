import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const shared = globalThis as unknown as { propfinderDb?: PrismaClient };
export const db =
  shared.propfinderDb ??
  new PrismaClient({
    adapter: new PrismaPg({
      connectionString:
        process.env.DATABASE_URL ??
        "postgresql://unused:unused@localhost:5432/unused",
    }),
  });
if (process.env.NODE_ENV !== "production") shared.propfinderDb = db;
