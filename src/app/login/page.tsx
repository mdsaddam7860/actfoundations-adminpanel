"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { ApiClientError, apiFetch, setAuthSession } from "@/lib/api-client";
import { StaffLoginResponse } from "@/types/api";

function StaffLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const resetStatus = searchParams.get("reset");

  const [email, setEmail] = useState("ops@actfoundations.org");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [requires2FA, setRequires2FA] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const bodyPayload: Record<string, string> = {
        email: email.trim().toLowerCase(),
        password,
      };
      if (requires2FA && totpCode.trim()) {
        bodyPayload.totpCode = totpCode.trim();
      }

      const data = await apiFetch<StaffLoginResponse>("/auth/staff/login", {
        method: "POST",
        body: JSON.stringify(bodyPayload),
      });

      if (data.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }

      if (data.accessToken && data.refreshToken && data.user) {
        setAuthSession(data.accessToken, data.refreshToken, data.user);
        router.push("/admin");
      } else {
        setError("Incomplete login response received from server.");
      }
    } catch (err: unknown) {
      if (err instanceof ApiClientError && err.code === "INVALID_2FA_CODE") {
        setError(
          "Invalid 6-digit authenticator code. Please check your app clock and try again."
        );
      } else if (
        err instanceof ApiClientError &&
        err.code === "ACCOUNT_REVOKED"
      ) {
        setError(
          "Your staff account access has been revoked. Contact a Super Admin."
        );
      } else if (err instanceof ApiClientError) {
        setError(
          err.message || "Unable to sign in. Please check your credentials."
        );
      } else {
        setError(
          "Unable to reach the authentication server. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-lg p-6 shadow-xs">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="h-8 w-8 rounded bg-[#14532D] text-white font-bold text-xs flex items-center justify-center">
            AF
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#0F172A]">
              Act Foundations Console
            </h1>
            <p className="text-[11px] text-slate-500">
              {requires2FA
                ? "Two-Factor Authenticator Verification"
                : "Staff & Compliance Authentication"}
            </p>
          </div>
        </div>

        {reason === "revoked" && !error && (
          <div className="mb-4 p-2.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-xs flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Your staff account access has been revoked by a Super Admin.
            </span>
          </div>
        )}

        {resetStatus === "success" && !error && (
          <div className="mb-4 p-2.5 rounded bg-[#DCFCE7] text-[#15803D] text-xs flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              Password updated successfully. Sign in with your new password.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 p-2.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-xs flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {!requires2FA ? (
            <>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Staff Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[11px] font-medium text-[#14532D] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded bg-green-50 border border-green-200 text-[#14532D] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  Enter the 6-digit code from your TOTP Authenticator app.
                </span>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  6-Digit Authenticator Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  autoFocus
                  value={totpCode}
                  onChange={(e) =>
                    setTotpCode(e.target.value.replace(/[^0-9]/g, ""))
                  }
                  placeholder="123456"
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded font-mono text-base tracking-widest text-center tabular-nums focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setRequires2FA(false);
                  setTotpCode("");
                  setError(null);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800"
              >
                <ArrowLeft className="h-3 w-3" /> Back to email & password
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            {requires2FA ? "Verify & Sign In" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function StaffLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-xs text-slate-500">
          Loading...
        </div>
      }
    >
      <StaffLoginForm />
    </Suspense>
  );
}
