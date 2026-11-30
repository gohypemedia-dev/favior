import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dns from "node:dns";

// Ensure DNS resolution for Neon database on Windows when local router DNS fails
if (typeof dns !== "undefined" && typeof dns.lookup === "function") {
  const customDnsServers = ["8.8.8.8", "1.1.1.1", "8.8.4.4"];
  try {
    dns.setServers(customDnsServers);
  } catch {}

  const originalLookup = dns.lookup;
  (dns as any).lookup = function (
    hostname: string,
    options: any,
    callback: (err: any, address?: any, family?: any) => void
  ) {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }

    if (typeof hostname === "string" && hostname.includes("neon.tech")) {
      dns.resolve4(hostname, (err, addresses) => {
        if (!err && addresses && addresses.length > 0) {
          if (options && options.all) {
            return callback(
              null,
              addresses.map((a) => ({ address: a, family: 4 }))
            );
          }
          return callback(null, addresses[0], 4);
        }
        originalLookup(hostname, options, callback);
      });
    } else {
      originalLookup(hostname, options, callback);
    }
  };
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL or POSTGRES_PRISMA_URL is not configured");
  }

  const url = new URL(databaseUrl);
  const sslMode = url.searchParams.get("sslmode");
  if (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca") {
    url.searchParams.set("sslmode", "verify-full");
  }

  return url.toString();
}

export function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: getDatabaseUrl(),
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getDbInstance(): PrismaClient {
  if (process.env.NODE_ENV !== "production" && globalForPrisma.prisma) {
    if (
      typeof (globalForPrisma.prisma as any).heroBanner === "undefined" ||
      typeof (globalForPrisma.prisma as any).creatorVideo === "undefined"
    ) {
      globalForPrisma.prisma = undefined;
    }
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }

  return globalForPrisma.prisma;
}

export const db = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const instance = getDbInstance();
    const value = (instance as any)[prop];
    if (typeof value === "function") {
      return value.bind(instance);
    }
    return value;
  },
  has(_target, prop) {
    const instance = getDbInstance();
    return prop in instance;
  },
});
