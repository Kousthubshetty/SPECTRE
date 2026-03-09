import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { decodeVideoId, isPathSafe } from '@/lib/videoScanner';
import { getMasterConfig } from '@/lib/config';

const MIME_TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.mkv': 'video/x-matroska',
  '.webm': 'video/webm',
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string }> }
) {
  const { videoId } = await params;

  let filePath: string;
  try {
    filePath = decodeVideoId(videoId);
  } catch {
    return new NextResponse('Invalid video ID', { status: 400 });
  }

  const config = getMasterConfig();
  if (!isPathSafe(filePath, config.videoFolders)) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  if (!fs.existsSync(filePath)) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'video/mp4';
  const rangeHeader = request.headers.get('range');

  if (rangeHeader) {
    const rangeMatch = rangeHeader.match(/bytes=(\d+)-(\d*)/);
    if (!rangeMatch) {
      return new NextResponse('Invalid Range', { status: 416 });
    }

    const start = parseInt(rangeMatch[1], 10);
    const endRaw = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : undefined;
    const chunkSize = 1024 * 1024; // 1MB chunks
    const end = endRaw !== undefined ? endRaw : Math.min(start + chunkSize - 1, fileSize - 1);

    if (start >= fileSize || end >= fileSize || start > end) {
      return new NextResponse('Range Not Satisfiable', {
        status: 416,
        headers: { 'Content-Range': `bytes */${fileSize}` },
      });
    }

    const actualChunkSize = end - start + 1;
    const readStream = fs.createReadStream(filePath, { start, end });

    return new NextResponse(readStream as unknown as ReadableStream, {
      status: 206,
      headers: {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(actualChunkSize),
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
      },
    });
  }

  // Full file response
  const readStream = fs.createReadStream(filePath);
  return new NextResponse(readStream as unknown as ReadableStream, {
    status: 200,
    headers: {
      'Content-Length': String(fileSize),
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
    },
  });
}
