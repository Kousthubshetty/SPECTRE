import 'server-only';
import fs from 'fs';
import path from 'path';
import { getMasterConfig } from './config';

export interface VideoMetadata {
  title?: string;
  description?: string;
  tags?: string[];
  thumbnail?: string;
}

export type MetadataStore = Record<string, VideoMetadata>;

function resolveMetadataPath(): string {
  const { metadataPath } = getMasterConfig();
  return path.isAbsolute(metadataPath)
    ? metadataPath
    : path.join(process.cwd(), metadataPath);
}

export function readMetadata(): MetadataStore {
  const p = resolveMetadataPath();
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8')) as MetadataStore;
  } catch {
    return {};
  }
}

export function writeMetadata(data: MetadataStore): void {
  const p = resolveMetadataPath();
  const dir = path.dirname(p);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf-8');
}
