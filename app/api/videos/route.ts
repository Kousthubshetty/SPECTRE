import { NextResponse } from 'next/server';
import { getMasterConfig } from '@/lib/config';
import { scanVideoFolders } from '@/lib/videoScanner';
import { readMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = getMasterConfig();
    const scanned = scanVideoFolders(config.videoFolders);
    const metadata = readMetadata();

    const videos = scanned.map((v) => ({
      videoId: v.videoId,
      fileName: v.fileName,
      folder: v.folder,
      title: metadata[v.fileName]?.title ?? v.fileName,
      description: metadata[v.fileName]?.description,
      tags: metadata[v.fileName]?.tags,
      thumbnail: metadata[v.fileName]?.thumbnail,
    }));

    return NextResponse.json(videos, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Failed to scan videos:', error);
    return NextResponse.json({ error: 'Failed to scan videos' }, { status: 500 });
  }
}
