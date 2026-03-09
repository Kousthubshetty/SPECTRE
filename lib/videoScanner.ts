import 'server-only';
import fs from 'fs';
import path from 'path';

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mkv', '.webm']);

export interface ScannedVideo {
  filePath: string;
  videoId: string;
  fileName: string;
  folder: string;
}

function walkDir(dir: string, results: string[] = []): string[] {
  if (!fs.existsSync(dir)) return results;

  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath, results);
    } else if (VIDEO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

export function encodeVideoId(filePath: string): string {
  return Buffer.from(filePath).toString('base64url');
}

export function decodeVideoId(videoId: string): string {
  return Buffer.from(videoId, 'base64url').toString('utf-8');
}

export function isPathSafe(filePath: string, allowedFolders: string[]): boolean {
  const resolved = path.resolve(filePath);
  return allowedFolders.some((folder) => resolved.startsWith(path.resolve(folder)));
}

export function scanVideoFolders(folders: string[]): ScannedVideo[] {
  const allPaths = folders.flatMap((dir) => walkDir(dir));
  return allPaths.map((filePath) => ({
    filePath,
    videoId: encodeVideoId(filePath),
    fileName: path.basename(filePath),
    folder: path.dirname(filePath),
  }));
}
