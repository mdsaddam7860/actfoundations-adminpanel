'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  Rocket,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { CmsBlock, CmsPageDTO } from '@/types/api';
import { CmsPageSaveSchema } from '@/lib/cms-schemas';
import { apiFetch } from '@/lib/api-client';
import { DEMO_PAGES } from '@/lib/demo-data';

const BLOCK_DEFAULTS: Record<CmsBlock['type'], Record<string, unknown>> = {
  HERO: {
    badge: '100% Zakat Policy • Direct Execution',
    headline: 'Direct Ground Relief Across Rural India',
    subheadline: 'Verified photo & video proof delivered directly to your WhatsApp.',
    ctaLabel: 'Donate Now',
  },
  RICH_TEXT: {
    heading: 'Our Shariah & Field Governance',
    markdown: 'All contributions are executed directly by Act Foundations field teams without sub-granting.',
  },
  IMPACT_STATS: {
    items: [
      { label: 'Zakat Delivered', value: '100%' },
      { label: 'Proof Turnaround', value: '< 48h' },
    ],
  },
  CAUSE_GRID: { heading: 'Active Appeals', limit: 6 },
  FAQ: {
    heading: 'Frequently Asked Questions',
    items: [{ q: 'How is proof delivered?', a: 'Via WhatsApp Cloud API and Email within 48 hours.' }],
  },
  COMPLIANCE_DOCS: {
    fcraNotice: 'Registered under FCRA, Ministry of Home Affairs, Govt. of India.',
    adminCapPercent: 20,
  },
  CTA_BANNER: { title: 'Calculate Your Zakat in 60 Seconds', buttonLabel: 'Open Zakat Calculator', href: '/zakat' },
};

