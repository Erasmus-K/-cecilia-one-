export function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-nile-blue">Configuration</p>
        <h1 className="text-4xl font-display font-black text-water-dark mt-2">Settings</h1>
      </div>
      <div className="bg-white rounded-[2rem] border border-slate-100 p-8 space-y-4 text-slate-600 leading-relaxed">
        <p>
          CMS settings are managed through your hosting environment (Vercel) and Supabase project. See{' '}
          <code className="text-sm bg-slate-100 px-2 py-1 rounded">docs/CMS.md</code> in the repository for environment
          variables, migrations, and creating administrator accounts.
        </p>
        <p className="text-sm text-slate-400">
          Password changes and additional admin users can be added by running the create-admin script or inserting into{' '}
          <code>admin_users</code> with a bcrypt hash.
        </p>
      </div>
    </div>
  );
}
