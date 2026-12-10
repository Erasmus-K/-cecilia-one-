export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

export async function ensureUniqueSlug(
  table: 'news' | 'resources',
  baseSlug: string,
  excludeId?: string,
): Promise<string> {
  const { getSupabaseAdmin } = await import('./supabaseAdmin.ts');
  const supabase = getSupabaseAdmin();
  let slug = baseSlug || 'item';
  let suffix = 0;

  while (true) {
    const candidate = suffix === 0 ? slug : `${slug}-${suffix}`;
    let query = supabase.from(table).select('id').eq('slug', candidate).limit(1);
    if (excludeId) {
      query = query.neq('id', excludeId);
    }
    const { data, error } = await query;
    if (error) throw error;
    if (!data?.length) return candidate;
    suffix += 1;
  }
}
