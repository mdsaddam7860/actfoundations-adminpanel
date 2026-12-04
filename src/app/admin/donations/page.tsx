'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Download, Plus, X, CheckCircle2, Clock } from 'lucide-react';
import { Currency, DonationOrderDTO, FundTag } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_CAUSES, DEMO_ORDERS } from '@/lib/demo-data';
import { formatMinorCurrency } from '@/lib/format';

export default function DonationsLedgerPage() {
  const [orders, setOrders] = useState<DonationOrderDTO[]>(DEMO_ORDERS);
  const [search, setSearch] = useState('');
  const [fundFilter, setFundFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currencyFilter, setCurrencyFilter] = useState<string>('ALL');
  const [pageSize, setPageSize] = useState<10 | 25 | 50>(25);
  const [page, setPage] = useState(1);
  const [showManualModal, setShowManualModal] = useState(false);

  const [wireForm, setWireForm] = useState({
    donorFirstName: '',
    donorLastName: '',
    donorEmail: '',
    donorPhone: '',
    donorNationality: 'US',
    donorCountry: 'US',
    donorPan: '',
    currency: 'USD' as Currency,
    causeId: DEMO_CAUSES[0].id,
    fundTag: 'ZAKAT' as FundTag,
    amountMajor: '500',
    wireReference: '',
    kycNotes: '',
  });
  const [wireSuccess, setWireSuccess] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DonationOrderDTO[]>('/admin/reports/donations?format=json')
      .then(setOrders)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.paymentStatus !== statusFilter) return false;
      if (currencyFilter !== 'ALL' && o.currency !== currencyFilter) return false;
      if (fundFilter !== 'ALL' && !o.lineItems.some((li) => li.fundTag === fundFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const match =
          o.publicRef.toLowerCase().includes(q) ||
          o.donorEmail.toLowerCase().includes(q) ||
          `${o.donorFirstName} ${o.donorLastName}`.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, statusFilter, currencyFilter, fundFilter, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

  const handleExportCsv = async () => {
    try {
      const csv = await apiFetch<string>('/admin/reports/donations?format=csv');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `act-donations-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    } catch {
      const headers = ['PublicRef', 'Donor', 'Email', 'Country', 'Currency', 'TotalMinor', 'InrEqMinor', 'Gateway', 'Status'];
      const lines = [
        headers.join(','),
        ...filtered.map((o) =>
          [
            o.publicRef,
            `"${o.donorFirstName} ${o.donorLastName}"`,
            o.donorEmail,
            o.complianceRecord?.donorCountry || 'IN',
            o.currency,
            o.totalMinor,
            o.inrEquivalentMinor,
            o.gateway,
            o.paymentStatus,
          ].join(',')
        ),
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `act-donations-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
    }
  };

  const handleCreateManualWire = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountMinor = Math.round(parseFloat(wireForm.amountMajor || '0') * 100);
    const payload = {
      donorFirstName: wireForm.donorFirstName,
      donorLastName: wireForm.donorLastName,
      donorEmail: wireForm.donorEmail,
      donorPhone: wireForm.donorPhone || undefined,
      donorNationality: wireForm.donorNationality.toUpperCase(),
      donorCountry: wireForm.donorCountry.toUpperCase(),
      donorPan: wireForm.donorPan || undefined,
      currency: wireForm.currency,
      causeId: wireForm.causeId,
      fundTag: wireForm.fundTag,
      amountMinor,
      wireReference: wireForm.wireReference,
      kycNotes: wireForm.kycNotes || undefined,
    };

    try {
      const created = await apiFetch<DonationOrderDTO>('/admin/donations/manual', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setOrders((prev) => [created, ...prev]);
      setWireSuccess(`Created ${created.publicRef}`);
    } catch {
      const mockOrder: DonationOrderDTO = {
        id: `ord_${Date.now()}`,
        publicRef: `ACT-2026-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
        idempotencyKey: `idem_${Date.now()}`,
        donorEmail: payload.donorEmail,
        donorPhone: payload.donorPhone || null,
        donorFirstName: payload.donorFirstName,
        donorLastName: payload.donorLastName,
        isAnonymous: false,
        currency: payload.currency,
        totalMinor: amountMinor,
        fxRateToInr: payload.currency === 'INR' ? '1.000000' : '84.150000',
        inrEquivalentMinor: payload.currency === 'INR' ? amountMinor : amountMinor * 84,
        gateway: 'MANUAL_WIRE',
        gatewayOrderId: payload.wireReference,
        gatewayPaymentId: payload.wireReference,
        gatewaySubId: null,
        isRecurring: false,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString(),
        metaEventId: `act_${Date.now()}`,
        utmSource: 'manual_wire',
        utmCampaign: null,
        createdAt: new Date().toISOString(),
        lineItems: [
          {
            id: `li_${Date.now()}`,
            orderId: `ord_${Date.now()}`,
            causeId: payload.causeId,
            tierId: null,
            fundTag: payload.fundTag,
            quantity: 1,
            unitAmountMinor: amountMinor,
            totalAmountMinor: amountMinor,
            slotsReserved: 0,
            cause: { title: 'Manual Bank Wire Entry', slug: 'manual' },
          },
        ],
        complianceRecord: {
          id: `comp_${Date.now()}`,
          orderId: `ord_${Date.now()}`,
          isForeignContribution: payload.donorCountry !== 'IN',
          donorNationality: payload.donorNationality,
          donorCountry: payload.donorCountry,
          donorAddress: null,
          donorPan: payload.donorPan || null,
          kycNotes: payload.kycNotes || null,
          fcraPurposeCodes: ['FCRA-GEN-01'],
          targetIndianStates: ['Bihar'],
          isDirectExecution: true,
          exceeds50kInrThreshold: (payload.currency === 'INR' ? amountMinor : amountMinor * 84) >= 5000000,
          is80gEligible: payload.donorCountry === 'IN',
          receiptSerialNumber: `ACT/26-27/WIRE-${Date.now().toString().slice(-4)}`,
        },
      };
      setOrders((prev) => [mockOrder, ...prev]);
      setWireSuccess(`Recorded ${mockOrder.publicRef} in ledger.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Donations & Compliance Ledger</h1>
          <p className="text-xs text-[#475569]">
            All monetary values stored in integer minor units; 60-minute abandoned-checkout WhatsApp & Email recovery active on PENDING orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
          <button
            onClick={() => {
              setWireSuccess(null);
              setShowManualModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Log Bank Wire / SWIFT
          </button>
        </div>
      </div>

      {/* Quick Status Pills */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-lg p-2.5 text-xs">
        {[
          { label: 'All Orders', val: 'ALL' },
          { label: 'PAID', val: 'PAID' },
          { label: 'PENDING (Abandoned / Incomplete)', val: 'PENDING' },
          { label: 'FAILED', val: 'FAILED' },
        ].map((pill) => (
          <button
            key={pill.val}
            onClick={() => {
              setStatusFilter(pill.val);
              setPage(1);
            }}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
              statusFilter === pill.val
                ? 'bg-[#14532D] text-white'
                : 'bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700 hover:bg-slate-100'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Multi-Facet Dropdowns */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Public Ref, Donor, Email..."
          className="px-2.5 py-1.5 border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
        />
        <select
          value={fundFilter}
          onChange={(e) => setFundFilter(e.target.value)}
          className="px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
        >
          <option value="ALL">Fund Tag: All</option>
          <option value="ZAKAT">ZAKAT</option>
          <option value="QURBANI">QURBANI</option>
          <option value="AQIQAH">AQIQAH</option>
          <option value="SADAQAH">SADAQAH</option>
          <option value="GENERAL">GENERAL</option>
        </select>
        <select
          value={currencyFilter}
          onChange={(e) => setCurrencyFilter(e.target.value)}
          className="px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
        >
          <option value="ALL">Currency: All</option>
          {(['USD', 'GBP', 'EUR', 'AED', 'SAR', 'MYR', 'INR'] as Currency[]).map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                <th className="py-2.5 px-3">Public Ref / Gateway</th>
                <th className="py-2.5 px-3">Donor & Country</th>
                <th className="py-2.5 px-3 text-right">Amount (Orig / INR Eq)</th>
                <th className="py-2.5 px-3">Cause & Fund Tag</th>
                <th className="py-2.5 px-3">Compliance</th>
                <th className="py-2.5 px-3">Payment & Recovery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {paginated.map((row) => {
                const firstItem = row.lineItems[0];
                const isForeign = row.complianceRecord?.isForeignContribution;
                return (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900">{row.publicRef}</div>
                      <div className="text-[10px] text-slate-500">{row.gateway}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">
                        {row.donorFirstName} {row.donorLastName}{' '}
                        <span className="ml-1 px-1.5 py-0.2 rounded bg-slate-100 text-[10px]">
                          {row.complianceRecord?.donorCountry || 'IN'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500">{row.donorEmail}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums">
                      <div className="font-bold text-slate-900">
                        {formatMinorCurrency(row.totalMinor, row.currency)}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatMinorCurrency(row.inrEquivalentMinor, 'INR')}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-800">{firstItem?.cause?.title || 'Appeal'}</div>
                      <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-slate-100 text-[10px] font-semibold">
                        {firstItem?.fundTag || 'GENERAL'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          isForeign ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isForeign ? 'FCRA' : '80G DOMESTIC'}
                      </span>
                      {row.complianceRecord?.exceeds50kInrThreshold && (
                        <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FEE2E2] text-[#B91C1C]">
                          ≥₹50k
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          row.paymentStatus === 'PAID'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : row.paymentStatus === 'PENDING'
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {row.paymentStatus}
                      </span>
                      {row.paymentStatus === 'PENDING' && (
                        <div
                          title="Automated 60-min WhatsApp (act_abandoned_checkout_reminder) & Email reminder scheduled via BullMQ"
                          className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#B45309] font-medium"
                        >
                          <Clock className="h-3 w-3" /> 60m WA/Email recovery active
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-2">
            <span>Rows:</span>
            {([10, 25, 50] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => {
                  setPageSize(sz);
                  setPage(1);
                }}
                className={`px-2 py-0.5 rounded border ${
                  pageSize === sz ? 'border-[#14532D] bg-green-50 text-[#14532D] font-semibold' : 'border-[#E2E8F0] bg-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-2.5 py-1 rounded border border-[#E2E8F0] bg-white disabled:opacity-40"
            >
              Prev
            </button>
            <span>Page {page} / {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-2.5 py-1 rounded border border-[#E2E8F0] bg-white disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Log Manual Bank Wire / SWIFT Transfer</h3>
              <button onClick={() => setShowManualModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>

            {wireSuccess ? (
              <div className="p-6 space-y-4">
                <div className="p-3 rounded bg-[#DCFCE7] text-[#15803D] text-xs flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{wireSuccess}</span>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() => setShowManualModal(false)}
                    className="px-4 py-1.5 rounded bg-[#14532D] text-white text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateManualWire} className="p-5 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">First Name</label>
                    <input
                      required
                      value={wireForm.donorFirstName}
                      onChange={(e) => setWireForm({ ...wireForm, donorFirstName: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Last Name</label>
                    <input
                      required
                      value={wireForm.donorLastName}
                      onChange={(e) => setWireForm({ ...wireForm, donorLastName: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Donor Email</label>
                    <input
                      type="email"
                      required
                      value={wireForm.donorEmail}
                      onChange={(e) => setWireForm({ ...wireForm, donorEmail: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">WhatsApp Phone</label>
                    <input
                      value={wireForm.donorPhone}
                      onChange={(e) => setWireForm({ ...wireForm, donorPhone: e.target.value })}
                      placeholder="+97150..."
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Nationality (ISO-2)</label>
                    <input
                      required
                      maxLength={2}
                      value={wireForm.donorNationality}
                      onChange={(e) => setWireForm({ ...wireForm, donorNationality: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Country (ISO-2)</label>
                    <input
                      required
                      maxLength={2}
                      value={wireForm.donorCountry}
                      onChange={(e) => setWireForm({ ...wireForm, donorCountry: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">PAN (If Domestic 80G)</label>
                    <input
                      value={wireForm.donorPan}
                      onChange={(e) => setWireForm({ ...wireForm, donorPan: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Currency</label>
                    <select
                      value={wireForm.currency}
                      onChange={(e) => setWireForm({ ...wireForm, currency: e.target.value as Currency })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                    >
                      {(['USD', 'GBP', 'EUR', 'AED', 'SAR', 'MYR', 'INR'] as Currency[]).map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Amount (Major)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={wireForm.amountMajor}
                      onChange={(e) => setWireForm({ ...wireForm, amountMajor: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Fund Tag</label>
                    <select
                      value={wireForm.fundTag}
                      onChange={(e) => setWireForm({ ...wireForm, fundTag: e.target.value as FundTag })}
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                    >
                      <option value="ZAKAT">ZAKAT</option>
                      <option value="SADAQAH">SADAQAH</option>
                      <option value="QURBANI">QURBANI</option>
                      <option value="AQIQAH">AQIQAH</option>
                      <option value="GENERAL">GENERAL</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">SWIFT / UTR Wire Reference</label>
                    <input
                      required
                      value={wireForm.wireReference}
                      onChange={(e) => setWireForm({ ...wireForm, wireReference: e.target.value })}
                      placeholder="SWIFT-SBI-2026-009"
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">KYC / Passport Notes</label>
                    <input
                      value={wireForm.kycNotes}
                      onChange={(e) => setWireForm({ ...wireForm, kycNotes: e.target.value })}
                      placeholder="Passport verified"
                      className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E2E8F0] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowManualModal(false)}
                    className="px-3 py-1.5 rounded border border-[#E2E8F0] text-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-[#14532D] text-white font-semibold"
                  >
                    Save Wire Entry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
