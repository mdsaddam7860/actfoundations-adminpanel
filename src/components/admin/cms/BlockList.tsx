'use client';

import React from 'react';
import { ArrowUp, ArrowDown, Copy, Trash2, Eye, EyeOff } from 'lucide-react';
import { CmsBlock } from '@/types/api';

interface BlockListProps {
  blocks: CmsBlock[];
  selectedIdx: number;
  onSelect: (idx: number) => void;
  onMove: (idx: number, dir: -1 | 1) => void;
  onToggle: (idx: number) => void;
  onDuplicate: (idx: number) => void;
  onDelete: (idx: number) => void;
}

export function BlockList({
  blocks,
  selectedIdx,
  onSelect,
  onMove,
  onToggle,
  onDuplicate,
  onDelete,
}: BlockListProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Existing Page Sections ({blocks.length})
        </span>
        <span className="text-[10px] text-slate-400">Click to edit</span>
      </div>

      {blocks.length === 0 && (
        <div className="text-xs text-slate-400 py-8 text-center border border-dashed border-slate-200 rounded">
          No sections added yet. Pick a block on the left.
        </div>
      )}

      {blocks.map((blk, idx) => {
        const summaryText =
          (blk.props.headline as string) ||
          (blk.props.heading as string) ||
          (blk.props.title as string) ||
          (blk.props.fcraNotice as string) ||
          blk.id;

        return (
          <div
            key={blk.id}
            onClick={() => onSelect(idx)}
            className={`p-3 rounded border cursor-pointer transition-colors ${
              selectedIdx === idx
                ? 'border-[#14532D] bg-green-50/40'
                : 'border-[#E2E8F0] hover:bg-slate-50'
            } ${!blk.isActive ? 'opacity-50' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] bg-slate-200 px-1.5 py-0.5 rounded shrink-0">
                  #{idx + 1}
                </span>
                <span className="text-xs font-bold text-slate-900 truncate">{blk.type}</span>
              </div>

              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => onMove(idx, -1)}
                  className="p-1 hover:bg-slate-200 rounded"
                  title="Move Up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove(idx, 1)}
                  className="p-1 hover:bg-slate-200 rounded"
                  title="Move Down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggle(idx)}
                  className="p-1 hover:bg-slate-200 rounded"
                  title="Show / Hide"
                >
                  {blk.isActive ? (
                    <Eye className="h-3.5 w-3.5 text-[#15803D]" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(idx)}
                  className="p-1 hover:bg-slate-200 rounded"
                  title="Duplicate"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(idx)}
                  className="p-1 hover:bg-red-100 rounded text-[#B91C1C]"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">{summaryText}</p>
          </div>
        );
      })}
    </div>
  );
}
