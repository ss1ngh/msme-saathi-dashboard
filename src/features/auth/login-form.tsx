"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ password }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
      if (!response.ok) {
        setError(payload?.error?.message ?? "Sign-in failed. Try again.");
        return;
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("The server could not be reached. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="dashboard-password" className="text-[12.5px] font-medium text-ink">
          Dashboard password
        </label>
        <input
          id="dashboard-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="h-10 w-full rounded-xl border border-line bg-white px-3 text-[13.5px] text-ink outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      </div>
      {error ? (
        <p role="alert" className="text-[12.5px] font-medium text-[#A83232]">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={busy || password.length === 0}
        className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#2563EB] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1D4FD8] disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
