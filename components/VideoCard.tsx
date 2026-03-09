'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface VideoCardProps {
  videoId: string;
  title: string;
  thumbnail?: string;
  tags?: string[];
}

const PREVIEW_DURATION_MS = 30_000;
const CLIP_DURATION_MS = 2_500;
const SEEK_MIN = 0.1;
const SEEK_MAX = 0.9;

export function VideoCard({ videoId, title, thumbnail, tags }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const totalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const clearTimers = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (totalTimerRef.current) clearTimeout(totalTimerRef.current);
    intervalRef.current = null;
    totalTimerRef.current = null;
  }, []);

  const seekToRandom = useCallback((video: HTMLVideoElement) => {
    if (!video.duration || isNaN(video.duration) || video.duration === Infinity) return;
    const min = video.duration * SEEK_MIN;
    const max = video.duration * SEEK_MAX;
    video.currentTime = min + Math.random() * (max - min);
  }, []);

  const stopPreview = useCallback(() => {
    clearTimers();
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.src = '';
      video.load();
    }
    setIsPreviewing(false);
  }, [clearTimers]);

  const startPreview = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.src = `/api/video/${videoId}`;
    video.muted = true;
    video.preload = 'metadata';

    const onLoaded = () => {
      seekToRandom(video);
      video.play().catch(() => {});

      intervalRef.current = setInterval(() => {
        seekToRandom(video);
      }, CLIP_DURATION_MS);
    };

    video.addEventListener('loadedmetadata', onLoaded, { once: true });
    video.load();

    // Show preview overlay after a short delay to feel intentional
    const showTimer = setTimeout(() => setIsPreviewing(true), 300);

    totalTimerRef.current = setTimeout(() => {
      clearTimeout(showTimer);
      stopPreview();
    }, PREVIEW_DURATION_MS);
  }, [videoId, seekToRandom, stopPreview]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    startPreview();
  }, [startPreview]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    stopPreview();
  }, [stopPreview]);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  return (
    <Link href={`/watch/${videoId}`} className="block">
      <div
        className="relative group cursor-pointer rounded-md overflow-hidden bg-zinc-900 transition-all duration-200 hover:scale-105 hover:z-10 hover:shadow-2xl hover:shadow-black/60"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Aspect ratio container */}
        <div className="aspect-video relative bg-zinc-800">
          {/* Static thumbnail */}
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              className={`object-cover transition-opacity duration-300 ${isPreviewing ? 'opacity-0' : 'opacity-100'}`}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${isPreviewing ? 'opacity-0' : 'opacity-100'}`}>
              <div className="text-center px-2">
                <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-zinc-700 flex items-center justify-center">
                  <svg className="w-5 h-5 text-zinc-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <p className="text-zinc-500 text-xs truncate max-w-full">{title}</p>
              </div>
            </div>
          )}

          {/* Hover video preview */}
          <video
            ref={videoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${isPreviewing ? 'opacity-100' : 'opacity-0'}`}
            muted
            playsInline
            disablePictureInPicture
            tabIndex={-1}
          />

          {/* Preview indicator */}
          {isPreviewing && (
            <div className="absolute top-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              PREVIEW
            </div>
          )}
        </div>

        {/* Info overlay — slides up on hover */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black via-black/70 to-transparent transition-transform duration-200 ${isHovered ? 'translate-y-0' : 'translate-y-full'}`}
        >
          <p className="text-white text-sm font-semibold truncate leading-tight">{title}</p>
          {tags && tags.length > 0 && (
            <div className="flex gap-1 mt-1.5 flex-wrap">
              {tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-zinc-300 bg-white/10 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
