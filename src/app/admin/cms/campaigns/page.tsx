"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  CheckCircle2,
  Clock,
  Pencil,
  Copy,
  Trash2,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  CauseCategory,
  CauseDTO,
  CauseTierDTO,
  Currency,
  FundTag,
  FundTagDTO,
} from "@/types/api";
import { apiFetch } from "@/lib/api-client";
import { DEMO_CAUSES, DEMO_FUND_TAGS } from "@/lib/demo-data";
import { formatIstDateTime, formatMinorCurrency } from "@/lib/format";

interface TierDraft {
  id?: string;
  label: string;
  description: string;
  slotsCost: number;
  usdMajor: string;
  gbpMajor: string;
  aedMajor: string;
  inrMajor: string;
  isActive: boolean;
}

const EMPTY_TIER = (): TierDraft => ({
  label: "",
  description: "",
  slotsCost: 1,
  usdMajor: "55",
  gbpMajor: "45",
  aedMajor: "200",
  inrMajor: "4500",
  isActive: true,
});

export default function CmsCampaignsPage() {
  const [causes, setCauses] = useState<CauseDTO[]>(DEMO_CAUSES);
  const [fundTags, setFundTags] = useState<FundTagDTO[]>(DEMO_FUND_TAGS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteCause, setConfirmDeleteCause] = useState<CauseDTO | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CauseCategory>(
    "CORE_ISLAMIC_SEASONAL"
  );
  const [fundTag, setFundTag] = useState<FundTag>("QURBANI");
  const [fcraPurposeCode, setFcraPurposeCode] = useState("FCRA-REL-01");
  const [targetIndianState, setTargetIndianState] = useState("Bihar");
  const [maxSlotCapacity, setMaxSlotCapacity] = useState<string>("500");
  const [istCutoffLocal, setIstCutoffLocal] = useState<string>("");
  const [hijriLabel, setHijriLabel] = useState("Dhul Hijjah 1448");
  const [gregorianLabel, setGregorianLabel] = useState("2026–2027 Season");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [isRecurringEligible, setIsRecurringEligible] = useState(false);
  const [requiresRitualData, setRequiresRitualData] = useState(true);
  const [is80gEligible, setIs80gEligible] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [tiers, setTiers] = useState<TierDraft[]>([EMPTY_TIER()]);

  useEffect(() => {
    apiFetch<{ causes?: CauseDTO[] } | CauseDTO[]>("/causes")
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) {
          setCauses(res);
        } else if (
          res &&
          !Array.isArray(res) &&
          Array.isArray(res.causes) &&
          res.causes.length > 0
        ) {
          setCauses(res.causes);
        }
      })
      .catch(() => {});

    apiFetch<FundTagDTO[] | { fundTags?: FundTagDTO[] }>("/fund-tags")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.fundTags;
        if (Array.isArray(list) && list.length > 0) {
          setFundTags(list);
        }
      })
      .catch(() => {});
  }, []);

  const activeFundTags = fundTags.filter((t) => t.isActive);

  const openCreateModal = () => {
    const defaultTag = activeFundTags[0];
    setEditingId(null);
    setError(null);
    setTitle("");
    setSlug("");
    setSubtitle("");
    setDescription("");
    setCategory("CORE_ISLAMIC_SEASONAL");
    setFundTag((defaultTag?.code as FundTag) || "QURBANI");
    setFcraPurposeCode(defaultTag?.defaultFcraPurposeCode || "FCRA-REL-01");
    setTargetIndianState("Bihar");
    setMaxSlotCapacity("500");
    setIstCutoffLocal("");
    setHijriLabel("Dhul Hijjah 1448");
    setGregorianLabel("2026–2027 Season");
    setHeroImageUrl("");
    setSeoTitle("");
    setSeoDescription("");
    setIsRecurringEligible(false);
    setRequiresRitualData(defaultTag?.requiresRitualProof ?? true);
    setIs80gEligible(true);
    setIsPublished(true);
    setTiers([EMPTY_TIER()]);
    setModalOpen(true);
  };

  const openEditModal = (c: CauseDTO, asClone = false) => {
    setEditingId(asClone ? null : c.id);
    setError(null);
    setTitle(asClone ? `${c.title} (Copy)` : c.title);
    setSlug(
      asClone ? `${c.slug}-copy-${Date.now().toString().slice(-4)}` : c.slug
    );
    setSubtitle(c.subtitle || "");
    setDescription(c.description);
    setCategory(c.category);
    setFundTag(c.fundTag);
    setFcraPurposeCode(c.fcraPurposeCode);
    setTargetIndianState(c.targetIndianState);
    setMaxSlotCapacity(c.maxSlotCapacity ? String(c.maxSlotCapacity) : "");
    setIstCutoffLocal(c.istCutoffAt ? c.istCutoffAt.slice(0, 16) : "");
    setHijriLabel(c.hijriLabel || "");
    setGregorianLabel(c.gregorianLabel || "");
    setHeroImageUrl(c.heroImageUrl || "");
    setSeoTitle(c.seoTitle || "");
    setSeoDescription(c.seoDescription || "");
    setIsRecurringEligible(c.isRecurringEligible);
    setRequiresRitualData(c.requiresRitualData);
    setIs80gEligible(c.is80gEligible);
    setIsPublished(asClone ? false : c.isPublished);
    setTiers(
      c.tiers.length > 0
        ? c.tiers.map((t) => ({
            id: asClone ? undefined : t.id,
            label: t.label,
            description: t.description || "",
            slotsCost: t.slotsCost,
            usdMajor: t.pricesMinor.USD ? String(t.pricesMinor.USD / 100) : "",
            gbpMajor: t.pricesMinor.GBP ? String(t.pricesMinor.GBP / 100) : "",
            aedMajor: t.pricesMinor.AED ? String(t.pricesMinor.AED / 100) : "",
            inrMajor: t.pricesMinor.INR ? String(t.pricesMinor.INR / 100) : "",
            isActive: t.isActive,
          }))
        : []
    );
    setModalOpen(true);
  };

  const handleFundTagChange = (nextCode: string) => {
    setFundTag(nextCode as FundTag);
    const matched = fundTags.find((t) => t.code === nextCode);
    if (matched) {
      if (matched.defaultFcraPurposeCode) {
        setFcraPurposeCode(matched.defaultFcraPurposeCode);
      }
      setRequiresRitualData(matched.requiresRitualProof);
    }
  };

  const toMinor = (val: string) => {
    const num = parseFloat(val);
    return Number.isFinite(num) && num > 0 ? Math.round(num * 100) : undefined;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const formattedTiers = tiers
      .filter((t) => t.label.trim().length > 0)
      .map((t, idx) => {
        const pricesMinor: Partial<Record<Currency, number>> = {};
        if (toMinor(t.usdMajor)) pricesMinor.USD = toMinor(t.usdMajor);
        if (toMinor(t.gbpMajor)) pricesMinor.GBP = toMinor(t.gbpMajor);
        if (toMinor(t.aedMajor)) pricesMinor.AED = toMinor(t.aedMajor);
        if (toMinor(t.inrMajor)) pricesMinor.INR = toMinor(t.inrMajor);

        return {
          id: t.id,
          label: t.label.trim(),
          description: t.description.trim() || null,
          slotsCost: Number(t.slotsCost) || 1,
          pricesMinor,
          sortOrder: idx + 1,
          isActive: t.isActive,
        };
      });

    const payload = {
      slug: slug.trim(),
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      description: description.trim() || title.trim(),
      category,
      fundTag,
      isRecurringEligible,
      requiresRitualData,
      fcraPurposeCode: fcraPurposeCode.trim(),
      targetIndianState: targetIndianState.trim(),
      executionMode: "DIRECT_EXECUTION" as const,
      is80gEligible,
      maxSlotCapacity: maxSlotCapacity ? parseInt(maxSlotCapacity, 10) : null,
      istCutoffAt: istCutoffLocal
        ? new Date(istCutoffLocal).toISOString()
        : null,
      hijriLabel: hijriLabel.trim() || null,
      gregorianLabel: gregorianLabel.trim() || null,
      heroImageUrl: heroImageUrl.trim() || null,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      isPublished,
      tiers: formattedTiers,
    };

    try {
      if (editingId) {
        const updated = await apiFetch<CauseDTO>(`/admin/causes/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setCauses((prev) =>
          prev.map((c) => (c.id === editingId ? updated : c))
        );
      } else {
        const created = await apiFetch<CauseDTO>("/admin/causes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCauses((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch {
      const localRecord: CauseDTO = {
        ...payload,
        id: editingId || `cause_${Date.now()}`,
        soldSlots: editingId
          ? causes.find((c) => c.id === editingId)?.soldSlots ?? 0
          : 0,
        tiers: formattedTiers.map((t, i) => ({
          ...t,
          id: t.id || `tier_${Date.now()}_${i}`,
          causeId: editingId || "local",
        })) as CauseTierDTO[],
      };
      if (editingId) {
        setCauses((prev) =>
          prev.map((c) => (c.id === editingId ? localRecord : c))
        );
      } else {
        setCauses((prev) => [localRecord, ...prev]);
      }
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCause = async (cause: CauseDTO) => {
    setDeletingId(cause.id);
    setBanner(null);

    try {
      await apiFetch(`/admin/causes/${cause.id}`, {
        method: "DELETE",
      });
      setCauses((prev) => prev.filter((c) => c.id !== cause.id));
      setBanner(`Deleted campaign "${cause.title}".`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "";
      if (
        !message ||
        message.includes("Failed to fetch") ||
        message.includes("NetworkError")
      ) {
        setCauses((prev) => prev.filter((c) => c.id !== cause.id));
        setBanner(`Removed "${cause.title}" from view (offline fallback).`);
      } else {
        setBanner(`Could not delete "${cause.title}": ${message}`);
      }
    } finally {
      setDeletingId(null);
      setConfirmDeleteCause(null);
    }
  };

  // Ensure an existing cause's fundTag still appears in the dropdown even if deactivated or custom
  const selectableFundTags = activeFundTags.some((t) => t.code === fundTag)
    ? activeFundTags
    : [
        ...activeFundTags,
        {
          id: `custom_${fundTag}`,
          code: String(fundTag),
          slug: String(fundTag).toLowerCase(),
          label: String(fundTag),
          description: null,
          showInNav: false,
          navHref: null,
          sortOrder: 999,
          isZakatRingFenced: fundTag === "ZAKAT",
          requiresRitualProof: false,
          defaultFcraPurposeCode: null,
          badgeColor: "#14532D",
          isSystemLocked: false,
          isActive: true,
        },
      ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Campaigns & Causes Manager
          </h1>
          <p className="text-xs text-[#475569]">
            Create, edit, clone, or delete campaigns (title, subtitle, arch/hero
            image URL, dynamic fund tags, multi-currency minor unit tiers, slot
            capacities, and IST cutoffs).
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> New Campaign Cause
        </button>
      </div>

      {banner && (
        <div className="px-4 py-2.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-xs font-medium flex items-center justify-between">
          <span>{banner}</span>
          <button
            onClick={() => setBanner(null)}
            className="text-xs underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {causes.map((cause) => {
          const pct = cause.maxSlotCapacity
            ? Math.min(
                100,
                Math.round((cause.soldSlots / cause.maxSlotCapacity) * 100)
              )
            : null;
          return (
            <div
              key={cause.id}
              className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3 text-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm font-bold text-slate-900">
                        {cause.title}
                      </h2>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] font-semibold">
                        {cause.fundTag}
                      </span>
                    </div>
                    {cause.subtitle && (
                      <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                        {cause.subtitle}
                      </p>
                    )}
                    <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                      /{cause.slug} • ID: {cause.id} • FCRA:{" "}
                      {cause.fcraPurposeCode} • State: {cause.targetIndianState}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${
                      cause.isPublished
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {cause.isPublished ? "PUBLISHED" : "DRAFT"}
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
                      <div
                        className="h-full bg-[#14532D]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                {cause.tiers.length > 0 && (
                  <div className="border-t border-slate-100 pt-2.5 space-y-1">
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      Pricing Tiers (Minor Units)
                    </div>
                    {cause.tiers.map((t) => (
                      <div
                        key={t.id}
                        className="flex justify-between text-[11px] tabular-nums"
                      >
                        <span className="font-medium text-slate-800">
                          {t.label}
                        </span>
                        <span className="text-slate-600">
                          {t.pricesMinor.USD
                            ? formatMinorCurrency(t.pricesMinor.USD, "USD")
                            : ""}
                          {t.pricesMinor.GBP
                            ? ` • ${formatMinorCurrency(
                                t.pricesMinor.GBP,
                                "GBP"
                              )}`
                            : ""}
                          {t.pricesMinor.INR
                            ? ` • ${formatMinorCurrency(
                                t.pricesMinor.INR,
                                "INR"
                              )}`
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-3 text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />{" "}
                    {formatIstDateTime(cause.istCutoffAt)}
                  </span>
                  {cause.is80gEligible && (
                    <span className="inline-flex items-center gap-1 text-[#15803D] font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 80G
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(cause, true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 font-medium"
                  >
                    <Copy className="h-3 w-3" /> Clone
                  </button>
                  <button
                    onClick={() => openEditModal(cause, false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    onClick={() => setConfirmDeleteCause(cause)}
                    disabled={deletingId === cause.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-200 bg-[#FEE2E2] hover:bg-red-100 text-[#B91C1C] font-semibold disabled:opacity-50"
                    title="Delete Campaign"
                  >
                    {deletingId === cause.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteCause && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-md overflow-hidden text-xs">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#B91C1C]">
                Delete Campaign Cause?
              </h3>
              <button
                onClick={() => setConfirmDeleteCause(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-slate-700 leading-relaxed">
                This will send{" "}
                <code className="font-mono">
                  DELETE /api/v1/admin/causes/{confirmDeleteCause.id}
                </code>{" "}
                and remove <strong>{confirmDeleteCause.title}</strong> (
                <span className="font-mono">/{confirmDeleteCause.slug}</span>).
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCause(null)}
                  className="px-3.5 py-1.5 rounded border border-[#E2E8F0] text-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCause(confirmDeleteCause)}
                  disabled={deletingId === confirmDeleteCause.id}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#B91C1C] hover:bg-red-800 text-white font-semibold disabled:opacity-50"
                >
                  {deletingId === confirmDeleteCause.id && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Cause Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">
                  {editingId
                    ? "Edit Campaign Cause"
                    : "Create New Campaign Cause"}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Saves to{" "}
                  <code>
                    {editingId
                      ? `PATCH /api/v1/admin/causes/${editingId}`
                      : "POST /api/v1/admin/causes"}
                  </code>
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-5 overflow-y-auto space-y-4 text-xs"
            >
              {error && (
                <div className="p-3 rounded bg-[#FEE2E2] text-[#B91C1C] flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Campaign Title *
                  </label>
                  <input
                    required
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!editingId && !slug) {
                        setSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/(^-|-$)/g, "")
                        );
                      }
                    }}
                    placeholder="e.g., Qurbani / Udhiyah in India"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    URL Slug *
                  </label>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="qurbani-in-india"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Card Subtitle (Shown on arched card)
                  </label>
                  <input
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Shariah-compliant sacrifice executed directly in underserved Indian villages with photo & video proof."
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Arch / Hero Image URL (Leave blank for arch emblem)
                  </label>
                  <input
                    type="url"
                    value={heroImageUrl}
                    onChange={(e) => setHeroImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as CauseCategory)
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                  >
                    <option value="CORE_ISLAMIC_SEASONAL">
                      CORE_ISLAMIC_SEASONAL
                    </option>
                    <option value="SADAQAH_JARIYAH">SADAQAH_JARIYAH</option>
                    <option value="FOOD_HUNGER_RELIEF">
                      FOOD_HUNGER_RELIEF
                    </option>
                    <option value="SOCIAL_EDUCATION_WELFARE">
                      SOCIAL_EDUCATION_WELFARE
                    </option>
                    <option value="HEALTHCARE_RELIEF">HEALTHCARE_RELIEF</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Fund Tag *
                  </label>
                  <select
                    value={fundTag}
                    onChange={(e) => handleFundTagChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                  >
                    {selectableFundTags.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.label} ({t.code})
                        {t.isZakatRingFenced ? " — 100% Zakat" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    FCRA Purpose Code *
                  </label>
                  <input
                    required
                    value={fcraPurposeCode}
                    onChange={(e) => setFcraPurposeCode(e.target.value)}
                    placeholder="FCRA-REL-01"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Target Indian State *
                  </label>
                  <input
                    required
                    value={targetIndianState}
                    onChange={(e) => setTargetIndianState(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Max Slot Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxSlotCapacity}
                    onChange={(e) => setMaxSlotCapacity(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    IST Cutoff Timestamp
                  </label>
                  <input
                    type="datetime-local"
                    value={istCutoffLocal}
                    onChange={(e) => setIstCutoffLocal(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Hijri Season Label
                  </label>
                  <input
                    value={hijriLabel}
                    onChange={(e) => setHijriLabel(e.target.value)}
                    placeholder="Dhul Hijjah 1448"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Gregorian Season Label
                  </label>
                  <input
                    value={gregorianLabel}
                    onChange={(e) => setGregorianLabel(e.target.value)}
                    placeholder="2026–2027 Season"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    SEO Title
                  </label>
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="Qurbani / Udhiyah in India | Act Foundations"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    SEO Meta Description
                  </label>
                  <input
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    placeholder="Perform Qurbani in India with verified video proof sent via WhatsApp."
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>

              <div className="border border-[#E2E8F0] rounded-lg p-3 bg-[#F8FAFC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    Pricing Tiers (Converted to integer minor units)
                  </span>
                  <button
                    type="button"
                    onClick={() => setTiers((prev) => [...prev, EMPTY_TIER()])}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#E2E8F0] hover:border-[#14532D] text-[#14532D] font-semibold"
                  >
                    <Plus className="h-3 w-3" /> Add Tier
                  </button>
                </div>

                {tiers.map((tier, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 bg-white border border-[#E2E8F0] rounded space-y-2"
                  >
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <input
                        placeholder="Tier Label"
                        value={tier.label}
                        onChange={(e) => {
                          const copy = [...tiers];
                          copy[idx].label = e.target.value;
                          setTiers(copy);
                        }}
                        className="col-span-5 px-2 py-1 border border-[#E2E8F0] rounded"
                      />
                      <input
                        placeholder="Short description"
                        value={tier.description}
                        onChange={(e) => {
                          const copy = [...tiers];
                          copy[idx].description = e.target.value;
                          setTiers(copy);
                        }}
                        className="col-span-5 px-2 py-1 border border-[#E2E8F0] rounded"
                      />
                      <div className="col-span-2 flex items-center justify-end gap-1">
                        <input
                          type="number"
                          min={1}
                          value={tier.slotsCost}
                          onChange={(e) => {
                            const copy = [...tiers];
                            copy[idx].slotsCost =
                              parseInt(e.target.value, 10) || 1;
                            setTiers(copy);
                          }}
                          className="w-12 px-1.5 py-1 border border-[#E2E8F0] rounded text-center tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setTiers((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1 text-[#B91C1C] hover:bg-red-50 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 tabular-nums">
                      <div>
                        <span className="text-[10px] text-slate-400">
                          USD ($)
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.usdMajor}
                          onChange={(e) => {
                            const copy = [...tiers];
                            copy[idx].usdMajor = e.target.value;
                            setTiers(copy);
                          }}
                          className="w-full px-2 py-1 border border-[#E2E8F0] rounded"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">
                          GBP (£)
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.gbpMajor}
                          onChange={(e) => {
                            const copy = [...tiers];
                            copy[idx].gbpMajor = e.target.value;
                            setTiers(copy);
                          }}
                          className="w-full px-2 py-1 border border-[#E2E8F0] rounded"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">AED</span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.aedMajor}
                          onChange={(e) => {
                            const copy = [...tiers];
                            copy[idx].aedMajor = e.target.value;
                            setTiers(copy);
                          }}
                          className="w-full px-2 py-1 border border-[#E2E8F0] rounded"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400">
                          INR (₹)
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          value={tier.inrMajor}
                          onChange={(e) => {
                            const copy = [...tiers];
                            copy[idx].inrMajor = e.target.value;
                            setTiers(copy);
                          }}
                          className="w-full px-2 py-1 border border-[#E2E8F0] rounded"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresRitualData}
                    onChange={(e) => setRequiresRitualData(e.target.checked)}
                  />
                  <span>Requires Ritual / Dua Names</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isRecurringEligible}
                    onChange={(e) => setIsRecurringEligible(e.target.checked)}
                  />
                  <span>Recurring Monthly Eligible</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={is80gEligible}
                    onChange={(e) => setIs80gEligible(e.target.checked)}
                  />
                  <span>80G Tax Eligible (INR)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-[#15803D]">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  <span>Published Live</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 rounded border border-[#E2E8F0] text-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingId ? "Save Changes" : "Create Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
