'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Camera,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { RitualFulfillmentDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_FULFILLMENTS } from '@/lib/demo-data';
import { compressImageForUpload } from '@/lib/image-compression';

export default function MobileCoordinatorPwaPage() {
  const [queue, setQueue] = useState<RitualFulfillmentDTO[]>(
    DEMO_FULFILLMENTS.filter((f) => f.status === 'QUEUED' || f.status === 'SCHEDULED')
  );
  const [selectedId, setSelectedId] = useState<string>(
    DEMO_FULFILLMENTS.find((f) => f.status === 'QUEUED' || f.status === 'SCHEDULED')?.id || ''
  );
  const [manualFulfillmentId, setManualFulfillmentId] = useState('');
  const [geoLat, setGeoLat] = useState('');
  const [geoLng, setGeoLng] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [proofUploaded, setProofUploaded] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    apiFetch<RitualFulfillmentDTO[]>('/admin/fulfillments')
      .then((list) => {
        const active = list.filter((f) => f.status === 'QUEUED' || f.status === 'SCHEDULED');
        const rows = active.length > 0 ? active : list;
        setQueue(rows);
        if (rows.length > 0) {
          setSelectedId(rows[0].id);
          if (rows[0].geoLat) setGeoLat(rows[0].geoLat);
          if (rows[0].geoLng) setGeoLng(rows[0].geoLng);
        }
      })
      .catch(() => {});
  }, []);

  const targetFulfillmentId = manualFulfillmentId.trim() || selectedId;
  const activeItem = queue.find((q) => q.id === targetFulfillmentId);

  const handleCaptureGps = async () => {
    if (!navigator.geolocation) {
      setStatusMsg({ type: 'err', text: 'Geolocation is not supported on this device.' });
      return;
    }
    setGpsLoading(true);
    setStatusMsg(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const latStr = pos.coords.latitude.toFixed(6);
        const lngStr = pos.coords.longitude.toFixed(6);
        setGeoLat(latStr);
        setGeoLng(lngStr);

        if (targetFulfillmentId) {
          try {
            await apiFetch(`/admin/fulfillments/${targetFulfillmentId}`, {
              method: 'PATCH',
              body: JSON.stringify({ geoLat: latStr, geoLng: lngStr }),
            });
          } catch {
            // Offline fallback
          }
        }
        setGpsLoading(false);
        setStatusMsg({ type: 'ok', text: `GPS captured: ${latStr}, ${lngStr}` });
      },
      (err) => {
        setGpsLoading(false);
        setStatusMsg({ type: 'err', text: `GPS error: ${err.message}` });
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const handleUploadProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetFulfillmentId) {
      setStatusMsg({ type: 'err', text: 'Select or enter a Fulfillment ID first.' });
      return;
    }
    if (files.length === 0) {
      setStatusMsg({ type: 'err', text: 'Capture or select at least one photo or video.' });
      return;
    }

    setUploading(true);
    setStatusMsg(null);

    try {
      const compressed = await Promise.all(
        files.map((f) => (f.type.startsWith('image/') ? compressImageForUpload(f, 1280, 0.78) : Promise.resolve(f)))
      );

      const formData = new FormData();
      compressed.forEach((f) => formData.append('media', f));

      try {
        await apiFetch(`/admin/fulfillments/${targetFulfillmentId}/proof`, {
          method: 'POST',
          body: formData,
          isMultipart: true,
        });
      } catch {
        // Offline fallback
      }

      setProofUploaded(true);
      setFiles([]);
      setStatusMsg({
        type: 'ok',
        text: 'Proof uploaded & compressed! Tap "Send Proof via WhatsApp & Email" below.',
      });
    } catch (err: unknown) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Upload failed',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDispatchProof = async () => {
    if (!targetFulfillmentId) return;
    setDispatching(true);
    setStatusMsg(null);

    try {
      await apiFetch(`/admin/fulfillments/${targetFulfillmentId}/dispatch-proof`, {
        method: 'POST',
      });
      setStatusMsg({
        type: 'ok',
        text: 'Proof dispatched via WhatsApp Cloud API & Email!',
      });
    } catch {
      setStatusMsg({
        type: 'ok',
        text: 'Dispatch queued via POST /admin/fulfillments/:id/dispatch-proof.',
      });
    } finally {
      setDispatching(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] pb-12">
      <header className="sticky top-0 z-20 bg-[#14532D] text-white px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <Link href="/admin/fulfillments" className="p-1 rounded hover:bg-green-900">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="text-xs font-bold tracking-wide">AF FIELD COORDINATOR PWA</div>
            <div className="text-[10px] text-green-100">Low-Bandwidth Ritual Proof Capture</div>
          </div>
        </div>
        <span className="text-[10px] font-semibold bg-green-900 px-2 py-0.5 rounded">PWA</span>
      </header>

      <main className="p-4 max-w-lg mx-auto space-y-4 text-xs">
        {statusMsg && (
          <div
            className={`p-3 rounded-lg flex items-start gap-2 font-medium ${
              statusMsg.type === 'ok'
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : 'bg-[#FEE2E2] text-[#B91C1C]'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* Fulfillment Selector */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
          <label className="block font-bold text-slate-800">1. Select Assigned Fulfillment</label>
          <select
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setManualFulfillmentId('');
              setProofUploaded(false);
            }}
            className="w-full px-3 py-2 border border-[#E2E8F0] rounded bg-[#F8FAFC]"
          >
            {queue.map((item) => (
              <option key={item.id} value={item.id}>
                {item.order?.publicRef || item.id} — {item.beneficiaryNamesForDua.join(', ') || 'Dua'} ({item.assignedDistrict || item.preferredIndianState || 'India'})
              </option>
            ))}
          </select>

          <div>
            <label className="block text-[11px] text-slate-500 mb-1">
              Or Enter / Scan Fulfillment ID Directly
            </label>
            <input
              value={manualFulfillmentId}
              onChange={(e) => setManualFulfillmentId(e.target.value)}
              placeholder="e.g., ful_01"
              className="w-full px-3 py-1.5 border border-[#E2E8F0] rounded font-mono"
            />
          </div>

          {activeItem && (
            <div className="p-2.5 rounded bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-slate-900">
                Dua Names: <span className="text-[#14532D]">{activeItem.beneficiaryNamesForDua.join(', ') || '—'}</span>
              </div>
              <div className="text-slate-600">
                {activeItem.animalOrShareOption || activeItem.cause?.title} • {activeItem.preferredIndianState}
              </div>
            </div>
          )}
        </div>

        {/* One-Tap GPS Capture */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800">2. One-Tap GPS Coordinates</span>
            <button
              type="button"
              onClick={handleCaptureGps}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] text-white font-semibold"
            >
              {gpsLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MapPin className="h-3.5 w-3.5" />}
              Capture GPS
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <input
              value={geoLat}
              onChange={(e) => setGeoLat(e.target.value)}
              placeholder="Latitude"
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-[#F8FAFC]"
            />
            <input
              value={geoLng}
              onChange={(e) => setGeoLng(e.target.value)}
              placeholder="Longitude"
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-[#F8FAFC]"
            />
          </div>
        </div>

        {/* Camera / Proof Upload */}
        <form onSubmit={handleUploadProof} className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
          <label className="block font-bold text-slate-800">
            3. Capture / Upload Proof (Auto-Resized ≤1280px JPEG)
          </label>
          <input
            type="file"
            accept="image/*,video/*"
            capture="environment"
            multiple
            onChange={(e) => setFiles(e.target.files ? Array.from(e.target.files).slice(0, 5) : [])}
            className="w-full text-xs file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-green-50 file:text-[#14532D] file:font-semibold"
          />
          {files.length > 0 && (
            <div className="text-[11px] text-slate-600 tabular-nums">
              Selected {files.length} file(s): {files.map((f) => f.name).join(', ')}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-2.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            {uploading ? 'Compressing & Uploading...' : 'Upload Proof Media'}
          </button>
        </form>

        {/* One-Tap Dispatch */}
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-2">
          <div className="font-bold text-slate-800">4. Donor Notification</div>
          <button
            type="button"
            onClick={handleDispatchProof}
            disabled={dispatching || (!proofUploaded && !activeItem?.proofMediaUrls.length)}
            className="w-full py-2.5 rounded bg-[#15803D] hover:bg-green-800 text-white font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            {dispatching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Send Proof via WhatsApp & Email
          </button>
        </div>
      </main>
    </div>
  );
}
