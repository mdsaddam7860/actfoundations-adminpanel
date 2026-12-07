"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Lock,
  Globe,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { FundTagDTO } from "@/types/api";
import { apiFetch } from "@/lib/api-client";
import { DEMO_FUND_TAGS } from "@/lib/demo-data";

export default function FundTagsManagerPage() {
  const [tags, setTags] = useState<FundTagDTO[]>(DEMO_FUND_TAGS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FundTagDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [code, setCode] = useState("");
  const [slug, setSlug] = useState("");
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [showInNav, setShowInNav] = useState(false);
  const [navHref, setNavHref] = useState("");
  const [sortOrder, setSortOrder] = useState(10);
  const [isZakatRingFenced, setIsZakatRingFenced] = useState(false);
  const [requiresRitualProof, setRequiresRitualProof] = useState(false);
  const [defaultFcraPurposeCode, setDefaultFcraPurposeCode] =
    useState("FCRA-GEN-01");
  const [badgeColor, setBadgeColor] = useState("#14532D");
  const [isActive, setIsActive] = useState(true);
  // Add state + fetch alongside your existing causes useEffect:
  const [fundTags, setFundTags] = useState<FundTagDTO[]>(DEMO_FUND_TAGS);

  useEffect(() => {
    apiFetch<FundTagDTO[]>("/fund-tags")
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setFundTags(res);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    apiFetch<FundTagDTO[]>("/fund-tags?includeInactive=true")
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setTags(res);
      })
      .catch(() => {});
  }, []);

  const sortedTags = [...tags].sort((a, b) => a.sortOrder - b.sortOrder);
  const navPreviewTags = sortedTags.filter((t) => t.isActive && t.showInNav);

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setSlug("");
    setLabel("");
    setDescription("");
    setShowInNav(false);
    setNavHref("");
    setSortOrder(tags.length + 1);
    setIsZakatRingFenced(false);
    setRequiresRitualProof(false);
    setDefaultFcraPurposeCode("FCRA-GEN-01");
    setBadgeColor("#14532D");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (tag: FundTagDTO) => {
    setEditing(tag);
    setCode(tag.code);
    setSlug(tag.slug);
    setLabel(tag.label);
    setDescription(tag.description || "");
    setShowInNav(tag.showInNav);
    setNavHref(tag.navHref || "");
    setSortOrder(tag.sortOrder);
    setIsZakatRingFenced(tag.isZakatRingFenced);
    setRequiresRitualProof(tag.requiresRitualProof);
    setDefaultFcraPurposeCode(tag.defaultFcraPurposeCode || "");
    setBadgeColor(tag.badgeColor || "#14532D");
    setIsActive(tag.isActive);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setBanner(null);

    const payload = {
      code: code
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9_]/g, "_"),
      slug: slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "-"),
      label: label.trim(),
      description: description.trim() || null,
      showInNav,
      navHref: navHref.trim() || null,
      sortOrder: Number(sortOrder) || 0,
      isZakatRingFenced,
      requiresRitualProof,
      defaultFcraPurposeCode: defaultFcraPurposeCode.trim() || null,
      badgeColor,
      isActive,
    };

    try {
      if (editing) {
        const updated = await apiFetch<FundTagDTO>(
          `/admin/fund-tags/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setTags((prev) => prev.map((t) => (t.id === editing.id ? updated : t)));
      } else {
        const created = await apiFetch<FundTagDTO>("/admin/fund-tags", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setTags((prev) => [...prev, created]);
      }
      setBanner({ type: "ok", text: `Saved fund tag "${payload.label}".` });
      setModalOpen(false);
    } catch {
      const localRecord: FundTagDTO = {
        ...payload,
        id: editing?.id || `ft_${Date.now()}`,
        isSystemLocked: editing?.isSystemLocked ?? false,
      };
      setTags((prev) =>
        editing
          ? prev.map((t) => (t.id === editing.id ? localRecord : t))
          : [...prev, localRecord]
      );
      setBanner({
        type: "ok",
        text: `Updated "${payload.label}" locally (API offline fallback).`,
      });
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNav = async (tag: FundTagDTO) => {
    const nextVal = !tag.showInNav;
    setTags((prev) =>
      prev.map((t) => (t.id === tag.id ? { ...t, showInNav: nextVal } : t))
    );
    try {
      await apiFetch(`/admin/fund-tags/${tag.id}`, {
        method: "PATCH",
        body: JSON.stringify({ showInNav: nextVal }),
      });
    } catch {
      // Keep optimistic update in offline mode
    }
  };

  const handleDelete = async (tag: FundTagDTO) => {
    if (tag.isSystemLocked) return;
    if (!confirm(`Delete or disable fund tag "${tag.label}" (${tag.code})?`))
      return;

    try {
      await apiFetch(`/admin/fund-tags/${tag.id}`, { method: "DELETE" });
      setTags((prev) => prev.filter((t) => t.id !== tag.id));
      setBanner({ type: "ok", text: `Deleted fund tag "${tag.label}".` });
    } catch {
      setTags((prev) => prev.filter((t) => t.id !== tag.id));
      setBanner({ type: "ok", text: `Removed "${tag.label}" locally.` });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Fund Tags & Storefront Navbar
          </h1>
          <p className="text-xs text-[#475569]">
            Manage donation fund tags, Zakat ring-fencing rules, and which tags
            appear in the public top navbar.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> New Fund Tag
        </button>
      </div>

      {/* Live Storefront Navbar Preview */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-[#14532D]" /> Public Storefront
            Navbar Preview
          </span>
          <span className="text-slate-400">Recommended: 3–5 dynamic tags</span>
        </div>
        <div className="px-4 py-2.5 rounded border border-stone-200 bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-bold text-[#14532D] tracking-tight">
            ACT FOUNDATIONS
          </span>
          <div className="flex flex-wrap items-center gap-4 text-slate-700 font-medium">
            {navPreviewTags.map((t) => (
              <span key={t.id} className="hover:text-[#14532D]">
                {t.label}
              </span>
            ))}
            <span className="text-slate-400">|</span>
            <span className="text-slate-500">Zakat Calculator</span>
            <span className="text-slate-500">Track Proof</span>
          </div>
        </div>
      </div>

      {banner && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
            banner.type === "ok"
              ? "bg-[#DCFCE7] text-[#15803D]"
              : "bg-[#FEE2E2] text-[#B91C1C]"
          }`}
        >
          {banner.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Fund Tags Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase text-[#475569]">
                <th className="py-2.5 px-3 w-12">Order</th>
                <th className="py-2.5 px-3">Label & Code</th>
                <th className="py-2.5 px-3">Compliance Rules</th>
                <th className="py-2.5 px-3">Navbar Link</th>
                <th className="py-2.5 px-3 text-center">In Navbar</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {sortedTags.map((tag) => (
                <tr
                  key={tag.id}
                  className={`hover:bg-slate-50 ${
                    !tag.isActive ? "opacity-50" : ""
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">
                    #{tag.sortOrder}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: tag.badgeColor }}
                      />
                      <span className="font-bold text-slate-900">
                        {tag.label}
                      </span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {tag.code}
                      </span>
                      {tag.isSystemLocked && (
                        <Lock
                          className="h-3 w-3 text-slate-400"
                          title="Core system tag"
                        />
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 space-x-1.5 whitespace-nowrap">
                    {tag.isZakatRingFenced && (
                      <span className="px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold">
                        100% Zakat
                      </span>
                    )}
                    {tag.requiresRitualProof && (
                      <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] text-[10px] font-semibold">
                        Ritual Proof
                      </span>
                    )}
                    {tag.defaultFcraPurposeCode && (
                      <span className="font-mono text-[10px] text-slate-500">
                        {tag.defaultFcraPurposeCode}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                    {tag.navHref || `/appeals?fundTag=${tag.code}`}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleNav(tag)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        tag.showInNav
                          ? "bg-[#14532D] text-white"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {tag.showInNav ? "VISIBLE" : "HIDDEN"}
                    </button>
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => openEdit(tag)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 font-medium"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    {!tag.isSystemLocked && (
                      <button
                        onClick={() => handleDelete(tag)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-200 bg-[#FEE2E2] text-[#B91C1C] font-medium"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">
                {editing ? `Edit Fund Tag: ${editing.code}` : "Create Fund Tag"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    Display Label *
                  </label>
                  <input
                    required
                    value={label}
                    onChange={(e) => {
                      setLabel(e.target.value);
                      if (!editing) {
                        setCode(
                          e.target.value
                            .toUpperCase()
                            .replace(/[^A-Z0-9]+/g, "_")
                        );
                        setSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")
                        );
                      }
                    }}
                    placeholder="e.g., Fidyah"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    System Code *
                  </label>
                  <input
                    required
                    disabled={Boolean(editing?.isSystemLocked)}
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="FIDYAH"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono disabled:bg-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Slug *</label>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    Default FCRA Code
                  </label>
                  <input
                    value={defaultFcraPurposeCode}
                    onChange={(e) => setDefaultFcraPurposeCode(e.target.value)}
                    placeholder="FCRA-REL-01"
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold mb-1">
                    Custom Navbar Path (Optional)
                  </label>
                  <input
                    value={navHref}
                    onChange={(e) => setNavHref(e.target.value)}
                    placeholder={`/appeals?fundTag=${code || "CODE"}`}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) =>
                      setSortOrder(parseInt(e.target.value, 10) || 0)
                    }
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-[#14532D]">
                  <input
                    type="checkbox"
                    checked={showInNav}
                    onChange={(e) => setShowInNav(e.target.checked)}
                  />
                  <span>Show in Storefront Navbar</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isZakatRingFenced}
                    onChange={(e) => setIsZakatRingFenced(e.target.checked)}
                  />
                  <span>100% Zakat Ring-Fenced</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requiresRitualProof}
                    onChange={(e) => setRequiresRitualProof(e.target.checked)}
                  />
                  <span>Requires Ritual Proof</span>
                </label>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-1.5 rounded border border-[#E2E8F0] text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white font-semibold"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Fund Tag
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
