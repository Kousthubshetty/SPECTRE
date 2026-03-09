import { notFound } from 'next/navigation';
import path from 'path';
import Link from 'next/link';
import { decodeVideoId } from '@/lib/videoScanner';
import { readMetadata } from '@/lib/metadata';
import { VideoPlayer } from '@/components/VideoPlayer';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ videoId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { videoId } = await params;
  try {
    const filePath = decodeVideoId(videoId);
    const fileName = path.basename(filePath);
    const metadata = readMetadata();
    const title = metadata[fileName]?.title ?? fileName;
    return { title: `${title} — Spectre` };
  } catch {
    return { title: 'Spectre' };
  }
}

export default async function WatchPage({ params }: PageProps) {
  const { videoId } = await params;

  let filePath: string;
  try {
    filePath = decodeVideoId(videoId);
  } catch {
    notFound();
  }

  const fileName = path.basename(filePath);
  const metadata = readMetadata();
  const meta = metadata[fileName];
  const title = meta?.title ?? fileName;

  return (
    <main className="min-h-screen bg-black">
      {/* Back nav */}
      <div className="px-6 py-4 max-w-6xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white text-sm transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to library
        </Link>
      </div>

      {/* Player */}
      <div className="max-w-6xl mx-auto px-4 pb-4">
        <VideoPlayer videoId={videoId} title={title} />
      </div>

      {/* Metadata */}
      <div className="max-w-6xl mx-auto px-6 py-6 border-t border-zinc-800/60">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {meta?.description && (
          <p className="text-zinc-400 mt-3 leading-relaxed">{meta.description}</p>
        )}
        {meta?.tags && meta.tags.length > 0 && (
          <div className="flex gap-2 mt-4 flex-wrap">
            {meta.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-full border border-zinc-700"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
        <p className="text-zinc-600 text-xs mt-4 font-mono">{fileName}</p>
      </div>
    </main>
  );
}
