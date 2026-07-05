import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase/client';
import { User } from '../types';
import { userService } from '../services/supabase/userService';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncUser = async () => {
      setLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const userData = await userService.getUserById(session.user.id);
          setUser(userData);
        }
      } catch (e) {
        console.error('useAuth error:', e);
      } finally {
        setLoading(false);
      }
    };

    syncUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        userService.getUserById(session.user.id).then(setUser).finally(() => setLoading(false));
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
}
