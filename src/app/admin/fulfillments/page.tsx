'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  RefreshCw,
  CheckSquare,
  Square,
  Users,
  Smartphone,
  ExternalLink,
} from 'lucide-react';
import { FulfillmentStatus, RitualFulfillmentDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_FULFILLMENTS } from '@/lib/demo-data';
import { ProofUploadModal } from '@/components/admin/ProofUploadModal';

export default function FulfillmentsQueuePage() {
  const [items, setItems] = useState<RitualFulfillmentDTO[]>(DEMO_FULFILLMENTS);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [stateFilter, setStateFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [activeModalItem, setActiveModalItem] = useState<RitualFulfillmentDTO | null>(null);
  const [bulkDistrict, setBulkDistrict] = useState('Purnia');

  useEffect(() => {
    apiFetch<RitualFulfillmentDTO[]>('/admin/fulfillments')
      .then(setItems)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return items.filter((f) => {
      if (statusFilter !== 'ALL' && f.status !== statusFilter) return false;
      if (stateFilter !== 'ALL' && f.preferredIndianState !== stateFilter) return false;
      return true;
    });
  }, [items, statusFilter, stateFilter]);

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkAssign = async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    try {
      await apiFetch('/admin/fulfillments/bulk-assign', {
        method: 'PATCH',
        body: JSON.stringify({
          fulfillmentIds: ids,
          coordinatorId: 'usr_coord_1',
          assignedDistrict: bulkDistrict,
        }),
      });
    } catch {
      // Offline fallback
    }
    setItems((prev) =>
      prev.map((it) =>
        ids.includes(it.id) ? { ...it, assignedDistrict: bulkDistrict, status: 'SCHEDULED' } : it
      )
    );
    setSelectedIds(new Set());
  };

  const handleRetryDispatch = async (id: string) => {
    try {
      await apiFetch(`/admin/fulfillments/${id}/dispatch-proof`, { method: 'POST' });
    } catch {
      // Offline fallback
    }
    setItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              status: 'PROOF_SENT',
              whatsappDispatchStatus: 'QUEUED',
              dispatchError: null,
            }
          : it
      )
    );
  };

  const renderStatusPill = (status: FulfillmentStatus) => {
    const map: Record<FulfillmentStatus, string> = {
      QUEUED: 'bg-[#FEF3C7] text-[#B45309]',
      SCHEDULED: 'bg-green-50 text-[#14532D]',
      EXECUTED: 'bg-blue-50 text-blue-800',
      PROOF_SENT: 'bg-[#DCFCE7] text-[#15803D]',
    };
    return <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${map[status]}`}>{status}</span>;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Proof & Ritual Fulfillment Queue</h1>
          <p className="text-xs text-[#475569]">
            Upload field photos/videos, inspect GPS coordinates, and retry failed WhatsApp/Email dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 bg-white border border-[#14532D] rounded-md px-3 py-1.5 text-xs">
              <Users className="h-3.5 w-3.5 text-[#14532D]" />
              <span className="font-semibold">{selectedIds.size} selected → District:</span>
              <input
                value={bulkDistrict}
                onChange={(e) => setBulkDistrict(e.target.value)}
                className="px-2 py-0.5 border border-[#E2E8F0] rounded w-28"
              />
              <button
                onClick={handleBulkAssign}
                className="px-2.5 py-1 rounded bg-[#14532D] text-white font-semibold"
              >
                Bulk Assign
              </button>
            </div>
          )}

          <Link
            href="/admin/fulfillments/mobile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#14532D] bg-green-50 text-[#14532D] hover:bg-green-100 text-xs font-semibold"
          >
            <Smartphone className="h-3.5 w-3.5" /> Field Coordinator PWA
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-lg p-3 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'QUEUED', 'SCHEDULED', 'EXECUTED', 'PROOF_SENT'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded font-medium ${
                statusFilter === st
                  ? 'bg-[#14532D] text-white'
                  : 'bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="px-2.5 py-1 border border-[#E2E8F0] rounded bg-white"
        >
          <option value="ALL">All Indian States</option>
          <option value="Bihar">Bihar</option>
          <option value="Uttar Pradesh">Uttar Pradesh</option>
          <option value="Assam">Assam</option>
        </select>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                <th className="py-2.5 px-3 w-8">Sel</th>
                <th className="py-2.5 px-3">Order Ref / Donor</th>
                <th className="py-2.5 px-3">Dua / Plaque Names</th>
                <th className="py-2.5 px-3">State / District & GPS</th>
                <th className="py-2.5 px-3">Fulfillment</th>
                <th className="py-2.5 px-3">WhatsApp & Email Dispatch</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3">
                    <button onClick={() => toggleSelect(item.id)}>
                      {selectedIds.has(item.id) ? (
                        <CheckSquare className="h-4 w-4 text-[#14532D]" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400" />
                      )}
                    </button>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-mono font-bold text-slate-900">
                      {item.order?.publicRef || item.id}
                    </div>
                    <div className="text-slate-600">
                      {item.order?.donorFirstName} {item.order?.donorLastName} ({item.order?.donorPhone || 'No WA'})
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#14532D]">
                      {item.beneficiaryNamesForDua.join(', ') || 'General'}
                    </div>
                    <div className="text-[11px] text-slate-500">{item.animalOrShareOption}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-800">{item.preferredIndianState || 'India'}</div>
                    <div className="text-[11px] text-slate-500">
                      District: {item.assignedDistrict || 'Unassigned'}
                    </div>
                    {item.geoLat && item.geoLng && (
                      <a
                        href={`https://maps.google.com/?q=${item.geoLat},${item.geoLng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-[10px] font-mono text-[#14532D] hover:underline mt-0.5"
                      >
                        {item.geoLat}, {item.geoLng} <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </td>
                  <td className="py-2.5 px-3">{renderStatusPill(item.status)}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          item.whatsappDispatchStatus === 'SENT'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : item.whatsappDispatchStatus === 'FAILED'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        WA: {item.whatsappDispatchStatus}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          item.emailDispatchStatus === 'SENT'
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : item.emailDispatchStatus === 'FAILED'
                            ? 'bg-[#FEE2E2] text-[#B91C1C]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Email: {item.emailDispatchStatus}
                      </span>
                    </div>
                    {item.dispatchError && (
                      <div className="text-[10px] text-[#B91C1C] mt-1 max-w-xs truncate" title={item.dispatchError}>
                        {item.dispatchError}
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                    {(item.whatsappDispatchStatus === 'FAILED' || item.emailDispatchStatus === 'FAILED') && (
                      <button
                        onClick={() => handleRetryDispatch(item.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#FEE2E2] text-[#B91C1C] font-semibold"
                      >
                        <RefreshCw className="h-3 w-3" /> Retry Dispatch
                      </button>
                    )}
                    <button
                      onClick={() => setActiveModalItem(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {item.proofMediaUrls.length > 0 ? 'Manage Proof' : 'Upload Proof'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ProofUploadModal
        fulfillment={activeModalItem}
        onClose={() => setActiveModalItem(null)}
        onUpdated={(updated) => {
          setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
        }}
      />
    </div>
  );
}
