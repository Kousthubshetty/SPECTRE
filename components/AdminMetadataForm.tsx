'use client';

import { useState } from 'react';

interface VideoFormMeta {
  title: string;
  description: string;
  tags: string;
  thumbnail: string;
}

interface VideoInfo {
  videoId: string;
  fileName: string;
  folder: string;
}

interface AdminMetadataFormProps {
  initialMetadata: Record<string, VideoFormMeta>;
  videos: VideoInfo[];
}

export function AdminMetadataForm({ initialMetadata, videos }: AdminMetadataFormProps) {
  const [metadata, setMetadata] = useState<Record<string, VideoFormMeta>>(
    Object.fromEntries(
      videos.map((v) => [
        v.fileName,
        initialMetadata[v.fileName] ?? {
          title: v.fileName,
          description: '',
          tags: '',
          thumbnail: '',
        },
      ])
    )
  );
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');
  const [search, setSearch] = useState('');

  const filteredVideos = videos.filter(
    (v) =>
      v.fileName.toLowerCase().includes(search.toLowerCase()) ||
      metadata[v.fileName]?.title?.toLowerCase().includes(search.toLowerCase())
  );

  const updateField = (fileName: string, field: keyof VideoFormMeta, value: string) => {
    setMetadata((prev) => ({
      ...prev,
      [fileName]: { ...prev[fileName], [field]: value },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus('idle');
    try {
      const res = await fetch('/api/admin/updateMetadata', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(metadata),
      });
      setStatus(res.ok ? 'saved' : 'error');
    } catch {
      setStatus('error');
    } finally {
      setSaving(false);
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Metadata Editor</h1>
          <p className="text-zinc-400 text-sm mt-1">{videos.length} videos detected</p>
        </div>
        <div className="flex items-center gap-3">
          {status === 'saved' && (
            <span className="text-green-400 text-sm">Saved successfully</span>
          )}
          {status === 'error' && (
            <span className="text-red-400 text-sm">Save failed</span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 disabled:bg-zinc-600 text-white px-5 py-2 rounded-md font-medium transition-colors text-sm"
          >
            {saving ? 'Saving...' : 'Save All'}
          </button>
          <button
            onClick={handleLogout}
            className="text-zinc-400 hover:text-white text-sm transition-colors border border-zinc-700 hover:border-zinc-500 px-4 py-2 rounded-md"
          >
            Log out
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="search"
          placeholder="Search videos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-zinc-800 text-white rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 placeholder:text-zinc-500"
        />
      </div>

      {/* Video list */}
      <div className="space-y-4">
        {filteredVideos.map((v) => (
          <div key={v.fileName} className="bg-zinc-800/60 rounded-lg p-5 border border-zinc-700/50">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-zinc-200 font-medium text-sm font-mono">{v.fileName}</p>
                <p className="text-zinc-500 text-xs mt-0.5">{v.folder}</p>
              </div>
              <a
                href={`/watch/${v.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Preview
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-400 uppercase tracking-wider font-medium">Title</label>
                <input
                  type="text"
                  className="w-full mt-1 bg-zinc-700 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                  value={metadata[v.fileName]?.title ?? ''}
                  onChange={(e) => updateField(v.fileName, 'title', e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs text-zinc-400 uppercase tracking-wider font-medium">Thumbnail Path</label>
                <input
                  type="text"
                  placeholder="/thumbnails/example.jpg"
                  className="w-full mt-1 bg-zinc-700 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-500 placeholder:text-zinc-500"
                  value={metadata[v.fileName]?.thumbnail ?? ''}
                  onChange={(e) => updateField(v.fileName, 'thumbnail', e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-zinc-400 uppercase tracking-wider font-medium">Description</label>
                <textarea
                  rows={2}
                  className="w-full mt-1 bg-zinc-700 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-500 resize-none"
                  value={metadata[v.fileName]?.description ?? ''}
                  onChange={(e) => updateField(v.fileName, 'description', e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-zinc-400 uppercase tracking-wider font-medium">
                  Tags <span className="normal-case text-zinc-500">(comma-separated)</span>
                </label>
                <input
                  type="text"
                  placeholder="action, 2024, thriller"
                  className="w-full mt-1 bg-zinc-700 text-white rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-500 placeholder:text-zinc-500"
                  value={metadata[v.fileName]?.tags ?? ''}
                  onChange={(e) => updateField(v.fileName, 'tags', e.target.value)}
                />
              </div>
            </div>
          </div>
        ))}

        {filteredVideos.length === 0 && (
          <p className="text-zinc-500 text-center py-8 text-sm">No videos match your search.</p>
        )}
      </div>

      {/* Sticky save button */}
      {videos.length > 3 && (
        <div className="sticky bottom-6 mt-6 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 disabled:bg-zinc-600 text-white px-6 py-3 rounded-full font-medium transition-colors shadow-lg shadow-red-900/30 text-sm"
          >
            {saving ? 'Saving...' : 'Save All Metadata'}
          </button>
        </div>
      )}
    </div>
  );
}
