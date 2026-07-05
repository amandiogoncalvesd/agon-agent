import { createClient } from '@supabase/supabase-js';
import ws from 'ws';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { realtime: { transport: ws } }
);

const emailsToDelete = ['antonio@advogados.ao', 'isabel@multiplus.ao'];

async function cleanup() {
  for (const email of emailsToDelete) {
    try {
      const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
      if (listError) throw listError;
      const user = users.find(u => u.email === email);
      if (user) {
        const { error } = await supabase.auth.admin.deleteUser(user.id);
        if (error) throw error;
        console.log(`Deleted auth user: ${email}`);
      } else {
        console.log(`Auth user not found: ${email}`);
      }
    } catch (err) {
      console.error(`Error deleting ${email}:`, err.message);
    }
  }
}

cleanup();
