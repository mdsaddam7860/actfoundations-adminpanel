'use client';

import React, { useEffect, useState } from 'react';
import { Plus, MapPin, X, Loader2 } from 'lucide-react';
import { ImpactStoryDTO } from '@/types/api';
import { apiFetch } from '@/lib/api-client';
import { DEMO_STORIES } from '@/lib/demo-data';

export default function ImpactStoriesCmsPage() {
  const [stories, setStories] = useState<ImpactStoryDTO[]>(DEMO_STORIES);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [indianState, setIndianState] = useState('Bihar');
  const [excerpt, setExcerpt] = useState('');
  const [body, setBody] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState(
    'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=800'
  );

  useEffect(() => {
    apiFetch<ImpactStoryDTO[]>('/cms/stories').then(setStories).catch(() => {});
  }, []);

  const handlePublishStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      slug: slug.trim() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: title.trim(),
      excerpt: excerpt.trim(),
      body: body.trim() || excerpt.trim(),
      indianState,
      coverImageUrl,
      isPublished: true,
    };

    try {
      const created = await apiFetch<ImpactStoryDTO>('/admin/cms/stories', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setStories((prev) => [created, ...prev]);
    } catch {
      setStories((prev) => [
        {
          ...payload,
          id: `st_${Date.now()}`,
          publishedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setSaving(false);
      setModalOpen(false);
      setTitle('');
      setSlug('');
      setExcerpt('');
      setBody('');
    }
  };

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
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#14532D] hover:bg-[#166534] text-white text-xs font-semibold"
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#0F172A]">Publish Field Impact Story</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handlePublishStory} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Story Headline *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, '-')
                        .replace(/(^-|-$)/g, '')
                    );
                  }}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">URL Slug *</label>
                  <input
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Indian State *</label>
                  <input
                    required
                    value={indianState}
                    onChange={(e) => setIndianState(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Short Excerpt *</label>
                <textarea
                  required
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Full Field Report *</label>
                <textarea
                  required
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Cover Image URL *</label>
                <input
                  required
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-[#E2E8F0] rounded font-mono"
                />
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 rounded border border-[#E2E8F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-[#14532D] text-white font-semibold"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Publish Story
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
