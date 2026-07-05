import { supabase } from '../../lib/supabase/client';
import { User, UserRole, Profile } from '../../types';

export interface SupabaseUserProfile {
  id: string;
  user_id: string;
  biography?: string;
  birth_date?: string;
  address?: string;
  english_level?: string;
  objectives?: string;
}

export const mapSupabaseRole = (sbRole: string): UserRole => {
  if (sbRole === 'ADMIN') return 'ADMIN';
  if (sbRole === 'PROFESSOR') return 'INSTRUCTOR';
  return 'STUDENT';
};

export const mapLocalRole = (localRole: UserRole): 'ADMIN' | 'PROFESSOR' | 'ALUNO' => {
  if (localRole === 'ADMIN') return 'ADMIN';
  if (localRole === 'INSTRUCTOR') return 'PROFESSOR';
  return 'ALUNO';
};

export const mapDbUserToLocal = (u: any): User => {
  const parts = (u.full_name || u.nome_completo || '').split(' ');
  return {
    id: u.id,
    email: u.email,
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' ') || '',
    role: mapSupabaseRole(u.role),
    status: u.status || 'ACTIVE',
    avatarUrl: u.avatar_url || u.foto_perfil || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150',
    phone: u.phone || u.telefone || '',
    streak: u.streak || 0,
    longestStreak: u.longest_streak || 0,
    totalHoursLearned: u.total_hours_learned || 0
  };
};

export const userService = {
  async getUserById(userId: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    if (error || !data) return null;
    return mapDbUserToLocal(data);
  },

  async getUserProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (error || !data) return null;
    return data as Profile;
  },

  async updateUserProfile(userId: string, profileUpdates: Partial<Profile>): Promise<Profile | null> {
    const { data: existing } = await supabase
      .from('profiles')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('user_id', userId)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    } else {
      const { data, error } = await supabase
        .from('profiles')
        .insert({ user_id: userId, ...profileUpdates })
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    }
  },

  async updateUser(userId: string, updates: Partial<any>): Promise<User | null> {
    const dbUpdates: any = {};
    if (updates.firstName !== undefined || updates.lastName !== undefined) {
      dbUpdates.full_name = `${updates.firstName || ''} ${updates.lastName || ''}`.trim();
    }
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone;
    if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.role !== undefined) dbUpdates.role = mapLocalRole(updates.role as UserRole);

    const { data, error } = await supabase
      .from('users')
      .update(dbUpdates)
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    return data ? mapDbUserToLocal(data) : null;
  },

  async listUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(mapDbUserToLocal);
  },

  async uploadAvatar(userId: string, file: File): Promise<string> {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;

    const reader = new FileReader();
    const base64Promise = new Promise<string>((resolve, reject) => {
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
    });
    reader.readAsDataURL(file);
    const fileBase64 = await base64Promise;

    const { data: { session } } = await supabase.auth.getSession();
    const token = session?.access_token || '';

    const res = await fetch('/api/upload-avatar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        fileName,
        fileBase64,
        contentType: file.type
      })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Erro ao carregar avatar');
    }

    const { url } = await res.json();
    return url;
  }
};