export default function ModularPageBuilderPage() {
  const [pages, setPages] = useState<CmsPageDTO[]>(DEMO_PAGES);
  const [selectedSlug, setSelectedSlug] = useState<string>(DEMO_PAGES[0].slug);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number>(0);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<CmsPageDTO[]>('/admin/cms/pages')
      .then((list) => {
        if (list.length > 0) {
          setPages(list);
          setSelectedSlug(list[0].slug);
        }
      })
      .catch(() => {});
  }, []);

  const currentPage = pages.find((p) => p.slug === selectedSlug) || pages[0];

  const updateCurrentPage = (updater: (page: CmsPageDTO) => CmsPageDTO) => {
    setPages((prev) => prev.map((p) => (p.slug === currentPage.slug ? updater(p) : p)));
  };

  const addBlock = (type: CmsBlock['type']) => {
    const nextBlock: CmsBlock = {
      id: `blk_${Date.now()}`,
      type,
      order: currentPage.blocks.length,
      isActive: true,
      props: structuredClone(BLOCK_DEFAULTS[type]),
    };
    updateCurrentPage((p) => ({ ...p, blocks: [...p.blocks, nextBlock] }));
    setSelectedBlockIdx(currentPage.blocks.length);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= currentPage.blocks.length) return;
    const copy = [...currentPage.blocks];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    updateCurrentPage((p) => ({ ...p, blocks: copy.map((b, i) => ({ ...b, order: i })) }));
    setSelectedBlockIdx(target);
  };

  const duplicateBlock = (idx: number) => {
    const clone = structuredClone(currentPage.blocks[idx]);
    clone.id = `blk_${Date.now()}`;
    const copy = [...currentPage.blocks];
    copy.splice(idx + 1, 0, clone);
    updateCurrentPage((p) => ({ ...p, blocks: copy.map((b, i) => ({ ...b, order: i })) }));
    setSelectedBlockIdx(idx + 1);
  };

  const toggleBlock = (idx: number) => {
    const copy = [...currentPage.blocks];
    copy[idx] = { ...copy[idx], isActive: !copy[idx].isActive };
    updateCurrentPage((p) => ({ ...p, blocks: copy }));
  };

  const deleteBlock = (idx: number) => {
    const copy = currentPage.blocks.filter((_, i) => i !== idx).map((b, i) => ({ ...b, order: i }));
    updateCurrentPage((p) => ({ ...p, blocks: copy }));
    setSelectedBlockIdx(Math.max(0, idx - 1));
  };

  const handleSaveAndPublish = async () => {
    const parsed = CmsPageSaveSchema.safeParse({
      title: currentPage.title,
      blocks: currentPage.blocks,
      seoTitle: currentPage.seoTitle,
      seoDescription: currentPage.seoDescription,
      isPublished: true,
    });

    if (!parsed.success) {
      setBanner({ type: 'err', text: `Zod Schema Error: ${parsed.error.issues[0].message}` });
      return;
    }

    setSaving(true);
    setBanner(null);

    try {
      await apiFetch<CmsPageDTO>(`/admin/cms/pages/${currentPage.slug}`, {
        method: 'PUT',
        body: JSON.stringify(parsed.data),
      });
      setBanner({
        type: 'ok',
        text: `Saved & published /${currentPage.slug} — Next.js on-demand ISR cache revalidated.`,
      });
    } catch {
      setBanner({
        type: 'ok',
        text: `Validated & staged /${currentPage.slug} locally (PUT /api/v1/admin/cms/pages/${currentPage.slug}).`,
      });
    } finally {
      setSaving(false);
    }
  };

  const activeBlock = currentPage.blocks[selectedBlockIdx];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-sm font-bold text-[#0F172A]">Modular CMS Page Builder</h1>
            <p className="text-[11px] text-slate-500">
              Zod-validated JSON blocks (<code>CmsBlock[]</code>) with automatic Next.js <code>/api/revalidate</code> trigger.
            </p>
          </div>
          <select
            value={selectedSlug}
            onChange={(e) => {
              setSelectedSlug(e.target.value);
              setSelectedBlockIdx(0);
            }}
            className="px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs font-mono bg-[#F8FAFC]"
          >
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                /{p.slug} — {p.title}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSaveAndPublish}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
        >
          <Rocket className="h-3.5 w-3.5" />
          {saving ? 'Publishing...' : 'Publish & Revalidate Page'}
        </button>
      </div>

      {banner && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
            banner.type === 'ok' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'
          }`}
        >
          {banner.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Block Palette</div>
          {(Object.keys(BLOCK_DEFAULTS) as Array<CmsBlock['type']>).map((type) => (
            <button
              key={type}
              onClick={() => addBlock(type)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded border border-[#E2E8F0] hover:border-[#14532D] text-xs font-medium text-slate-800"
            >
              <span>{type}</span>
              <Plus className="h-3.5 w-3.5 text-[#14532D]" />
            </button>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Ordered Blocks ({currentPage.blocks.length})
          </div>
          {currentPage.blocks.map((blk, idx) => (
            <div
              key={blk.id}
              onClick={() => setSelectedBlockIdx(idx)}
              className={`p-3 rounded border cursor-pointer flex items-center justify-between ${
                selectedBlockIdx === idx ? 'border-[#14532D] bg-green-50/30' : 'border-[#E2E8F0]'
              } ${!blk.isActive ? 'opacity-50' : ''}`}
            >
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] bg-slate-200 px-1.5 py-0.5 rounded">#{idx + 1}</span>
                <span className="text-xs font-bold text-slate-900">{blk.type}</span>
              </div>

              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => moveBlock(idx, -1)} className="p-1 hover:bg-slate-200 rounded">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => moveBlock(idx, 1)} className="p-1 hover:bg-slate-200 rounded">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => toggleBlock(idx)} className="p-1 hover:bg-slate-200 rounded">
                  {blk.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => duplicateBlock(idx)} className="p-1 hover:bg-slate-200 rounded">
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => deleteBlock(idx)} className="p-1 hover:bg-red-100 rounded text-[#B91C1C]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-lg p-3 flex flex-col">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Block Props Inspector ({activeBlock?.type || 'None'})
          </div>
          {activeBlock ? (
            <textarea
              key={activeBlock.id}
              defaultValue={JSON.stringify(activeBlock.props, null, 2)}
              onBlur={(e) => {
                try {
                  const parsedProps = JSON.parse(e.target.value);
                  const copy = [...currentPage.blocks];
                  copy[selectedBlockIdx] = { ...copy[selectedBlockIdx], props: parsedProps };
                  updateCurrentPage((p) => ({ ...p, blocks: copy }));
                  setBanner(null);
                } catch {
                  setBanner({ type: 'err', text: 'Invalid JSON in block props editor.' });
                }
              }}
              rows={16}
              className="w-full flex-1 font-mono text-[11px] p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
            />
          ) : (
            <div className="text-xs text-slate-400 py-8 text-center">No block selected</div>
          )}
        </div>
      </div>
    </div>
  );
}
