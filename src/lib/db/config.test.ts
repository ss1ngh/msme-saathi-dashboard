import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getConnectionState, getRepository } from "@/lib/db/config";
import { DataSourceError } from "@/lib/db/errors";

const globalStore = globalThis as unknown as {
  __msmeSaathiRepository?: unknown;
};

describe("data source configuration", () => {
  beforeEach(() => {
    globalStore.__msmeSaathiRepository = undefined;
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    globalStore.__msmeSaathiRepository = undefined;
    vi.unstubAllEnvs();
  });

  it("defaults to the explicitly labelled demo adapter", async () => {
    vi.stubEnv("DATA_SOURCE", "");
    vi.stubEnv("DATABASE_URL", "");
    expect(getConnectionState()).toBe("demo");
    const repo = await getRepository();
    expect(repo.dataSource).toBe("demo");
  });

  it("reports live mode only when DATA_SOURCE=postgres and DATABASE_URL are both set", () => {
    vi.stubEnv("DATA_SOURCE", "postgres");
    vi.stubEnv("DATABASE_URL", "");
    expect(getConnectionState()).toBe("unavailable");

    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@localhost:5432/example");
    expect(getConnectionState()).toBe("live");
  });

  it("fails closed when live mode is selected without a connection string", async () => {
    vi.stubEnv("DATA_SOURCE", "postgres");
    vi.stubEnv("DATABASE_URL", "");
    await expect(getRepository()).rejects.toBeInstanceOf(DataSourceError);
    await expect(getRepository()).rejects.toMatchObject({ code: "CONFIG" });
  });

  it("marks an unrecognised DATA_SOURCE as unavailable rather than guessing", async () => {
    vi.stubEnv("DATA_SOURCE", "mongodb");
    expect(getConnectionState()).toBe("unavailable");
    await expect(getRepository()).rejects.toMatchObject({ code: "CONFIG" });
  });
});
