import { Link, NavLink, Outlet } from 'react-router-dom';
import { Droplet, FileText, Globe, Image, LayoutDashboard, LogOut, Settings } from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/news', label: 'News', icon: Globe },
  { to: '/admin/resources', label: 'Resources', icon: FileText },
  { to: '/admin/media', label: 'Media Library', icon: Image },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAdminAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      <aside className="hidden md:flex w-64 flex-col bg-water-dark text-white border-r border-white/10">
        <div className="p-8 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Droplet className="text-nile-blue" size={28} />
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-water-light/50">WNSC</p>
              <p className="font-display font-black text-lg leading-tight">Admin</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-colors ${
                  isActive ? 'bg-nile-blue text-white' : 'text-water-light/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <p className="text-xs text-water-light/50 mb-3 truncate">{user?.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-white/10 text-sm font-bold hover:bg-white/5"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden bg-water-dark text-white px-4 py-4 flex items-center justify-between">
          <span className="font-display font-black">WNSC Admin</span>
          <Link to="/" className="text-xs font-bold uppercase tracking-widest text-water-light/60">
            Public site
          </Link>
        </header>
        <main className="flex-1 p-6 md:p-10 overflow-auto">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
