import { supabase } from '../../lib/supabase/client';

export interface SupabaseAuthUser {
  id: string;
  email: string;
  full_name: string;
  role: 'ADMIN' | 'PROFESSOR' | 'ALUNO';
  phone?: string;
  avatar_url?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<{ user: SupabaseAuthUser | null; session: any }> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    if (data?.user) {
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (!userError && userData) {
        return {
          user: {
            id: userData.id,
            email: userData.email,
            full_name: userData.full_name || userData.nome_completo || '',
            role: userData.role as any,
            phone: userData.phone || userData.telefone,
            avatar_url: userData.avatar_url || userData.foto_perfil
          },
          session: data.session
        };
      }

      return {
        user: {
          id: data.user.id,
          email: data.user.email || '',
          full_name: data.user.user_metadata?.full_name || data.user.user_metadata?.nome_completo || '',
          role: (data.user.user_metadata?.role || 'ALUNO') as any
        },
        session: data.session
      };
    }

    throw new Error('Falha na autenticação.');
  },

  async register(email: string, password: string, fullName: string, role: 'ADMIN' | 'PROFESSOR' | 'ALUNO' = 'ALUNO'): Promise<any> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role }
      }
    });
    if (error) throw error;

    // Insert into public users table if signup succeeded
    if (data?.user) {
      const { error: insertError } = await supabase.from('users').insert({
        id: data.user.id,
        email,
        full_name: fullName,
        nome_completo: fullName,
        role,
        status: 'ACTIVE',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150',
        foto_perfil: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150'
      });
      if (insertError) {
        console.error('Failed to insert user into public.users:', insertError);
      }
    }

    return data;
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser(): Promise<SupabaseAuthUser | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (userData) {
        return {
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name || userData.nome_completo,
          role: userData.role as any,
          phone: userData.phone || userData.telefone,
          avatar_url: userData.avatar_url || userData.foto_perfil
        };
      }
    }
    return null;
  },

  async recoverPassword(email: string): Promise<any> {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
    return data;
  }
};
