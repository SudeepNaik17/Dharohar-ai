import fs from 'fs';
import path from 'path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env';
import { buildSafeFilename } from '../middleware/upload';

let supabaseClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey);
  }
  return supabaseClient;
}

export interface StoredFileResult {
  url: string;
  provider: 'supabase' | 'local';
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export async function storeUploadedFile(
  file: Express.Multer.File,
  folder = 'general'
): Promise<StoredFileResult> {
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'general';
  const filename = buildSafeFilename(file.originalname);

  const shouldUseSupabase = env.storageProvider === 'supabase' && getSupabaseClient() !== null;

  if (shouldUseSupabase) {
    const client = getSupabaseClient()!;
    const storagePath = `${safeFolder}/${filename}`;
    const { error } = await client.storage
      .from(env.supabaseStorageBucket)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      console.warn('[Storage] Supabase upload failed, falling back to local disk:', error.message);
    } else {
      const { data } = client.storage.from(env.supabaseStorageBucket).getPublicUrl(storagePath);
      return {
        url: data.publicUrl,
        provider: 'supabase',
        filename,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      };
    }
  }

  // Local disk storage fallback
  const targetDir = path.resolve(process.cwd(), 'uploads', safeFolder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = path.join(targetDir, filename);
  fs.writeFileSync(targetPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${filename}`,
    provider: 'local',
    filename,
    mimeType: file.mimetype,
    sizeBytes: file.size,
  };
}

export function getStorageStatus() {
  const supabaseConfigured = Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
  return {
    activeProvider: env.storageProvider === 'supabase' && supabaseConfigured ? 'supabase' : 'local',
    supabaseConfigured,
    bucket: env.supabaseStorageBucket,
    maxUploadSizeMb: env.maxUploadSizeMb,
  };
}
