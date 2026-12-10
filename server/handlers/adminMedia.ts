import { randomUUID } from 'node:crypto';
import { getSupabaseAdmin } from '../lib/supabaseAdmin.ts';
import {
  readJsonBody,
  requireAdminSession,
  sendError,
  type ApiRequest,
  type ApiResponse,
} from '../lib/http.ts';

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

function storageBucket(): string {
  return process.env.SUPABASE_STORAGE_BUCKET?.trim() || 'wnsc-media';
}

type UploadBody = {
  filename?: string;
  mime_type?: string;
  data_base64?: string;
};

export async function handleAdminMediaUpload(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    sendError(res, 405, 'Method not allowed');
    return;
  }

  let session;
  try {
    session = await requireAdminSession(req);
  } catch {
    sendError(res, 401, 'Unauthorized');
    return;
  }

  const { filename, mime_type, data_base64 } = readJsonBody<UploadBody>(req.body);
  const safeName = filename?.replace(/[^\w.\-()+ ]/g, '_').slice(0, 180);
  if (!safeName || !mime_type || !data_base64) {
    sendError(res, 400, 'filename, mime_type, and data_base64 are required');
    return;
  }

  if (!ALLOWED_MIME.has(mime_type)) {
    sendError(res, 400, 'File type not allowed');
    return;
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(data_base64, 'base64');
  } catch {
    sendError(res, 400, 'Invalid file data');
    return;
  }

  if (buffer.length === 0 || buffer.length > MAX_BYTES) {
    sendError(res, 400, 'File empty or exceeds size limit');
    return;
  }

  const bucket = storageBucket();
  const objectPath = `${new Date().getFullYear()}/${randomUUID()}-${safeName}`;
  const supabase = getSupabaseAdmin();

  const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
    contentType: mime_type,
    upsert: false,
  });

  if (uploadError) {
    sendError(res, 500, uploadError.message);
    return;
  }

  const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  const url = publicUrlData.publicUrl;

  const { data: row, error: dbError } = await supabase
    .from('media')
    .insert({
      filename: safeName,
      url,
      mime_type,
      size_bytes: buffer.length,
      uploaded_by: session.sub,
    })
    .select('*')
    .single();

  if (dbError) {
    sendError(res, 500, dbError.message);
    return;
  }

  res.status(201).json({ item: row });
}
