'use client';

import React from 'react';
import { Plus } from 'lucide-react';
import { CmsBlock } from '@/types/api';
import { BLOCK_DEFAULTS } from './block-defaults';

interface BlockPaletteProps {
  onAddBlock: (type: CmsBlock['type']) => void;
}

export function BlockPalette({ onAddBlock }: BlockPaletteProps) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-1.5">
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
        Add New Section
      </div>
      {(Object.keys(BLOCK_DEFAULTS) as Array<CmsBlock['type']>).map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onAddBlock(type)}
          className="w-full flex items-center justify-between px-2.5 py-2 rounded border border-[#E2E8F0] hover:border-[#14532D] hover:bg-green-50/40 text-xs font-medium text-slate-800"
        >
          <span>{type.replaceAll('_', ' ')}</span>
          <Plus className="h-3.5 w-3.5 text-[#14532D]" />
        </button>
      ))}
    </div>
  );
}
