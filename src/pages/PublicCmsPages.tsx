import DOMPurify from 'dompurify';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Download } from 'lucide-react';
import {
  fetchPublishedNewsBySlug,
  fetchPublishedResourceBySlug,
  type PublicNewsItem,
  type PublicResourceItem,
} from '../lib/publicCms';

const FadeIn = ({ children }: { children: ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
    {children}
  </motion.div>
);

export function NewsArticlePage() {
  const { slug } = useParams();
  const [item, setItem] = useState<PublicNewsItem | null | undefined>(undefined);

  useEffect(() => {
    if (!slug) return;
    fetchPublishedNewsBySlug(slug).then(setItem);
  }, [slug]);

  if (item === undefined) {
    return <p className="content-section py-24 text-slate-500">Loading…</p>;
  }

  if (!item) {
    return (
      <div className="content-section py-24">
        <h1 className="text-3xl font-display font-black mb-4">Article not found</h1>
        <Link to="/news" className="text-nile-blue font-bold">
          Back to news
        </Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24">
      <section className="bg-nile-blue py-24 text-white">
        <div className="content-section">
          <FadeIn>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/50">{item.category}</span>
            <h1 className="text-4xl md:text-5xl font-display font-black mt-4 max-w-4xl">{item.title}</h1>
            {item.published_at && (
              <p className="text-white/60 mt-4 text-sm">
                {new Date(item.published_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                {item.author ? ` · ${item.author}` : ''}
              </p>
            )}
          </FadeIn>
        </div>
      </section>
      <div className="content-section -mt-8 relative z-10 grid lg:grid-cols-12 gap-10">
        {item.featured_image_url && (
          <div className="lg:col-span-5">
            <img src={item.featured_image_url} alt="" className="rounded-[2rem] w-full object-cover shadow-lg" />
          </div>
        )}
        <div className={item.featured_image_url ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <article className="bg-white rounded-[2rem] border border-slate-100 p-10 md:p-12 prose prose-slate max-w-none">
            {item.excerpt && <p className="text-xl text-slate-600 font-light leading-relaxed">{item.excerpt}</p>}
            {item.body_html ? (
              <div
                className="mt-8 cms-body"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item.body_html) }}
              />
            ) : null}
            {item.document_url && (
              <a
                href={item.document_url}
                download
                className="mt-10 inline-flex items-center gap-2 px-6 py-3 border-2 border-slate-100 rounded-2xl text-nile-blue font-bold"
              >
                Download PDF <Download size={18} />
              </a>
            )}
          </article>
        </div>
      </div>
    </motion.div>
  );
}

export function ResourceDetailPage() {
  const { slug } = useParams();
  const [item, setItem] = useState<PublicResourceItem | null | undefined>(undefined);

  useEffect(() => {
    if (!slug) return;
    fetchPublishedResourceBySlug(slug).then(setItem);
  }, [slug]);

  if (item === undefined) {
    return <p className="content-section py-24 text-slate-500">Loading…</p>;
  }

  if (!item) {
    return (
      <div className="content-section py-24">
        <h1 className="text-3xl font-display font-black mb-4">Resource not found</h1>
        <Link to="/resources" className="text-nile-blue font-bold">
          Back to resources
        </Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-24">
      <div className="content-section py-20 max-w-3xl">
        <FadeIn>
          <span className="text-[10px] font-black uppercase tracking-widest text-nile-blue">{item.category}</span>
          <h1 className="text-4xl font-display font-black mt-3 mb-6">{item.title}</h1>
          <p className="text-slate-600 leading-relaxed mb-8">{item.description}</p>
          <p className="text-sm text-slate-400 mb-8">
            {item.author_org}
            {item.year ? ` · ${item.year}` : ''}
          </p>
          {item.file_url && (
            <a
              href={item.file_url}
              download
              className="inline-flex items-center gap-2 px-8 py-4 bg-nile-blue text-white font-bold rounded-2xl"
            >
              Download document <ArrowRight size={18} />
            </a>
          )}
        </FadeIn>
      </div>
    </motion.div>
  );
}
