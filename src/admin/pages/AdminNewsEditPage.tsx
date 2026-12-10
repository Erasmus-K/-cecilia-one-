import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createAdminNews, updateAdminNews, type NewsRecord } from '../api';
import { RichTextEditor } from '../components/RichTextEditor';

const empty: Partial<NewsRecord> & { title: string } = {
  title: '',
  slug: '',
  excerpt: '',
  body_html: '',
  category: '',
  author: 'WNSC',
  featured_image_url: '',
  document_url: '',
  status: 'draft',
  seo_title: '',
  meta_description: '',
};

export function AdminNewsEditPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/admin/news/${id}`, { credentials: 'include' })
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
        const { item } = await createAdminNews(form);
        navigate(`/admin/news/${item.id}`);
      } else {
        await updateAdminNews(id!, form);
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-display font-black">{isNew ? 'Create news' : 'Edit news'}</h1>
        <div className="flex gap-4">
          {!isNew && id && (
            <Link to={`/admin/news/${id}/preview`} className="text-sm font-bold text-slate-600 hover:text-nile-blue">
              Preview
            </Link>
          )}
          <Link to="/admin/news" className="text-sm font-bold text-nile-blue">
            Back to list
          </Link>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 bg-white rounded-[2rem] border border-slate-100 p-8">
        <Field label="Title" value={form.title} onChange={(v) => field('title', v)} required />
        <Field label="Slug (optional)" value={form.slug ?? ''} onChange={(v) => field('slug', v)} />
        <Field label="Category" value={form.category ?? ''} onChange={(v) => field('category', v)} />
        <Field label="Author" value={form.author ?? ''} onChange={(v) => field('author', v)} />
        <Field label="Excerpt" value={form.excerpt ?? ''} onChange={(v) => field('excerpt', v)} multiline />
        <Field label="Featured image URL" value={form.featured_image_url ?? ''} onChange={(v) => field('featured_image_url', v)} />
        <Field label="PDF / document URL (optional)" value={form.document_url ?? ''} onChange={(v) => field('document_url', v)} />
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Article body</span>
          <div className="mt-2">
            <RichTextEditor value={form.body_html ?? ''} onChange={(html) => field('body_html', html)} />
          </div>
        </label>
        <Field label="SEO title (optional)" value={(form as NewsRecord).seo_title ?? ''} onChange={(v) => field('seo_title' as keyof typeof form, v)} />
        <Field label="Meta description (optional)" value={(form as NewsRecord).meta_description ?? ''} onChange={(v) => field('meta_description' as keyof typeof form, v)} multiline />
        <label className="block">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Status</span>
          <select
            value={form.status ?? 'draft'}
            onChange={(e) => field('status', e.target.value as NewsRecord['status'])}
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
          rows={3}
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
