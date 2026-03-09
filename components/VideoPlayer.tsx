'use client';

import { MediaPlayer, MediaProvider } from '@vidstack/react';
import { DefaultVideoLayout, defaultLayoutIcons } from '@vidstack/react/player/layouts/default';
import '@vidstack/react/player/styles/default/theme.css';
import '@vidstack/react/player/styles/default/layouts/video.css';

interface VideoPlayerProps {
  videoId: string;
  title: string;
}

export function VideoPlayer({ videoId, title }: VideoPlayerProps) {
  const src = `/api/video/${videoId}`;

  return (
    <MediaPlayer
      title={title}
      src={src}
      autoplay
      className="w-full aspect-video rounded-lg overflow-hidden bg-black"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      style={{ '--media-brand': '#E50914' } as any}
    >
      <MediaProvider />
      <DefaultVideoLayout icons={defaultLayoutIcons} />
    </MediaPlayer>
  );
}
