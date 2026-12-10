import { FormEvent, useCallback, useEffect, useState } from 'react';
import { uploadMedia } from '../api';

type MediaItem = {
  id: string;
  filename: string;
  url: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
};

export function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const res = await fetch('/api/admin/media', { credentials: 'include' });
      const data = (await res.json()) as { items?: MediaItem[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Failed to load media');
      setItems(data.items ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load media');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = (e.target as HTMLFormElement).elements.namedItem('file') as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      await uploadMedia(file);
      input.value = '';
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function copyUrl(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(''), 2000);
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-nile-blue">Assets</p>
        <h1 className="text-4xl font-display font-black text-water-dark mt-2">Media library</h1>
        <p className="text-slate-500 mt-3 max-w-2xl">
          Upload images or PDFs (max 4 MB). Copy the URL into News or Resources forms. Requires Supabase bucket{' '}
          <code className="text-sm">wnsc-media</code> — run <code className="text-sm">002_storage_bucket.sql</code>.
        </p>
      </div>

      <form onSubmit={onUpload} className="bg-white rounded-[2rem] border border-slate-100 p-8 flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <label className="flex-1 w-full">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Choose file</span>
          <input
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
            className="mt-2 block w-full text-sm"
            required
          />
        </label>
        <button
          type="submit"
          disabled={uploading}
          className="px-6 py-3 rounded-2xl bg-nile-blue text-white font-bold disabled:opacity-60"
        >
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </form>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="bg-white rounded-[2rem] border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead className="bg-slate-50 text-left text-[10px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="p-4">File</th>
              <th className="p-4">Type</th>
              <th className="p-4">Size</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="p-4">
                  <a href={item.url} className="text-nile-blue font-medium break-all" target="_blank" rel="noreferrer">
                    {item.filename}
                  </a>
                </td>
                <td className="p-4">{item.mime_type ?? '—'}</td>
                <td className="p-4">
                  {item.size_bytes != null ? `${Math.round(item.size_bytes / 1024)} KB` : '—'}
                </td>
                <td className="p-4">
                  <button type="button" className="text-xs font-bold text-nile-blue" onClick={() => void copyUrl(item.url)}>
                    {copied === item.url ? 'Copied' : 'Copy URL'}
                  </button>
                </td>
              </tr>
            ))}
            {!items.length && (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-400">
                  No media yet. Upload a file above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
