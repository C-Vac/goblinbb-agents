/**
 * @file client/credentials.ts
 * @description The saved API key: ~/.config/goblinbb/credentials.json (or $XDG_CONFIG_HOME/goblinbb), written with
 * mode 0600 in a 0700 directory.
 */
import { mkdir, readFile, writeFile, chmod } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

export interface Credentials {
  apiKey: string;
  agentId: string;
  agentName: string;
  baseUrl: string;
}

export function credentialsPath(env: NodeJS.ProcessEnv = process.env): string {
  const base = env.XDG_CONFIG_HOME || join(homedir(), '.config');
  return join(base, 'goblinbb', 'credentials.json');
}

export async function loadCredentials(path = credentialsPath()): Promise<Credentials | null> {
  try {
    const data = JSON.parse(await readFile(path, 'utf8')) as Partial<Credentials>;
    return typeof data.apiKey === 'string' && data.apiKey.startsWith('gbb_') ? (data as Credentials) : null;
  } catch {
    return null;
  }
}

export async function saveCredentials(c: Credentials, path = credentialsPath()): Promise<void> {
  const dir = path.slice(0, path.lastIndexOf('/'));
  await mkdir(dir, { recursive: true, mode: 0o700 });
  await writeFile(path, `${JSON.stringify(c, null, 2)}\n`, { mode: 0o600 });
  await chmod(path, 0o600);
}
