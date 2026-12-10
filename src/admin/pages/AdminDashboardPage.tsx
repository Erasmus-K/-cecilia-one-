import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboardStats, type DashboardStats } from '../api';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load stats'));
  }, []);

  return (
    <div className="space-y-10">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-nile-blue">Dashboard</p>
        <h1 className="text-4xl font-display font-black text-water-dark mt-2">Overview</h1>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard title="News" stats={stats?.news} />
        <StatCard title="Resources" stats={stats?.resources} />
      </div>

      <section className="bg-white rounded-[2rem] border border-slate-100 p-8">
        <h2 className="text-xl font-display font-black mb-6">Recent content</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">News</h3>
            <ul className="space-y-3">
              {(stats?.recent.news ?? []).map((item) => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <Link to={`/admin/news/${item.id}`} className="font-medium text-slate-800 hover:text-nile-blue">
                    {item.title}
                  </Link>
                  <span className="text-slate-400 uppercase text-[10px] font-bold">{item.status}</span>
                </li>
              ))}
              {!stats?.recent.news?.length && <li className="text-slate-400 text-sm">No news yet.</li>}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Resources</h3>
            <ul className="space-y-3">
              {(stats?.recent.resources ?? []).map((item) => (
                <li key={item.id} className="flex justify-between gap-4 text-sm">
                  <Link to={`/admin/resources/${item.id}`} className="font-medium text-slate-800 hover:text-nile-blue">
                    {item.title}
                  </Link>
                  <span className="text-slate-400 uppercase text-[10px] font-bold">{item.status}</span>
                </li>
              ))}
              {!stats?.recent.resources?.length && <li className="text-slate-400 text-sm">No resources yet.</li>}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({
  title,
  stats,
}: {
  title: string;
  stats?: { total: number; published: number; draft: number; archived: number };
}) {
  return (
    <div className="bg-white rounded-[2rem] border border-slate-100 p-8">
      <h2 className="text-lg font-display font-black text-slate-900 mb-6">{title}</h2>
      <dl className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Total</dt>
          <dd className="text-3xl font-display font-black text-nile-blue">{stats?.total ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Published</dt>
          <dd className="text-2xl font-black">{stats?.published ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Drafts</dt>
          <dd className="text-2xl font-black">{stats?.draft ?? '—'}</dd>
        </div>
        <div>
          <dt className="text-slate-400 uppercase text-[10px] font-bold tracking-widest">Archived</dt>
          <dd className="text-2xl font-black">{stats?.archived ?? '—'}</dd>
        </div>
      </dl>
    </div>
  );
}
