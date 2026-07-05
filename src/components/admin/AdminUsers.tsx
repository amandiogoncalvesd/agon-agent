import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, RefreshCw, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { User, UserRole } from '../../types';
import { userService, mapLocalRole } from '../../services/supabase/userService';
import { supabase } from '../../lib/supabase/client';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';
import Avatar from '../ui/Avatar';

interface AdminUsersProps {
  currentUser: User | null;
}

export default function AdminUsers({ currentUser }: AdminUsersProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'ALUNO' as 'ADMIN' | 'PROFESSOR' | 'ALUNO'
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.listUsers();
      setUsers(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || '';
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          nome_completo: formData.name,
          email: formData.email,
          password: formData.password,
          telefone: formData.phone,
          role: formData.role
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Erro ao criar utilizador');
      }
      setFormData({ name: '', email: '', password: '', phone: '', role: 'ALUNO' });
      setShowForm(false);
      await loadUsers();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (user: User) => {
    const nextStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await userService.updateUser(user.id, { status: nextStatus });
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: nextStatus } : u));
    } catch (e: any) {
      setError(e.message);
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm('Deseja remover este utilizador?')) return;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token || '';
      const res = await fetch('/api/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: userId })
      });
      if (!res.ok) throw new Error('Erro ao remover');
      await loadUsers();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading message="A carregar utilizadores..." />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-black text-[#0A2E5D] text-lg">Gestão de Utilizadores</h2>
          <p className="text-xs text-gray-400 mt-1">Crie, suspenda ou remova contas da plataforma.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#C89B3C] hover:text-[#0A2E5D] transition-colors"
        >
          <Plus size={14} /> Novo Utilizador
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Nome Completo</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="Ex: Dra. Madalena Huambo"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">E-mail</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="exemplo@advogados.ao"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="Mínimo 6 caracteres"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Telefone</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="+244 9XX XXX XXX"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Função</label>
            <select
              value={formData.role}
              onChange={e => setFormData({ ...formData, role: e.target.value as any })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
            >
              <option value="ALUNO">Aluno</option>
              <option value="PROFESSOR">Professor</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 bg-[#C89B3C] text-[#0A2E5D] rounded-xl text-xs font-bold uppercase disabled:opacity-50"
            >
              {submitting ? 'A registar...' : 'Registar na Base de Dados'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 border rounded-xl text-xs font-bold uppercase text-gray-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
          <Shield size={14} /> {error}
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Pesquisar utilizadores..."
          className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl text-xs"
        />
      </div>

      {filteredUsers.length > 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-[10px] font-mono text-gray-400 uppercase border-b">
                <th className="p-4">Membro</th>
                <th className="p-4">Contacto</th>
                <th className="p-4">Função</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-gray-50/60">
                  <td className="p-4 flex items-center gap-3">
                    <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size="sm" />
                    <div>
                      <span className="font-bold text-[#0A2E5D] block">{user.firstName} {user.lastName}</span>
                      <span className="text-[10px] text-gray-400">{user.email}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-500 font-mono">{user.phone || '-'}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#0A2E5D]/5 text-[#0A2E5D]">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => toggleStatus(user)}
                      className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
                      title={user.status === 'ACTIVE' ? 'Suspender' : 'Ativar'}
                    >
                      {user.status === 'ACTIVE' ? <UserX size={14} /> : <UserCheck size={14} />}
                    </button>
                    {user.id !== currentUser?.id && (
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                        title="Remover"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={Users} title="Nenhum utilizador encontrado" />
      )}
    </div>
  );
}
