'use client';

import { VideoCard } from './VideoCard';

interface Video {
  videoId: string;
  title: string;
  thumbnail?: string;
  tags?: string[];
}

interface VideoGridProps {
  videos: Video[];
}

export function VideoGrid({ videos }: VideoGridProps) {
  if (videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center px-4">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-zinc-800 flex items-center justify-center">
          <svg className="w-8 h-8 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.362a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-zinc-300 mb-2">No videos found</h2>
        <p className="text-zinc-500 text-sm max-w-sm">
          Update <code className="text-zinc-400 bg-zinc-800 px-1 rounded">config/master-config.json</code> with your video folder paths, then refresh.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 p-4">
      {videos.map((video) => (
        <VideoCard
          key={video.videoId}
          videoId={video.videoId}
          title={video.title}
          thumbnail={video.thumbnail}
          tags={video.tags}
        />
      ))}
    </div>
  );
}
