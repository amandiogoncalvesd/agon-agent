import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { enabled: false } }
);

const tables = [
  'certificates',
  'lesson_progress',
  'enrollments',
  'materials',
  'lessons',
  'course_modules',
  'announcements',
  'messages',
  'profiles',
  'courses'
];

async function cleanup() {
  for (const table of tables) {
    const { error } = await supabase.from(table).delete().neq('id', '___impossible___');
    if (error) {
      console.error(`Error cleaning ${table}:`, error.message);
    } else {
      console.log(`Cleaned ${table}`);
    }
  }

  // Keep only Amândio admin user
  const { data: users, error: usersError } = await supabase.from('users').select('id, email');
  if (usersError) {
    console.error('Error fetching users:', usersError.message);
    return;
  }

  for (const u of users || []) {
    if (u.email !== 'amandiogoncalvesd@gmail.com') {
      const { error: deleteError } = await supabase.from('users').delete().eq('id', u.id);
      if (deleteError) {
        console.error(`Error deleting user ${u.email}:`, deleteError.message);
      } else {
        console.log(`Deleted user ${u.email}`);
      }
    }
  }
}

cleanup().then(() => process.exit(0)).catch((err) => {
  console.error(err);
  process.exit(1);
});
