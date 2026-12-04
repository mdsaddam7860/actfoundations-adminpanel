'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ShieldAlert,
  TrendingUp,
  Flag,
  Coins,
} from 'lucide-react';
import {
  Currency,
  DashboardKpisDTO,
  DonationOrderDTO,
  NisabConfigDTO,
} from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import {
  DEMO_FX_RATES,
  DEMO_KPIS,
  DEMO_NISAB_CONFIG,
  DEMO_ORDERS,
} from '@/lib/demo-data';
import { formatMinorCurrency } from '@/lib/format';

export default function AdminDashboardPage() {
  const [kpis, setKpis] = useState<DashboardKpisDTO>(DEMO_KPIS);
  const [recentOrders, setRecentOrders] = useState<DonationOrderDTO[]>(DEMO_ORDERS);
  const [fxRates, setFxRates] = useState<Record<Currency, number>>(DEMO_FX_RATES);
  const [nisab, setNisab] = useState<NisabConfigDTO>(DEMO_NISAB_CONFIG);

  useEffect(() => {
    apiFetch<DashboardKpisDTO>('/admin/dashboard/kpis')
      .then(setKpis)
      .catch(() => {});
    apiFetch<DonationOrderDTO[]>('/admin/reports/donations?format=json')
      .then((rows) => setRecentOrders(rows.slice(0, 5)))
      .catch(() => {});
    apiFetch<{ fxRates?: Record<Currency, number> }>('/causes')
      .then((res) => {
        if (res.fxRates) setFxRates((prev) => ({ ...prev, ...res.fxRates }));
      })
      .catch(() => {});
    apiFetch<NisabConfigDTO>('/cms/config/nisab')
      .then(setNisab)
      .catch(() => {});
  }, []);

  const zakatOrders = recentOrders.filter((o) =>
    o.lineItems.some((li) => li.fundTag === 'ZAKAT')
  );
  const qurbaniOrders = recentOrders.filter((o) =>
    o.lineItems.some((li) => li.fundTag === 'QURBANI')
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Operations Command Center</h1>
          <p className="text-xs text-[#475569]">
            Live FCRA & Domestic ledger, Qurbani/Aqiqah ritual queue, FX/Nisab benchmarks, and 20% admin cap health.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/donations"
            className="px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            + Log Manual Wire / SWIFT
          </Link>
          <Link
            href="/admin/fulfillments"
            className="px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
          >
            Open Proof Queue ({kpis.pendingFulfillmentsCount})
          </Link>
        </div>
      </div>

      {/* Primary 4-Card Bento KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          href="/admin/donations"
          className="group bg-white border border-[#E2E8F0] hover:border-[#14532D] rounded-lg p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Total Verified Inflow (INR Eq.)</span>
            <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#14532D]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {formatMinorCurrency(kpis.totalRaisedInrMinor, 'INR')}
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-slate-500">Paid Orders</span>
            <span className="font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded">
              {kpis.paidOrdersCount} orders
            </span>
          </div>
        </Link>

        <Link
          href="/admin/fulfillments?status=QUEUED"
          className="group bg-white border border-[#E2E8F0] hover:border-[#14532D] rounded-lg p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Pending Proof & Ritual Queue</span>
            <Camera className="h-4 w-4 text-[#B45309]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {kpis.pendingFulfillmentsCount}
            </div>
            <span className="text-xs font-semibold text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded">
              Awaiting Proof
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Qurbani, Aqiqah & Water Wells</span>
            <span className="font-medium text-[#14532D]">Dispatch WhatsApp →</span>
          </div>
        </Link>

        <Link
          href="/admin/donations?fundTag=ZAKAT"
          className="group bg-white border border-[#E2E8F0] hover:border-[#14532D] rounded-lg p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>Zakat Ring-Fenced Pool</span>
            <TrendingUp className="h-4 w-4 text-[#15803D]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold tabular-nums text-[#0F172A]">100% Policy</div>
            <span className="text-xs font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded">
              0% Admin Fee
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] tabular-nums">
            <span className="text-slate-500">Recent Zakat / Qurbani</span>
            <span className="font-medium text-slate-700">
              {zakatOrders.length} Zakat • {qurbaniOrders.length} Qurbani
            </span>
          </div>
        </Link>

        <Link
          href="/admin/compliance"
          className="group bg-white border border-[#E2E8F0] hover:border-[#14532D] rounded-lg p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
            <span>FCRA High-Value Flags (≥ ₹50k)</span>
            <Flag className="h-4 w-4 text-[#B91C1C]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <div className="text-2xl font-bold tabular-nums text-[#0F172A]">
              {kpis.fcraHighValueFlagsCount}
            </div>
            <span className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] px-2 py-0.5 rounded">
              KYC Audit Ready
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Direct Execution Only</span>
            <span className="font-medium text-[#14532D]">FCRA Export →</span>
          </div>
        </Link>
      </div>

      {/* Feature 5: Live FX Rates & Zakat Nisab Monitor Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-[#14532D]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Live FX Rates (→ INR) & Zakat Nisab Monitor
            </h2>
          </div>
          <span className="text-[11px] text-slate-400 tabular-nums">
            Nisab Updated: {new Date(nisab.updatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs tabular-nums">
          {(['USD', 'GBP', 'EUR', 'AED', 'SAR', 'MYR'] as Currency[]).map((ccy) => (
            <div key={ccy} className="p-2.5 rounded border border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="text-[11px] font-semibold text-slate-500">1 {ccy} → INR</div>
              <div className="text-sm font-bold text-slate-900 mt-0.5">
                ₹{(fxRates[ccy] ?? DEMO_FX_RATES[ccy]).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              <strong>Silver Nisab ({nisab.silverGrams}g):</strong>{' '}
              <span className="font-semibold text-[#14532D]">
                {formatMinorCurrency(nisab.byCurrency.INR.silverNisabMinor, 'INR')}
              </span>
            </span>
            <span>
              <strong>Gold Nisab ({nisab.goldGrams}g):</strong>{' '}
              <span className="font-semibold text-slate-800">
                {formatMinorCurrency(nisab.byCurrency.INR.goldNisabMinor, 'INR')}
              </span>
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-green-50 text-[#14532D] font-semibold text-[11px]">
            Recommended Default: {nisab.recommendedDefault}
          </span>
        </div>
      </div>

      {/* Secondary Bento Row: FCRA 20% Cap + Recent Donations Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                FCRA 20% Admin Expense Ratio
              </h2>
              {!kpis.fcraAdminExpenseAlert ? (
                <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-[#B91C1C]" />
              )}
            </div>
            <div className="mt-3 text-3xl font-bold tabular-nums text-[#0F172A]">
              {kpis.fcraAdminExpenseRatioPct.toFixed(1)}%
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Statutory MHA ceiling is <strong>20.0%</strong> of foreign contributions. Sub-granting is disabled (<code>DIRECT_EXECUTION</code>).
            </p>
            <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${kpis.fcraAdminExpenseAlert ? 'bg-[#B91C1C]' : 'bg-[#15803D]'}`}
                style={{ width: `${Math.min(100, (kpis.fcraAdminExpenseRatioPct / 20) * 100)}%` }}
              />
            </div>
          </div>

          <Link
            href="/admin/compliance"
            className="mt-4 block text-center w-full py-1.5 rounded border border-[#E2E8F0] hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            Inspect FCRA Compliance Ledger
          </Link>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Latest Donations
            </h2>
            <Link href="/admin/donations" className="text-xs font-medium text-[#14532D] hover:underline">
              View Full Ledger
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] uppercase text-slate-500">
                  <th className="py-2 pr-3">Public Ref</th>
                  <th className="py-2 px-3">Donor</th>
                  <th className="py-2 px-3">Fund Tag</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                  <th className="py-2 pl-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50">
                    <td className="py-2 pr-3 font-mono font-semibold">{ord.publicRef}</td>
                    <td className="py-2 px-3">
                      {ord.donorFirstName} {ord.donorLastName}{' '}
                      <span className="text-[10px] text-slate-400">({ord.complianceRecord?.donorCountry || 'IN'})</span>
                    </td>
                    <td className="py-2 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold">
                        {ord.lineItems[0]?.fundTag || 'GENERAL'}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums font-semibold">
                      {formatMinorCurrency(ord.totalMinor, ord.currency)}
                    </td>
                    <td className="py-2 pl-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          ord.paymentStatus === 'PAID'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : ord.paymentStatus === 'PENDING'
                            ? 'bg-[#FEF3C7] text-[#B45309]'
                            : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}
                      >
                        {ord.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
