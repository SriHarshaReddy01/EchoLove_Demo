import { PrismaClient } from "@prisma/client";

import { env } from "../env";

const prismaClientSingleton = () =>
  new PrismaClient({
    datasources: {
      db: { url: env.DATABASE_URL },
    },
    log: ["error", "warn"],
    errorFormat: "pretty",
  });

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: ReturnType<typeof prismaClientSingleton> | undefined;
}

export const db = globalThis.prismaGlobal ?? prismaClientSingleton();

if (env.NODE_ENV !== "production") globalThis.prismaGlobal = db;
