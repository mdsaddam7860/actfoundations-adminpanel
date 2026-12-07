'use client';

import React, { useEffect, useState } from 'react';
import { Layers, ShieldAlert, ExternalLink } from 'lucide-react';
import { StaffUser } from '@/types/api';
import { getApiBaseUrl, getStoredTokens, getStoredUser } from '@/lib/api-client';

export default function QueuesMonitorPage() {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    setUser(getStoredUser<StaffUser>());
    const { accessToken } = getStoredTokens();
    if (accessToken) setToken(accessToken);
  }, []);

  const role = user?.role || 'SUPER_ADMIN';
  const isSuperAdmin = role === 'SUPER_ADMIN';
  const bullBoardUrl = `${getApiBaseUrl()}/admin/queues`;

  if (!isSuperAdmin) {
    return (
      <div className="bg-white border border-[#FEE2E2] rounded-lg p-6 text-xs space-y-2 max-w-xl">
        <div className="flex items-center gap-2 text-[#B91C1C] font-bold text-sm">
          <ShieldAlert className="h-4 w-4" /> Restricted to SUPER_ADMIN
        </div>
        <p className="text-slate-600">
          BullMQ queue inspection and job retries (<code>post-payment</code>, <code>proof-dispatch</code>, <code>abandoned-checkout</code>) require{' '}
          <strong>SUPER_ADMIN</strong> privileges.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">BullMQ Background Queue Monitor</h1>
          <p className="text-xs text-[#475569]">
            Monitors <code>post-payment</code>, <code>proof-dispatch</code>, and <code>abandoned-checkout</code> queues via Bull Board.
          </p>
        </div>

        <a
          href={bullBoardUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] text-white text-xs font-semibold"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Open Bull Board in New Tab
        </a>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 text-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Layers className="h-4 w-4 text-[#14532D]" />
            <span>Endpoint:</span>
            <code className="font-mono text-[#14532D]">{bullBoardUrl}</code>
          </div>
          <span className="text-[11px] text-slate-500">
            Bearer Token Attached: {token ? 'Yes' : 'Demo Session'}
          </span>
        </div>

        <iframe
          src={bullBoardUrl}
          title="BullMQ Bull Board Queue Monitor"
          className="w-full h-[640px] rounded border border-[#E2E8F0] bg-[#F8FAFC]"
        />
      </div>
    </div>
  );
}
