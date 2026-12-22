import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/login-form";
import { isPasswordConfigured, safeNextPath } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const nextParam = Array.isArray(params.next) ? params.next[0] : params.next;
  const configured = isPasswordConfigured();

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-10">
      <div className="card-surface rounded-2xl p-6 sm:p-8">
        <p className="text-[11.5px] font-medium text-subtle">MSME Saathi</p>
        <h1 className="mt-1 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-navy">
          Programme dashboard
        </h1>
        {configured ? (
          <LoginForm nextPath={safeNextPath(nextParam)} />
        ) : (
          <div className="mt-5 rounded-xl border border-[#F0CFCF] bg-[#FEF6F6] p-4 text-[12.5px] leading-relaxed text-[#7F2D2D]">
            <p className="font-semibold text-[#A83232]">Access is disabled</p>
            <p className="mt-1">
              DASHBOARD_PASSWORD is not configured on the server. Set it in the server environment and restart the
              dashboard to enable sign-in.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
