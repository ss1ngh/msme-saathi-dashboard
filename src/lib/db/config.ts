import type { DataConnectionState, DataSourceKind } from "@/types/common";
import type { ProgrammeRepository } from "@/lib/repositories/types";
import { DataSourceError } from "@/lib/db/errors";
import { createApiRepository, isApiConfigValid } from "@/lib/repositories/api-repository";
import { createDemoRepository } from "@/lib/repositories/demo-repository";
import { createLiveRepository } from "@/lib/repositories/live-repository";

/**
 * DATA_SOURCE=demo (default) serves clearly labelled illustrative data.
 * DATA_SOURCE=api serves live data from the mobile API (API_BASE_URL + DASHBOARD_API_KEY).
 * DATA_SOURCE=postgres serves live data from DATABASE_URL and never falls back.
 */
export function getRequestedDataSource(): DataSourceKind {
  const raw = process.env.DATA_SOURCE?.trim().toLowerCase();
  if (!raw || raw === "demo") return "demo";
  return "live";
}

function isApiSource(): boolean {
  return process.env.DATA_SOURCE?.trim().toLowerCase() === "api";
}

export function isDataSourceConfigValid(): boolean {
  const raw = process.env.DATA_SOURCE?.trim().toLowerCase();
  return !raw || raw === "demo" || raw === "api" || raw === "postgres" || raw === "live";
}

export function getConnectionState(): DataConnectionState {
  if (!isDataSourceConfigValid()) return "unavailable";
  const requested = getRequestedDataSource();
  if (requested === "demo") return "demo";
  if (isApiSource()) return isApiConfigValid() ? "live" : "unavailable";
  return process.env.DATABASE_URL?.trim() ? "live" : "unavailable";
}

// Cached on globalThis so dev hot reloads and route handlers reuse one repository/pool.
const globalStore = globalThis as unknown as {
  __msmeSaathiRepository?: ProgrammeRepository;
};

export async function getRepository(): Promise<ProgrammeRepository> {
  if (globalStore.__msmeSaathiRepository) return globalStore.__msmeSaathiRepository;

  if (!isDataSourceConfigValid()) {
    throw new DataSourceError(
      "CONFIG",
      "DATA_SOURCE is not recognised. Use DATA_SOURCE=demo, DATA_SOURCE=api or DATA_SOURCE=postgres.",
    );
  }

  if (getRequestedDataSource() === "demo") {
    globalStore.__msmeSaathiRepository = createDemoRepository();
  } else if (isApiSource()) {
    if (!isApiConfigValid()) {
      throw new DataSourceError(
        "CONFIG",
        "API data source is selected but API_BASE_URL or DASHBOARD_API_KEY is not configured on the server.",
      );
    }
    globalStore.__msmeSaathiRepository = createApiRepository();
  } else {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new DataSourceError(
        "CONFIG",
        "Live data is selected but DATABASE_URL is not configured. Add the PostgreSQL connection string to the server environment.",
      );
    }
    globalStore.__msmeSaathiRepository = createLiveRepository(connectionString);
  }

  return globalStore.__msmeSaathiRepository;
}
