import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    // Verify admin authorization
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid token' });

    // Check if caller is admin
    const { data: adminData, error: adminError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    if (adminError || !adminData || adminData.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: admin access required' });
    }

    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data || []);
    }

    if (req.method === 'POST') {
      const { nome_completo, email, password, telefone, role = 'ALUNO' } = req.body;

      if (!nome_completo || !email || !password || !telefone) {
        return res.status(400).json({ error: 'Missing required fields: nome_completo, email, password, telefone' });
      }

      // Create Supabase Auth user with admin privileges (service role)
      const { data: authData, error: createAuthError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nome_completo, role }
      });

      if (createAuthError) {
        console.error('Create auth user error:', createAuthError);
        return res.status(400).json({ error: createAuthError.message });
      }

      const newUserId = authData.user.id;

      // Insert into public users table
      const { data: userRow, error: insertError } = await supabase
        .from('users')
        .insert({
          id: newUserId,
          email,
          nome_completo,
          role,
          telefone,
          foto_perfil: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150'
        })
        .select()
        .single();

      if (insertError) {
        console.error('Insert user error:', insertError);
        // Attempt to clean up auth user if insert fails
        try {
          await supabase.auth.admin.deleteUser(newUserId);
        } catch (cleanupErr) {
          console.error('Cleanup auth user failed:', cleanupErr);
        }
        return res.status(500).json({ error: insertError.message });
      }

      return res.status(201).json(userRow);
    }

    if (req.method === 'PUT') {
      const { id, ...updates } = req.body;
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'Missing id' });

      // Prevent self-deletion
      if (id === user.id) {
        return res.status(400).json({ error: 'Cannot delete your own account' });
      }

      // Delete from public users first
      const { error: deleteUserError } = await supabase
        .from('users')
        .delete()
        .eq('id', id);

      if (deleteUserError) throw deleteUserError;

      // Delete auth user
      try {
        await supabase.auth.admin.deleteUser(id);
      } catch (authDeleteErr) {
        console.error('Delete auth user error:', authDeleteErr);
      }

      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
