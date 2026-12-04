'use client';

import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Clock } from 'lucide-react';
import { CauseDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_CAUSES } from '@/lib/demo-data';
import { formatIstDateTime, formatMinorCurrency } from '@/lib/format';

export default function CmsCampaignsPage() {
  const [causes, setCauses] = useState<CauseDTO[]>(DEMO_CAUSES);

  useEffect(() => {
    apiFetch<{ causes: CauseDTO[] }>('/causes')
      .then((res) => {
        if (res.causes?.length) setCauses(res.causes);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Campaigns & Causes Manager</h1>
          <p className="text-xs text-[#475569]">
            Multi-currency minor unit tiers, slot capacities, FCRA purpose codes, and IST cutoffs.
          </p>
        </div>

        <button
          onClick={() => alert('Wired to POST /api/v1/admin/causes with full Cause + Tiers payload')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> New Campaign Cause
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {causes.map((cause) => {
          const pct = cause.maxSlotCapacity
            ? Math.min(100, Math.round((cause.soldSlots / cause.maxSlotCapacity) * 100))
            : null;
          return (
            <div key={cause.id} className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">{cause.title}</h2>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold">
                      {cause.fundTag}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                    /{cause.slug} • FCRA: {cause.fcraPurposeCode} • State: {cause.targetIndianState}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    cause.isPublished ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEF3C7] text-[#B45309]'
                  }`}
                >
                  {cause.isPublished ? 'PUBLISHED' : 'DRAFT'}
                </span>
              </div>

              {pct !== null && (
                <div>
                  <div className="flex justify-between text-[11px] tabular-nums mb-1">
                    <span className="text-slate-600">Slot Capacity</span>
                    <span className="font-semibold">
                      {cause.soldSlots} / {cause.maxSlotCapacity} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[#14532D]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )}

              {cause.tiers.length > 0 && (
                <div className="border-t border-slate-100 pt-2.5 space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Pricing Tiers (Minor Units)</div>
                  {cause.tiers.map((t) => (
                    <div key={t.id} className="flex justify-between text-[11px] tabular-nums">
                      <span className="font-medium text-slate-800">{t.label}</span>
                      <span className="text-slate-600">
                        {t.pricesMinor.USD ? formatMinorCurrency(t.pricesMinor.USD, 'USD') : ''} •{' '}
                        {t.pricesMinor.INR ? formatMinorCurrency(t.pricesMinor.INR, 'INR') : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> Cutoff: {formatIstDateTime(cause.istCutoffAt)}
                </span>
                {cause.is80gEligible && (
                  <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 80G Eligible
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
