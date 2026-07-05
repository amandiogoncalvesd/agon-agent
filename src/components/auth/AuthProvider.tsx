import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase/client';
import { authService } from '../../services/supabase/authService';
import { userService, SupabaseUserProfile } from '../../services/supabase/userService';
import { User, UserRole } from '../../types';

interface AuthContextType {
  user: User | null;
  profile: SupabaseUserProfile | null;
  role: 'ALUNO' | 'PROFESSOR' | 'ADMIN' | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string, name: string, role: 'ALUNO' | 'PROFESSOR' | 'ADMIN') => Promise<any>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<any>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<SupabaseUserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const mapSupabaseRole = (sbRole: string): UserRole => {
    if (sbRole === 'ADMIN') return 'ADMIN';
    if (sbRole === 'PROFESSOR') return 'INSTRUCTOR';
    return 'STUDENT';
  };

  const mapLocalRole = (localRole: UserRole): 'ADMIN' | 'PROFESSOR' | 'ALUNO' => {
    if (localRole === 'ADMIN') return 'ADMIN';
    if (localRole === 'INSTRUCTOR') return 'PROFESSOR';
    return 'ALUNO';
  };

  const buildLocalUser = (userData: any): User => {
    const fullName = userData.full_name || userData.nome_completo || '';
    const parts = fullName.split(' ');
    return {
      id: userData.id,
      email: userData.email,
      firstName: parts[0] || '',
      lastName: parts.slice(1).join(' ') || '',
      role: mapSupabaseRole(userData.role || 'ALUNO'),
      avatarUrl: userData.avatar_url || userData.foto_perfil || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150',
      phone: userData.phone || userData.telefone || '',
      status: userData.status || 'ACTIVE',
      streak: userData.streak || 0,
      longestStreak: userData.longest_streak || 0,
      totalHoursLearned: userData.total_hours_learned || 0
    };
  };

  const syncAuthSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: userData } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (userData) {
          setCurrentUser(buildLocalUser(userData));
          const profileData = await userService.getUserProfile(userData.id);
          setUserProfile(profileData);
        } else {
          const uMeta = session.user.user_metadata;
          setCurrentUser({
            id: session.user.id,
            email: session.user.email || '',
            firstName: (uMeta?.full_name || uMeta?.nome_completo || '').split(' ')[0] || '',
            lastName: (uMeta?.full_name || uMeta?.nome_completo || '').split(' ').slice(1).join(' ') || '',
            role: mapSupabaseRole(uMeta?.role || 'ALUNO'),
            avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150',
            phone: '',
            status: 'ACTIVE',
            streak: 0,
            longestStreak: 0,
            totalHoursLearned: 0
          });
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
    } catch (e) {
      console.warn('Failed to sync auth session:', e);
      setCurrentUser(null);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncAuthSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        await syncAuthSession();
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setUserProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result && result.user) {
        const mappedUser = buildLocalUser(result.user);
        setCurrentUser(mappedUser);
        const prof = await userService.getUserProfile(result.user.id);
        setUserProfile(prof);
        return mappedUser;
      }
      throw new Error('Falha na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string, role: 'ALUNO' | 'PROFESSOR' | 'ADMIN'): Promise<any> => {
    setLoading(true);
    try {
      return await authService.register(email, password, name, role);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setCurrentUser(null);
      setUserProfile(null);
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    return await authService.recoverPassword(email);
  };

  const refreshProfile = async () => {
    if (currentUser) {
      const prof = await userService.getUserProfile(currentUser.id);
      setUserProfile(prof);
    }
  };

  const mappedRole = currentUser ? mapLocalRole(currentUser.role) : null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        profile: userProfile,
        role: mappedRole,
        loading,
        signIn,
        signUp,
        signOut,
        resetPassword,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
