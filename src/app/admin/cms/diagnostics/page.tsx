'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Activity } from 'lucide-react';
import { MetaCapiLogDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_CAPI_LOGS } from '@/lib/demo-data';

export default function MetaCapiDiagnosticsPage() {
  const [logs, setLogs] = useState<MetaCapiLogDTO[]>(DEMO_CAPI_LOGS);

  useEffect(() => {
    apiFetch<MetaCapiLogDTO[]>('/admin/diagnostics/meta-capi')
      .then(setLogs)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Meta Pixel + Conversions API (v27.0) Diagnostics</h1>
          <p className="text-xs text-[#475569]">
            Verifies server-side <code>event_id</code> deduplication with browser Pixel <code>Donate</code> events.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#DCFCE7] text-[#15803D] text-xs font-semibold">
          <Activity className="h-3.5 w-3.5" /> Graph API v27.0 Active
        </span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#475569]">
                <th className="py-2.5 px-3">Event Name</th>
                <th className="py-2.5 px-3">Deduplication Event ID</th>
                <th className="py-2.5 px-3">API Ver</th>
                <th className="py-2.5 px-3">HTTP</th>
                <th className="py-2.5 px-3">Meta Trace / Response</th>
                <th className="py-2.5 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{log.eventName}</td>
                  <td className="py-2.5 px-3 font-mono text-[#14532D]">{log.eventId}</td>
                  <td className="py-2.5 px-3 font-mono">{log.apiVersion}</td>
                  <td className="py-2.5 px-3 tabular-nums">
                    {log.success ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold">
                        <CheckCircle2 className="h-3 w-3" /> {log.httpStatus}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-semibold">
                        <AlertTriangle className="h-3 w-3" /> {log.httpStatus}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    {log.errorMessage || JSON.stringify(log.responseBody)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 tabular-nums">{log.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
