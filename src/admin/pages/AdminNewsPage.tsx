import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deleteAdminNews,
  fetchAdminNews,
  publishAdminNews,
  unpublishAdminNews,
  type NewsRecord,
} from '../api';

export function AdminNewsPage() {
  const [items, setItems] = useState<NewsRecord[]>([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { items: data } = await fetchAdminNews({
        status: status || undefined,
        search: search || undefined,
      });
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load news');
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"?`)) return;
    await deleteAdminNews(id);
    await load();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-nile-blue">Content</p>
          <h1 className="text-4xl font-display font-black text-water-dark mt-2">News</h1>
        </div>
        <Link
          to="/admin/news/new"
          className="inline-flex justify-center px-6 py-3 rounded-2xl bg-nile-blue text-white font-bold hover:bg-water-dark"
        >
          + Create news
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <input
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-4 py-3 rounded-xl border border-slate-200"
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <button type="button" onClick={() => void load()} className="px-4 py-3 rounded-xl border border-slate-200 font-bold">
          Apply
        </button>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {loading && <p className="text-slate-500">Loading…</p>}

      <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-[10px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="p-4">Title</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t border-slate-100">
                <td className="p-4 font-medium">{item.title}</td>
                <td className="p-4 capitalize">{item.status}</td>
                <td className="p-4 text-right space-x-2">
                  <Link to={`/admin/news/${item.id}`} className="text-nile-blue font-bold">
                    Edit
                  </Link>
                  {item.status === 'published' ? (
                    <button type="button" className="text-slate-500 font-bold" onClick={() => void unpublishAdminNews(item.id).then(load)}>
                      Unpublish
                    </button>
                  ) : (
                    <button type="button" className="text-slate-500 font-bold" onClick={() => void publishAdminNews(item.id).then(load)}>
                      Publish
                    </button>
                  )}
                  <button type="button" className="text-red-600 font-bold" onClick={() => void onDelete(item.id, item.title)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !items.length && (
              <tr>
                <td colSpan={3} className="p-8 text-center text-slate-400">
                  No news items yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
