'use client';

import React, { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { CmsPageDTO } from '@/types/api';

interface PagePreviewCanvasProps {
  page: CmsPageDTO;
  selectedBlockIdx: number;
  onSelectBlock: (idx: number) => void;
}

export function PagePreviewCanvas({
  page,
  selectedBlockIdx,
  onSelectBlock,
}: PagePreviewCanvasProps) {
  const [viewport, setViewport] = useState<'DESKTOP' | 'MOBILE'>('DESKTOP');

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-800">Live Page Preview</span>
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-200 text-slate-700">
            /{page.slug}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setViewport('DESKTOP')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border ${
              viewport === 'DESKTOP'
                ? 'border-[#14532D] bg-green-50 text-[#14532D] font-semibold'
                : 'border-[#E2E8F0] bg-white text-slate-600'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Desktop
          </button>
          <button
            type="button"
            onClick={() => setViewport('MOBILE')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border ${
              viewport === 'MOBILE'
                ? 'border-[#14532D] bg-green-50 text-[#14532D] font-semibold'
                : 'border-[#E2E8F0] bg-white text-slate-600'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </button>
        </div>
      </div>

      <div className="p-6 bg-slate-100/70 flex justify-center">
        <div
          className={`${
            viewport === 'MOBILE' ? 'w-full max-w-[390px]' : 'w-full max-w-5xl'
          } bg-[#FAF8F5] border border-[#E2E8F0] rounded-lg shadow-sm overflow-hidden transition-all`}
        >
          <div className="px-5 py-3 bg-white border-b border-stone-200 flex items-center justify-between text-xs">
            <span className="font-bold tracking-tight text-[#14532D]">ACT FOUNDATIONS</span>
            <div className="flex items-center gap-4 text-stone-600">
              <span>Appeals</span>
              <span>Zakat</span>
              <span>Track Proof</span>
            </div>
          </div>

          <div className="divide-y divide-stone-200">
            {page.blocks
              .filter((b) => b.isActive)
              .map((blk) => {
                const actualIdx = page.blocks.findIndex((x) => x.id === blk.id);
                const isSelected = actualIdx === selectedBlockIdx;

                return (
                  <div
                    key={blk.id}
                    onClick={() => onSelectBlock(actualIdx)}
                    className={`p-6 cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-inset ring-[#14532D]' : 'hover:bg-white/60'
                    }`}
                  >
                    {blk.type === 'HERO' && (
                      <div className="space-y-3 max-w-2xl">
                        {Boolean(blk.props.badge) && (
                          <span className="inline-block px-2.5 py-1 rounded-full bg-[#14532D]/10 text-[#14532D] text-[11px] font-semibold">
                            {String(blk.props.badge)}
                          </span>
                        )}
                        <h2 className="text-2xl font-bold text-stone-900 leading-tight">
                          {String(blk.props.headline || 'Hero Headline')}
                        </h2>
                        <p className="text-sm text-stone-600">
                          {String(blk.props.subheadline || '')}
                        </p>
                        <span className="inline-block mt-1 px-4 py-2 rounded-md bg-[#14532D] text-white text-xs font-semibold">
                          {String(blk.props.ctaLabel || 'Donate Now')}
                        </span>
                      </div>
                    )}

                    {blk.type === 'RICH_TEXT' && (
                      <div className="space-y-2 max-w-3xl">
                        <h3 className="text-lg font-bold text-stone-900">
                          {String(blk.props.heading || 'Section Heading')}
                        </h3>
                        <p className="text-xs leading-relaxed text-stone-700 whitespace-pre-line">
                          {String(blk.props.markdown || '')}
                        </p>
                      </div>
                    )}

                    {blk.type === 'IMPACT_STATS' && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {(
                          (blk.props.items as Array<{ label: string; value: string }>) || []
                        ).map((item, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-lg bg-white border border-stone-200 text-center"
                          >
                            <div className="text-xl font-bold text-[#14532D] tabular-nums">
                              {item.value}
                            </div>
                            <div className="text-xs text-stone-600 mt-0.5">{item.label}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {blk.type === 'CAUSE_GRID' && (
                      <div className="space-y-3">
                        <h3 className="text-base font-bold text-stone-900">
                          {String(blk.props.heading || 'Active Appeals')} (Max{' '}
                          {Number(blk.props.limit || 6)})
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="p-3.5 rounded-lg bg-white border border-stone-200">
                            <span className="text-[10px] font-semibold text-[#14532D]">
                              QURBANI • BIHAR & ASSAM
                            </span>
                            <div className="font-bold text-stone-900 mt-1">
                              Qurbani / Udhiyah in India
                            </div>
                          </div>
                          <div className="p-3.5 rounded-lg bg-white border border-stone-200">
                            <span className="text-[10px] font-semibold text-[#14532D]">
                              100% ZAKAT POLICY
                            </span>
                            <div className="font-bold text-stone-900 mt-1">
                              Direct Zakat Distribution Fund
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {blk.type === 'FAQ' && (
                      <div className="space-y-2.5 max-w-3xl">
                        <h3 className="text-base font-bold text-stone-900">
                          {String(blk.props.heading || 'FAQs')}
                        </h3>
                        {((blk.props.items as Array<{ q: string; a: string }>) || []).map(
                          (faq, i) => (
                            <div
                              key={i}
                              className="p-3 rounded bg-white border border-stone-200 text-xs"
                            >
                              <div className="font-bold text-stone-900">{faq.q}</div>
                              <div className="text-stone-600 mt-1">{faq.a}</div>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {blk.type === 'COMPLIANCE_DOCS' && (
                      <div className="p-4 rounded-lg bg-white border border-stone-200 text-xs space-y-1">
                        <div className="font-bold text-[#14532D]">
                          Statutory FCRA & Shariah Transparency
                        </div>
                        <p className="text-stone-700">{String(blk.props.fcraNotice || '')}</p>
                        <div className="text-[11px] text-stone-500">
                          Statutory Admin Expense Cap: {Number(blk.props.adminCapPercent || 20)}%
                        </div>
                      </div>
                    )}

                    {blk.type === 'CTA_BANNER' && (
                      <div className="p-5 rounded-lg bg-[#14532D] text-white flex flex-wrap items-center justify-between gap-3">
                        <div className="text-sm font-bold">
                          {String(blk.props.title || 'Call to Action')}
                        </div>
                        <span className="px-3.5 py-1.5 rounded bg-white text-[#14532D] text-xs font-bold">
                          {String(blk.props.buttonLabel || 'Learn More')}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
