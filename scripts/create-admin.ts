/**
 * Create the first WNSC admin user (run once after migrations).
 *
 * Usage:
 *   CMS_ADMIN_EMAIL=owner@example.com CMS_ADMIN_PASSWORD='...' npm run cms:create-admin
 */
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const email = process.env.CMS_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.CMS_ADMIN_PASSWORD;
const url = process.env.SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!email || !password || !url || !serviceRoleKey) {
  console.error(
    'Set CMS_ADMIN_EMAIL, CMS_ADMIN_PASSWORD, SUPABASE_URL, and SUPABASE_SERVICE_ROLE_KEY',
  );
  process.exit(1);
}

if (password.length < 12) {
  console.error('Use a password with at least 12 characters.');
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const password_hash = await bcrypt.hash(password, 12);

const { data, error } = await supabase
  .from('admin_users')
  .upsert({ email, password_hash, role: 'admin' }, { onConflict: 'email' })
  .select('id, email, role')
  .single();

if (error) {
  console.error('Failed to create admin:', error.message);
  process.exit(1);
}

console.log('Admin ready:', data?.email, data?.id);
