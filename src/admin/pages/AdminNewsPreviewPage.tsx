import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import type { NewsRecord } from '../api';

export function AdminNewsPreviewPage() {
  const { id } = useParams();
  const [item, setItem] = useState<NewsRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/news/${id}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => setItem(data.item ?? null))
      .catch(() => setError('Unable to load preview'));
  }, [id]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!item) return <p className="text-slate-500">Loading preview…</p>;

  const safeHtml = DOMPurify.sanitize(item.body_html ?? '');

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center gap-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-amber-600">Draft preview — not public unless published</p>
        <Link to={`/admin/news/${id}`} className="text-sm font-bold text-nile-blue">
          Back to edit
        </Link>
      </div>
      <div className="bg-white rounded-[2rem] border border-slate-100 p-10 md:p-12">
        <span className="text-[10px] font-black uppercase tracking-widest text-nile-blue">{item.category}</span>
        <h1 className="text-4xl font-display font-black mt-3 mb-6">{item.title}</h1>
        {item.excerpt && <p className="text-xl text-slate-600 font-light mb-8">{item.excerpt}</p>}
        {item.featured_image_url && (
          <img src={item.featured_image_url} alt="" className="rounded-2xl mb-8 max-h-80 object-cover w-full" />
        )}
        <article className="prose prose-slate max-w-none cms-body" dangerouslySetInnerHTML={{ __html: safeHtml }} />
      </div>
    </div>
  );
}
