"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missingParams = !email || !token;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch("/auth/staff/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email,
          token,
          newPassword,
        }),
      });
      router.push("/login?reset=success");
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Invalid or expired password reset link.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white border border-[#E2E8F0] rounded-lg shadow-sm p-6 space-y-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#14532D]">
            Act Foundations Admin
          </p>
          <h1 className="text-lg font-bold text-[#0F172A] mt-0.5">
            Set New Password
          </h1>
          {email && (
            <p className="text-xs text-[#475569] mt-1">
              Resetting password for{" "}
              <strong className="font-mono">{email}</strong>
            </p>
          )}
        </div>

        {missingParams ? (
          <div className="p-3 rounded bg-[#FEE2E2] text-[#B91C1C] text-xs flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              This reset link is incomplete or invalid. Please request a new
              password reset link.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            {error && (
              <div className="p-2.5 rounded bg-[#FEE2E2] text-[#B91C1C] font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                New Password (min 8 chars)
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Confirm New Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Update Password
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-[#E2E8F0]">
          <Link
            href="/login"
            className="text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-xs text-slate-500">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
