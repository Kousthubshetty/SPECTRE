import { getMasterConfig } from '@/lib/config';
import { scanVideoFolders } from '@/lib/videoScanner';
import { readMetadata } from '@/lib/metadata';
import { VideoGrid } from '@/components/VideoGrid';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const config = getMasterConfig();
  const scanned = scanVideoFolders(config.videoFolders);
  const metadata = readMetadata();

  const videos = scanned.map((v) => ({
    videoId: v.videoId,
    fileName: v.fileName,
    title: metadata[v.fileName]?.title ?? v.fileName,
    thumbnail: metadata[v.fileName]?.thumbnail,
    tags: metadata[v.fileName]?.tags,
  }));

  return (
    <main className="min-h-screen bg-black">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-sm border-b border-zinc-800/60 px-6 py-4">
        <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
          <h1 className="text-2xl font-black tracking-widest text-red-600 uppercase">
            Spectre
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-zinc-500 text-sm">{videos.length} videos</span>
            <Link
              href="/admin"
              className="text-zinc-400 hover:text-white text-sm transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Video grid */}
      <div className="max-w-screen-2xl mx-auto">
        {videos.length > 0 && (
          <div className="px-6 pt-6 pb-2">
            <h2 className="text-lg font-semibold text-zinc-200">All Videos</h2>
          </div>
        )}
        <VideoGrid videos={videos} />
      </div>
    </main>
  );
}
