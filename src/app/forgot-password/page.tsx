"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await apiFetch("/auth/staff/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to process request right now.";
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
            Reset Staff Password
          </h1>
          <p className="text-xs text-[#475569] mt-1">
            Enter your staff email address and we will send you a password reset
            link.
          </p>
        </div>

        {submitted ? (
          <div className="p-3.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-xs space-y-2">
            <div className="flex items-start gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                If an active staff account exists for <strong>{email}</strong>,
                a password reset link has been sent to that inbox.
              </span>
            </div>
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
                Staff Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@actfoundations.org"
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Send Reset Link
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-[#E2E8F0]">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
