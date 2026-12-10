import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAdminResource, updateAdminResource, type ResourceRecord } from '../api';

const empty: Partial<ResourceRecord> & { title: string } = {
  title: '',
  slug: '',
  description: '',
  category: '',
  author_org: 'WNSC',
  year: new Date().getFullYear(),
  cover_image_url: '',
  file_url: '',
  file_type: 'application/pdf',
  status: 'draft',
};

export function AdminResourceEditPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/resources/${id}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => {
        if (data.item) setForm(data.item);
      })
      .catch(() => setError('Unable to load item'));
  }, [id, isNew]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isNew) {
        const { item } = await createAdminResource(form);
        navigate(`/admin/resources/${item.id}`);
      } else {
        await updateAdminResource(id!, form);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  function field<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-display font-black">{isNew ? 'Create resource' : 'Edit resource'}</h1>
        <Link to="/admin/resources" className="text-sm font-bold text-nile-blue">
          Back to list
        </Link>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 bg-white rounded-[2rem] border border-slate-100 p-8">
        <Field label="Title" value={form.title} onChange={(v) => field('title', v)} required />
        <Field label="Slug (optional)" value={form.slug ?? ''} onChange={(v) => field('slug', v)} />
        <Field label="Category" value={form.category ?? ''} onChange={(v) => field('category', v)} />
        <Field label="Author / organization" value={form.author_org ?? ''} onChange={(v) => field('author_org', v)} />
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Year</span>
          <input
            type="number"
            value={form.year ?? ''}
            onChange={(e) => field('year', Number(e.target.value) || null)}
            className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200"
          />
        </label>
        <Field label="Description" value={form.description ?? ''} onChange={(v) => field('description', v)} multiline />
        <Field label="Cover image URL" value={form.cover_image_url ?? ''} onChange={(v) => field('cover_image_url', v)} />
        <Field label="Document file URL" value={form.file_url ?? ''} onChange={(v) => field('file_url', v)} />
        <Field label="File type" value={form.file_type ?? ''} onChange={(v) => field('file_type', v)} />
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Status</span>
          <select
            value={form.status ?? 'draft'}
            onChange={(e) => field('status', e.target.value as ResourceRecord['status'])}
            className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </label>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button type="submit" disabled={saving} className="px-8 py-4 rounded-2xl bg-nile-blue text-white font-bold disabled:opacity-60">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  required,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  multiline?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</span>
      {multiline ? (
        <textarea
          required={required}
          rows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200"
        />
      ) : (
        <input
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200"
        />
      )}
    </label>
  );
}
