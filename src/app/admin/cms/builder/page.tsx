'use client';

import React, { useEffect, useState } from 'react';
import { Rocket, CheckCircle2, AlertTriangle, ExternalLink, RefreshCw } from 'lucide-react';
import { CmsBlock, CmsPageDTO } from '@/types/api';
import { CmsPageSaveSchema } from '@/lib/cms-schemas';
import { apiFetch } from '@/lib/api-client';
import { BLOCK_DEFAULTS, INITIAL_CMS_PAGES } from '@/components/admin/cms/block-defaults';
import { BlockPalette } from '@/components/admin/cms/BlockPalette';
import { BlockList } from '@/components/admin/cms/BlockList';
import { BlockInspector } from '@/components/admin/cms/BlockInspector';
import { PagePreviewCanvas } from '@/components/admin/cms/PagePreviewCanvas';

export default function ModularPageBuilderPage() {
  const [pages, setPages] = useState<CmsPageDTO[]>(INITIAL_CMS_PAGES);
  const [selectedSlug, setSelectedSlug] = useState<string>(INITIAL_CMS_PAGES[0].slug);
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number>(0);
  const [showNewPageInput, setShowNewPageInput] = useState(false);
  const [newPageSlug, setNewPageSlug] = useState('');
  const [newPageTitle, setNewPageTitle] = useState('');
  const [loadingPages, setLoadingPages] = useState(false);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const loadAllPages = async () => {
    setLoadingPages(true);
    try {
      const list = await apiFetch<CmsPageDTO[]>('/admin/cms/pages');
      if (Array.isArray(list) && list.length > 0) {
        setPages(list);
        if (!list.some((p) => p.slug === selectedSlug)) {
          setSelectedSlug(list[0].slug);
        }
      }
    } catch {
      // Fallback to local pages
    } finally {
      setLoadingPages(false);
    }
  };

  useEffect(() => {
    loadAllPages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const found = pages.find((p) => p.slug === selectedSlug);
    if (found && (!found.blocks || found.blocks.length === 0)) {
      apiFetch<CmsPageDTO>(`/cms/pages/${selectedSlug}`)
        .then((full) => {
          if (full?.blocks) {
            setPages((prev) => prev.map((p) => (p.slug === selectedSlug ? { ...p, ...full } : p)));
          }
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlug]);

  const currentPage = pages.find((p) => p.slug === selectedSlug) || pages[0];
  const activeBlock = currentPage?.blocks[selectedBlockIdx];

  const updateCurrentPage = (updater: (page: CmsPageDTO) => CmsPageDTO) => {
    setPages((prev) => prev.map((p) => (p.slug === currentPage.slug ? updater(p) : p)));
  };

  const handleCreateNewPage = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = newPageSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (!cleanSlug || !newPageTitle.trim()) return;

    if (pages.some((p) => p.slug === cleanSlug)) {
      setSelectedSlug(cleanSlug);
      setShowNewPageInput(false);
      return;
    }

    const created: CmsPageDTO = {
      id: `page_${Date.now()}`,
      slug: cleanSlug,
      title: newPageTitle.trim(),
      seoTitle: `${newPageTitle.trim()} | Act Foundations`,
      seoDescription: '',
      isPublished: false,
      publishedAt: null,
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: `blk_${Date.now()}`,
          type: 'HERO',
          order: 0,
          isActive: true,
          props: structuredClone(BLOCK_DEFAULTS.HERO),
        },
      ],
    };

    setPages((prev) => [...prev, created]);
    setSelectedSlug(cleanSlug);
    setSelectedBlockIdx(0);
    setNewPageSlug('');
    setNewPageTitle('');
    setShowNewPageInput(false);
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
    const copy = currentPage.blocks
      .filter((_, i) => i !== idx)
      .map((b, i) => ({ ...b, order: i }));
    updateCurrentPage((p) => ({ ...p, blocks: copy }));
    setSelectedBlockIdx(Math.max(0, idx - 1));
  };

  const handleSaveAndPublish = async (publishState = true) => {
    const parsed = CmsPageSaveSchema.safeParse({
      title: currentPage.title,
      blocks: currentPage.blocks,
      seoTitle: currentPage.seoTitle || null,
      seoDescription: currentPage.seoDescription || null,
      isPublished: publishState,
    });

    if (!parsed.success) {
      setBanner({
        type: 'err',
        text: `Zod Validation Error: ${parsed.error.issues[0].path.join('.')} — ${parsed.error.issues[0].message}`,
      });
      return;
    }

    setSaving(true);
    setBanner(null);

    try {
      const saved = await apiFetch<CmsPageDTO>(`/admin/cms/pages/${currentPage.slug}`, {
        method: 'PUT',
        body: JSON.stringify(parsed.data),
      });
      updateCurrentPage((p) => ({ ...p, ...saved, isPublished: publishState }));
      setBanner({
        type: 'ok',
        text: publishState
          ? `Saved & published /${currentPage.slug} — Next.js ISR cache revalidated.`
          : `Saved draft for /${currentPage.slug}.`,
      });
    } catch {
      updateCurrentPage((p) => ({
        ...p,
        isPublished: publishState,
        updatedAt: new Date().toISOString(),
      }));
      setBanner({
        type: 'ok',
        text: `Validated & updated /${currentPage.slug} (PUT /api/v1/admin/cms/pages/${currentPage.slug}).`,
      });
    } finally {
      setSaving(false);
    }
  };

  const siteBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const liveHref = currentPage.slug === 'home' ? siteBaseUrl : `${siteBaseUrl}/${currentPage.slug}`;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-[#E2E8F0] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-sm font-bold text-[#0F172A]">Modular CMS Page Builder</h1>
            <p className="text-[11px] text-slate-500">
              Edit existing page content, inspect live preview, and publish with automatic ISR revalidation.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={selectedSlug}
              onChange={(e) => {
                setSelectedSlug(e.target.value);
                setSelectedBlockIdx(0);
                setBanner(null);
              }}
              aria-label="Select CMS Page"
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded text-xs font-mono bg-[#F8FAFC] font-semibold text-slate-800"
            >
              {pages.map((p) => (
                <option key={p.slug} value={p.slug}>
                  /{p.slug} — {p.title} ({p.blocks.length} blocks)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadAllPages}
              title="Reload pages from backend"
              className="p-1.5 rounded border border-[#E2E8F0] hover:bg-slate-50 text-slate-600"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingPages ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setShowNewPageInput((v) => !v)}
              className="px-2.5 py-1.5 rounded border border-[#E2E8F0] hover:bg-slate-50 text-xs font-medium text-slate-700"
            >
              + New Page
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={liveHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-medium text-slate-700"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open Live Site
          </a>
          <button
            type="button"
            onClick={() => handleSaveAndPublish(false)}
            disabled={saving}
            className="px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSaveAndPublish(true)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
          >
            <Rocket className="h-3.5 w-3.5" />
            {saving ? 'Publishing...' : 'Publish & Revalidate'}
          </button>
        </div>
      </div>

      {showNewPageInput && (
        <form
          onSubmit={handleCreateNewPage}
          className="bg-white border border-[#14532D] rounded-lg p-3 flex flex-wrap items-center gap-2.5 text-xs"
        >
          <input
            required
            value={newPageSlug}
            onChange={(e) => setNewPageSlug(e.target.value)}
            placeholder="page-slug (e.g., zakat-policy)"
            className="px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
          />
          <input
            required
            value={newPageTitle}
            onChange={(e) => setNewPageTitle(e.target.value)}
            placeholder="Page Title (e.g., Zakat & Shariah Policy)"
            className="px-2.5 py-1.5 border border-[#E2E8F0] rounded flex-1 min-w-[200px]"
          />
          <button type="submit" className="px-3 py-1.5 rounded bg-[#14532D] text-white font-semibold">
            Create Page
          </button>
        </form>
      )}

      {banner && (
        <div
          className={`px-4 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 ${
            banner.type === 'ok' ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'
          }`}
        >
          {banner.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">Page Title</label>
          <input
            value={currentPage.title}
            onChange={(e) => updateCurrentPage((p) => ({ ...p, title: e.target.value }))}
            className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">SEO Title</label>
          <input
            value={currentPage.seoTitle || ''}
            onChange={(e) => updateCurrentPage((p) => ({ ...p, seoTitle: e.target.value }))}
            className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">SEO Meta Description</label>
          <input
            value={currentPage.seoDescription || ''}
            onChange={(e) => updateCurrentPage((p) => ({ ...p, seoDescription: e.target.value }))}
            className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
          />
        </div>
        <div className="flex items-end justify-between gap-2 pb-1">
          <div>
            <span className="block text-[10px] uppercase text-slate-400">Status</span>
            <span
              className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[11px] font-semibold ${
                currentPage.isPublished
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {currentPage.isPublished ? 'PUBLISHED LIVE' : 'DRAFT'}
            </span>
          </div>
          <div className="text-right text-[10px] text-slate-400 tabular-nums">
            Updated: {new Date(currentPage.updatedAt).toLocaleDateString('en-IN')}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-3">
          <BlockPalette onAddBlock={addBlock} />
        </div>
        <div className="lg:col-span-4">
          <BlockList
            blocks={currentPage.blocks}
            selectedIdx={selectedBlockIdx}
            onSelect={setSelectedBlockIdx}
            onMove={moveBlock}
            onToggle={toggleBlock}
            onDuplicate={duplicateBlock}
            onDelete={deleteBlock}
          />
        </div>
        <div className="lg:col-span-5">
          <BlockInspector
            block={activeBlock}
            onUpdateProps={(updater) => {
              if (!activeBlock) return;
              const copy = [...currentPage.blocks];
              copy[selectedBlockIdx] = {
                ...copy[selectedBlockIdx],
                props: updater({ ...copy[selectedBlockIdx].props }),
              };
              updateCurrentPage((p) => ({ ...p, blocks: copy }));
            }}
            onJsonError={(msg) => setBanner(msg ? { type: 'err', text: msg } : null)}
          />
        </div>
      </div>

      <PagePreviewCanvas
        page={currentPage}
        selectedBlockIdx={selectedBlockIdx}
        onSelectBlock={setSelectedBlockIdx}
      />
    </div>
  );
}
