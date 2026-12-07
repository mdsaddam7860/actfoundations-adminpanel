'use client';

import React, { useState } from 'react';
import { Code2, SlidersHorizontal, Trash2 } from 'lucide-react';
import { CmsBlock } from '@/types/api';

interface BlockInspectorProps {
  block: CmsBlock | undefined;
  onUpdateProps: (updater: (props: Record<string, unknown>) => Record<string, unknown>) => void;
  onJsonError: (msg: string | null) => void;
}

export function BlockInspector({ block, onUpdateProps, onJsonError }: BlockInspectorProps) {
  const [mode, setMode] = useState<'FORM' | 'JSON'>('FORM');

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 flex flex-col space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
          Edit Content: {block?.type || 'None'}
        </span>
        <div className="inline-flex rounded border border-[#E2E8F0] overflow-hidden text-[11px]">
          <button
            type="button"
            onClick={() => setMode('FORM')}
            className={`px-2.5 py-1 flex items-center gap-1 font-medium ${
              mode === 'FORM' ? 'bg-[#14532D] text-white' : 'bg-white text-slate-600'
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" /> Form
          </button>
          <button
            type="button"
            onClick={() => setMode('JSON')}
            className={`px-2.5 py-1 flex items-center gap-1 font-medium ${
              mode === 'JSON' ? 'bg-[#14532D] text-white' : 'bg-white text-slate-600'
            }`}
          >
            <Code2 className="h-3 w-3" /> JSON
          </button>
        </div>
      </div>

      {!block ? (
        <div className="text-slate-400 py-10 text-center">Select a section to edit its content</div>
      ) : mode === 'JSON' ? (
        <textarea
          key={block.id}
          defaultValue={JSON.stringify(block.props, null, 2)}
          onBlur={(e) => {
            try {
              const parsed = JSON.parse(e.target.value);
              onUpdateProps(() => parsed);
              onJsonError(null);
            } catch {
              onJsonError('Invalid JSON syntax in block editor.');
            }
          }}
          rows={15}
          className="w-full flex-1 font-mono text-[11px] p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded focus:outline-none focus:border-[#14532D]"
        />
      ) : (
        <div className="space-y-3">
          {block.type === 'HERO' && (
            <>
              <div>
                <label className="block font-semibold mb-1">Top Trust Badge</label>
                <input
                  value={(block.props.badge as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, badge: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Hero Headline</label>
                <input
                  value={(block.props.headline as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, headline: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Subheadline</label>
                <textarea
                  rows={2}
                  value={(block.props.subheadline as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, subheadline: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">CTA Label</label>
                  <input
                    value={(block.props.ctaLabel as string) || ''}
                    onChange={(e) => onUpdateProps((p) => ({ ...p, ctaLabel: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">CTA Path</label>
                  <input
                    value={(block.props.ctaHref as string) || '/appeals'}
                    onChange={(e) => onUpdateProps((p) => ({ ...p, ctaHref: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>
            </>
          )}

          {block.type === 'RICH_TEXT' && (
            <>
              <div>
                <label className="block font-semibold mb-1">Section Heading</label>
                <input
                  value={(block.props.heading as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, heading: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Body Copy / Markdown</label>
                <textarea
                  rows={5}
                  value={(block.props.markdown as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, markdown: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
            </>
          )}

          {block.type === 'IMPACT_STATS' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold">Stat Counters</label>
                <button
                  type="button"
                  onClick={() => {
                    const items = Array.isArray(block.props.items)
                      ? [...(block.props.items as Array<{ label: string; value: string }>)]
                      : [];
                    items.push({ label: 'New Metric', value: '100%' });
                    onUpdateProps((p) => ({ ...p, items }));
                  }}
                  className="text-[11px] font-semibold text-[#14532D] hover:underline"
                >
                  + Add Stat
                </button>
              </div>
              {((block.props.items as Array<{ label: string; value: string }>) || []).map(
                (stat, sIdx) => (
                  <div key={sIdx} className="grid grid-cols-12 gap-1.5 items-center">
                    <input
                      value={stat.value}
                      onChange={(e) => {
                        const items = [
                          ...(block.props.items as Array<{ label: string; value: string }>),
                        ];
                        items[sIdx] = { ...items[sIdx], value: e.target.value };
                        onUpdateProps((p) => ({ ...p, items }));
                      }}
                      className="col-span-4 px-2 py-1 border border-[#E2E8F0] rounded font-bold"
                    />
                    <input
                      value={stat.label}
                      onChange={(e) => {
                        const items = [
                          ...(block.props.items as Array<{ label: string; value: string }>),
                        ];
                        items[sIdx] = { ...items[sIdx], label: e.target.value };
                        onUpdateProps((p) => ({ ...p, items }));
                      }}
                      className="col-span-7 px-2 py-1 border border-[#E2E8F0] rounded"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const items = (
                          block.props.items as Array<{ label: string; value: string }>
                        ).filter((_, i) => i !== sIdx);
                        onUpdateProps((p) => ({ ...p, items }));
                      }}
                      className="col-span-1 text-[#B91C1C] flex justify-center"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              )}
            </div>
          )}

          {block.type === 'FAQ' && (
            <div className="space-y-2.5">
              <div>
                <label className="block font-semibold mb-1">FAQ Heading</label>
                <input
                  value={(block.props.heading as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, heading: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold">Questions & Answers</span>
                <button
                  type="button"
                  onClick={() => {
                    const items = Array.isArray(block.props.items)
                      ? [...(block.props.items as Array<{ q: string; a: string }>)]
                      : [];
                    items.push({ q: 'New question?', a: 'Detailed answer...' });
                    onUpdateProps((p) => ({ ...p, items }));
                  }}
                  className="text-[11px] font-semibold text-[#14532D] hover:underline"
                >
                  + Add FAQ
                </button>
              </div>
              {((block.props.items as Array<{ q: string; a: string }>) || []).map((faq, fIdx) => (
                <div
                  key={fIdx}
                  className="p-2.5 rounded border border-[#E2E8F0] bg-[#F8FAFC] space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      value={faq.q}
                      onChange={(e) => {
                        const items = [
                          ...(block.props.items as Array<{ q: string; a: string }>),
                        ];
                        items[fIdx] = { ...items[fIdx], q: e.target.value };
                        onUpdateProps((p) => ({ ...p, items }));
                      }}
                      className="flex-1 px-2 py-1 border border-[#E2E8F0] rounded bg-white font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const items = (
                          block.props.items as Array<{ q: string; a: string }>
                        ).filter((_, i) => i !== fIdx);
                        onUpdateProps((p) => ({ ...p, items }));
                      }}
                      className="text-[#B91C1C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.a}
                    onChange={(e) => {
                      const items = [
                        ...(block.props.items as Array<{ q: string; a: string }>),
                      ];
                      items[fIdx] = { ...items[fIdx], a: e.target.value };
                      onUpdateProps((p) => ({ ...p, items }));
                    }}
                    className="w-full px-2 py-1 border border-[#E2E8F0] rounded bg-white"
                  />
                </div>
              ))}
            </div>
          )}

          {block.type === 'CAUSE_GRID' && (
            <>
              <div>
                <label className="block font-semibold mb-1">Section Heading</label>
                <input
                  value={(block.props.heading as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, heading: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Max Causes Displayed</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={Number(block.props.limit || 6)}
                  onChange={(e) =>
                    onUpdateProps((p) => ({
                      ...p,
                      limit: parseInt(e.target.value, 10) || 6,
                    }))
                  }
                  className="w-28 px-2.5 py-1.5 border border-[#E2E8F0] rounded tabular-nums"
                />
              </div>
            </>
          )}

          {block.type === 'COMPLIANCE_DOCS' && (
            <>
              <div>
                <label className="block font-semibold mb-1">FCRA & Statutory Disclosure Text</label>
                <textarea
                  rows={3}
                  value={(block.props.fcraNotice as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, fcraNotice: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Admin Expense Cap (%)</label>
                <input
                  type="number"
                  value={Number(block.props.adminCapPercent || 20)}
                  onChange={(e) =>
                    onUpdateProps((p) => ({
                      ...p,
                      adminCapPercent: parseFloat(e.target.value) || 20,
                    }))
                  }
                  className="w-28 px-2.5 py-1.5 border border-[#E2E8F0] rounded tabular-nums"
                />
              </div>
            </>
          )}

          {block.type === 'CTA_BANNER' && (
            <>
              <div>
                <label className="block font-semibold mb-1">Banner Title</label>
                <input
                  value={(block.props.title as string) || ''}
                  onChange={(e) => onUpdateProps((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Button Label</label>
                  <input
                    value={(block.props.buttonLabel as string) || ''}
                    onChange={(e) => onUpdateProps((p) => ({ ...p, buttonLabel: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Target Path</label>
                  <input
                    value={(block.props.href as string) || '/zakat'}
                    onChange={(e) => onUpdateProps((p) => ({ ...p, href: e.target.value }))}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
