'use client';

import React, { useEffect, useState } from 'react';
import { Download, ShieldCheck, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { ComplianceRecordDTO } from '@/types/api';
import { apiFetch, getApiBaseUrl } from '@/lib/api-client';
import { DEMO_ORDERS } from '@/lib/demo-data';

export default function ComplianceCenterPage() {
  const [fy, setFy] = useState<'2025-2026' | '2026-2027'>('2026-2027');
  const [records, setRecords] = useState<ComplianceRecordDTO[]>(
    DEMO_ORDERS.map((o) => o.complianceRecord!).filter(Boolean)
  );

  useEffect(() => {
    apiFetch<ComplianceRecordDTO[]>(`/admin/reports/fcra-export?format=json&fy=${fy}`)
      .then(setRecords)
      .catch(() => {});
  }, [fy]);

  const exportFcraCsv = async () => {
    try {
      const csv = await apiFetch<string>(`/admin/reports/fcra-export?format=csv&fy=${fy}`);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `act-fcra-${fy}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    } catch {
      const headers = ['ReceiptSerial', 'Nationality', 'Country', 'PurposeCodes', 'TargetStates', 'Execution', 'Exceeds50kInr'];
      const lines = [
        headers.join(','),
        ...records.map((r) =>
          [
            r.receiptSerialNumber || 'PENDING',
            r.donorNationality,
            r.donorCountry,
            `"${r.fcraPurposeCodes.join(' | ')}"`,
            `"${r.targetIndianStates.join(' | ')}"`,
            r.isDirectExecution ? 'DIRECT_EXECUTION' : 'OTHER',
            r.exceeds50kInrThreshold ? 'YES' : 'NO',
          ].join(',')
        ),
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `act-fcra-${fy}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">FCRA & Statutory Compliance Ledger</h1>
          <p className="text-xs text-[#475569]">
            Tracks foreign donor nationality, purpose codes, direct execution mode, and ≥ ₹50,000 KYC flags.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={fy}
            onChange={(e) => setFy(e.target.value as '2025-2026' | '2026-2027')}
            aria-label="Fiscal Year"
            className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white font-semibold text-slate-800"
          >
            <option value="2026-2027">FY 2026–2027</option>
            <option value="2025-2026">FY 2025–2026</option>
          </select>

          <a
            href={`${getApiBaseUrl()}/donor/statements/annual?fy=${fy}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 font-medium"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#14532D]" /> Annual Statement PDF ({fy})
          </a>

          <button
            onClick={exportFcraCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Export Statutory FCRA CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#475569]">
                <th className="py-2.5 px-3">Receipt Serial</th>
                <th className="py-2.5 px-3">Nationality / Country</th>
                <th className="py-2.5 px-3">Donor Address</th>
                <th className="py-2.5 px-3">FCRA Purpose Codes</th>
                <th className="py-2.5 px-3">Target States</th>
                <th className="py-2.5 px-3">Execution</th>
                <th className="py-2.5 px-3">Threshold Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {records.map((rec) => (
                <tr key={rec.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                    {rec.receiptSerialNumber || 'PENDING'}
                  </td>
                  <td className="py-2.5 px-3">
                    {rec.donorNationality} / {rec.donorCountry}
                  </td>
                  <td className="py-2.5 px-3 max-w-xs truncate">{rec.donorAddress || '—'}</td>
                  <td className="py-2.5 px-3 font-mono">{rec.fcraPurposeCodes.join(', ')}</td>
                  <td className="py-2.5 px-3">{rec.targetIndianStates.join(', ')}</td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold">
                      <ShieldCheck className="h-3 w-3" /> DIRECT_EXECUTION
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    {rec.exceeds50kInrThreshold ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-semibold">
                        <AlertTriangle className="h-3 w-3" /> ≥ ₹50,000 KYC
                      </span>
                    ) : (
                      <span className="text-slate-500">Standard</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
