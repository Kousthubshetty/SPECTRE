import { NextRequest, NextResponse } from 'next/server';
import { writeMetadata, MetadataStore } from '@/lib/metadata';

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json() as Record<string, {
      title?: string;
      description?: string;
      tags?: string | string[];
      thumbnail?: string;
    }>;

    // Normalize tags: form sends comma-separated string, store as array
    const normalized: MetadataStore = {};
    for (const [fileName, meta] of Object.entries(body)) {
      normalized[fileName] = {
        title: meta.title || undefined,
        description: meta.description || undefined,
        thumbnail: meta.thumbnail || undefined,
        tags: typeof meta.tags === 'string'
          ? meta.tags.split(',').map((t) => t.trim()).filter(Boolean)
          : (meta.tags ?? []),
      };
    }

    writeMetadata(normalized);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update metadata:', error);
    return NextResponse.json({ error: 'Failed to update metadata' }, { status: 500 });
  }
}
