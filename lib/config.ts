import 'server-only';
import fs from 'fs';
import path from 'path';

export interface MasterConfig {
  videoFolders: string[];
  metadataPath: string;
  admin: {
    username: string;
    password: string;
  };
}

let _config: MasterConfig | null = null;

export function getMasterConfig(): MasterConfig {
  if (_config) return _config;
  const configPath = path.join(process.cwd(), 'config', 'master-config.json');
  const raw = fs.readFileSync(configPath, 'utf-8');
  _config = JSON.parse(raw) as MasterConfig;
  return _config;
}
