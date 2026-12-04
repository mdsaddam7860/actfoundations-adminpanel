'use client';

import React, { useEffect, useState } from 'react';
import { Plus, MapPin } from 'lucide-react';
import { ImpactStoryDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_STORIES } from '@/lib/demo-data';

export default function ImpactStoriesCmsPage() {
  const [stories, setStories] = useState<ImpactStoryDTO[]>(DEMO_STORIES);

  useEffect(() => {
    apiFetch<ImpactStoryDTO[]>('/cms/stories').then(setStories).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-[#0F172A]">Impact Stories & Ground Updates</h1>
          <p className="text-xs text-[#475569]">
            Publish state-tagged field distribution stories via <code>POST /api/v1/admin/cms/stories</code>.
          </p>
        </div>
        <button
          onClick={() => alert('Wired to POST /api/v1/admin/cms/stories')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] text-white text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Publish Impact Story
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stories.map((st) => (
          <div key={st.id} className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#14532D]">
                <MapPin className="h-3.5 w-3.5" /> {st.indianState}
              </span>
              <span className="px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-semibold">
                PUBLISHED
              </span>
            </div>
            <h2 className="text-sm font-bold text-slate-900">{st.title}</h2>
            <p className="text-slate-600">{st.excerpt}</p>
            <div className="font-mono text-[10px] text-slate-400">Slug: /stories/{st.slug}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
