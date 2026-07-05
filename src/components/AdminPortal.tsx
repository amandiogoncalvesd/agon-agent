import React, { useState, useEffect } from 'react';
import { PageId, User, UserRole, Course } from '../types';
import { useAuth } from './auth/AuthProvider';
import PortalLayout from './ui/PortalLayout';
import { ResponsiveTable } from './ui/ResponsiveTable';
import { userService, mapLocalRole } from '../services/supabase/userService';
import { courseService } from '../services/supabase/courseService';
import { certificateService } from '../services/supabase/certificateService';
import { moduleService } from '../services/supabase/moduleService';
import { lessonService } from '../services/supabase/lessonService';
import { supabase } from '../lib/supabase/client';
import {
  LayoutDashboard, Users, BookOpen, Award, MessageSquare, Settings,
  Trash2, Edit3, Eye, Plus, Search, TrendingUp, DollarSign, Activity,
  CheckCircle2, X, Phone, Mail
} from 'lucide-react';

interface AdminPortalProps {
  setCurrentPage: (page: PageId) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { id: 'utilizadores', label: 'Utilizadores', icon: <Users size={16} /> },
  { id: 'cursos', label: 'Cursos', icon: <BookOpen size={16} /> },
  { id: 'certificados', label: 'Certificados', icon: <Award size={16} /> },
  { id: 'mensagens', label: 'Mensagens', icon: <MessageSquare size={16} /> },
  { id: 'configuracoes', label: 'Configurações', icon: <Settings size={16} /> },
];

export default function AdminPortal({ setCurrentPage, currentUser, setCurrentUser }: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [showUserForm, setShowUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('STUDENT');

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDescription, setNewCourseDescription] = useState('');
  const [newCourseCategory, setNewCourseCategory] = useState('Inglês Jurídico');
  const [newCourseDuration, setNewCourseDuration] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const getToken = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || '';
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [u, c, cert] = await Promise.all([
        userService.listUsers(),
        courseService.getAllCourses(),
        certificateService.getCertificates()
      ]);
      setUsers(u);
      setCourses(c);
      setCertificates(cert);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword || !newUserPhone) return;
    const token = await getToken();
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        nome_completo: newUserName,
        email: newUserEmail,
        password: newUserPassword,
        telefone: newUserPhone,
        role: mapLocalRole(newUserRole)
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.error || 'Erro ao criar utilizador');
      return;
    }
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPassword('');
    setNewUserPhone('');
    setShowUserForm(false);
    loadData();
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const token = await getToken();
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const res = await fetch('/api/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id: userId, status: nextStatus })
    });
    if (res.ok) loadData();
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Remover utilizador permanentemente?')) return;
    const token = await getToken();
    const res = await fetch('/api/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ id: userId })
    });
    if (res.ok) loadData();
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle) return;
    await courseService.createCourse({
      title: newCourseTitle,
      slug: newCourseTitle.toLowerCase().replace(/\s+/g, '-'),
      description: newCourseDescription,
      category: newCourseCategory,
      duration: newCourseDuration,
      status: 'PUBLISHED'
    });
    setNewCourseTitle('');
    setNewCourseDescription('');
    setNewCourseDuration('');
    setShowCourseForm(false);
    loadData();
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Remover curso?')) return;
    await courseService.deleteCourse(id);
    loadData();
  };

  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCourses = courses.filter(c =>
    `${c.title} ${c.category}`.toLowerCase().includes(search.toLowerCase())
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-[#0A2E5D] text-white p-6 sm:p-8 rounded-3xl border border-[#C89B3C]/30 relative overflow-hidden">
        <div className="relative z-10 space-y-1">
          <span className="text-[10px] font-mono text-[#C89B3C] font-black tracking-widest block uppercase">Centro de Controlo</span>
          <h2 className="text-xl sm:text-2xl font-serif font-black m-0 tracking-wide text-white">Bem-vindo ao Centro de Gestão</h2>
          <p className="text-xs text-white/70 max-w-2xl">Gestão global de formandos, cursos, certificados e comunicações.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Utilizadores', val: users.length, icon: <Users className="text-blue-500" /> },
          { title: 'Cursos', val: courses.length, icon: <BookOpen className="text-amber-500" /> },
          { title: 'Certificados', val: certificates.length, icon: <Award className="text-red-500" /> },
          { title: 'Taxa de Ativos', val: users.length > 0 ? `${Math.round((users.filter(u => u.status === 'ACTIVE').length / users.length) * 100)}%` : '0%', icon: <Activity className="text-teal-500" /> },
        ].map((card, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-col justify-between shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-gray-450 uppercase font-black">{card.title}</span>
              {card.icon}
            </div>
            <div className="mt-2">
              <span className="text-lg sm:text-xl font-serif font-black text-[#0A2E5D]">{card.val}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-5 rounded-3xl border border-gray-100">
        <h4 className="font-serif font-black text-[#0A2E5D] text-sm mb-4">Crescimento de Utilizadores</h4>
        <div className="aspect-[16/7] w-full min-h-[160px] flex items-end relative py-2">
          <svg viewBox="0 0 500 150" className="w-full h-full text-[#C89B3C]">
            <line x1="0" y1="40" x2="500" y2="40" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="80" x2="500" y2="80" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="0" y1="120" x2="500" y2="120" stroke="#F1F5F9" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M10 130 Q120 110 220 70 T420 40 T480 15" fill="none" stroke="#C89B3C" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="10" cy="130" r="4.5" fill="#0A2E5D" stroke="#C89B3C" strokeWidth="1" />
            <circle cx="220" cy="70" r="4.5" fill="#0A2E5D" stroke="#C89B3C" strokeWidth="1" />
            <circle cx="480" cy="15" r="4.5" fill="#0A2E5D" stroke="#C89B3C" strokeWidth="1" />
            <text x="5" y="145" fontSize="8" fontFamily="monospace" fill="#94A3B8">Q1</text>
            <text x="210" y="145" fontSize="8" fontFamily="monospace" fill="#94A3B8">Q3</text>
            <text x="440" y="145" fontSize="8" fontFamily="monospace" fill="#94A3B8">Q4</text>
          </svg>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4 w-full min-w-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-serif font-black text-[#0A2E5D] text-base">Gestão de Utilizadores</h3>
          <p className="text-xs text-gray-400 mt-1">Criar, editar e gerir contas de alunos, professores e administradores.</p>
        </div>
        <button
          onClick={() => setShowUserForm(true)}
          className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-2 hover:bg-[#C89B3C] hover:text-slate-900 transition-colors"
        >
          <Plus size={14} /> Novo Utilizador
        </button>
      </div>

      {showUserForm && (
        <form onSubmit={handleCreateUser} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input required type="text" placeholder="Nome completo *" value={newUserName} onChange={e => setNewUserName(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input required type="email" placeholder="E-mail *" value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input required type="password" placeholder="Password *" value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input required type="tel" placeholder="Telefone *" value={newUserPhone} onChange={e => setNewUserPhone(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <select value={newUserRole} onChange={e => setNewUserRole(e.target.value as UserRole)} className="p-2.5 bg-white border rounded-xl">
            <option value="STUDENT">Aluno</option>
            <option value="INSTRUCTOR">Professor</option>
            <option value="ADMIN">Administrador</option>
          </select>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 py-2.5 bg-[#0A2E5D] text-white rounded-xl font-mono font-bold uppercase">Criar</button>
            <button type="button" onClick={() => setShowUserForm(false)} className="flex-1 py-2.5 bg-gray-200 text-slate-700 rounded-xl font-mono font-bold uppercase">Cancelar</button>
          </div>
        </form>
      )}

      <ResponsiveTable
        loading={loading}
        data={filteredUsers}
        keyExtractor={u => u.id}
        emptyText="Nenhum utilizador encontrado."
        columns={[
          {
            key: 'member',
            label: 'Membro',
            render: (u: User) => (
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={u.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <span className="font-semibold block truncate">{u.firstName} {u.lastName}</span>
                  <span className="text-[10px] text-gray-400 block truncate">{u.email}</span>
                </div>
              </div>
            )
          },
          { key: 'phone', label: 'Telefone', render: (u: User) => u.phone || '-' },
          { key: 'role', label: 'Função', render: (u: User) => <span className="font-mono text-[10px] text-[#C89B3C] font-extrabold">{u.role}</span> },
          {
            key: 'status',
            label: 'Estado',
            render: (u: User) => (
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black ${u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {u.status}
              </span>
            )
          },
          {
            key: 'actions',
            label: 'Ações',
            className: 'text-right',
            render: (u: User) => (
              <div className="flex justify-end gap-1 flex-wrap">
                <button onClick={() => handleToggleStatus(u.id, u.status)} className="px-2 py-1 text-slate-600 border rounded hover:bg-gray-100 font-mono text-[9px]">{u.status === 'ACTIVE' ? 'Suspender' : 'Ativar'}</button>
                <button onClick={() => handleDeleteUser(u.id)} className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"><Trash2 size={12} /></button>
              </div>
            )
          }
        ]}
      />
    </div>
  );

  const renderCourses = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4 w-full min-w-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-serif font-black text-[#0A2E5D] text-base">Catálogo de Cursos</h3>
          <p className="text-xs text-gray-400 mt-1">Gerir programas de formação e conteúdos.</p>
        </div>
        <button
          onClick={() => setShowCourseForm(true)}
          className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-2 hover:bg-[#C89B3C] hover:text-slate-900 transition-colors"
        >
          <Plus size={14} /> Novo Curso
        </button>
      </div>

      {showCourseForm && (
        <form onSubmit={handleCreateCourse} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <input required type="text" placeholder="Título *" value={newCourseTitle} onChange={e => setNewCourseTitle(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input type="text" placeholder="Categoria" value={newCourseCategory} onChange={e => setNewCourseCategory(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input type="text" placeholder="Duração" value={newCourseDuration} onChange={e => setNewCourseDuration(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <input type="text" placeholder="Descrição" value={newCourseDescription} onChange={e => setNewCourseDescription(e.target.value)} className="p-2.5 bg-white border rounded-xl" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="flex-1 py-2.5 bg-[#0A2E5D] text-white rounded-xl font-mono font-bold uppercase">Criar Curso</button>
            <button type="button" onClick={() => setShowCourseForm(false)} className="flex-1 py-2.5 bg-gray-200 text-slate-700 rounded-xl font-mono font-bold uppercase">Cancelar</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCourses.map(course => (
          <div key={course.id} className="p-4 bg-[#FAF9F6] border rounded-2xl flex flex-col justify-between hover:border-[#C89B3C]/55 transition-colors">
            <div className="space-y-1 min-w-0">
              <span className="text-[10px] font-mono text-[#C89B3C] font-bold block">{course.category || 'Formação'} • {course.duration}</span>
              <h4 className="font-serif font-black text-sm text-[#0A2E5D] m-0 truncate">{course.title}</h4>
              <p className="text-[11px] text-gray-500 leading-normal line-clamp-2">{course.description || course.summary}</p>
            </div>
            <div className="flex justify-between items-center pt-3 border-t mt-3 text-[10px] font-mono">
              <span className="text-gray-400">{course.status}</span>
              <div className="flex gap-1.5">
                <button onClick={() => handleDeleteCourse(course.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={12} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCertificates = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4 w-full min-w-0">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Registo de Certificados</h3>
      <ResponsiveTable
        loading={loading}
        data={certificates}
        keyExtractor={c => c.id || c.verification_code}
        emptyText="Nenhum certificado emitido."
        columns={[
          { key: 'code', label: 'Código', render: (c: any) => <span className="font-mono text-[10px] text-[#C89B3C] font-bold">{c.verification_code}</span> },
          { key: 'course', label: 'Curso', render: (c: any) => c.courseName || c.course_id },
          { key: 'grade', label: 'Avaliação', render: (c: any) => c.final_grade },
          { key: 'date', label: 'Data', render: (c: any) => c.issue_date }
        ]}
      />
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4 w-full min-w-0">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Comunicações</h3>
      <p className="text-xs text-gray-400">Sistema de mensagens em desenvolvimento. Utilize o painel direto do aluno/professor.</p>
    </div>
  );

  const renderSettings = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4 w-full min-w-0">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Configurações do Sistema</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 bg-gray-50 rounded-xl">
          <span className="text-[10px] font-mono text-gray-400 uppercase block">Instituição</span>
          <span className="text-sm font-serif font-black text-[#0A2E5D]">MultiPlus Academy</span>
        </div>
        <div className="p-4 bg-gray-50 rounded-xl">
          <span className="text-[10px] font-mono text-gray-400 uppercase block">Domínio</span>
          <span className="text-sm font-serif font-black text-[#0A2E5D]">multiplus.ao</span>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'utilizadores': return renderUsers();
      case 'cursos': return renderCourses();
      case 'certificados': return renderCertificates();
      case 'mensagens': return renderMessages();
      case 'configuracoes': return renderSettings();
      default: return renderDashboard();
    }
  };

  return (
    <PortalLayout
      title="Consola Central"
      subtitle="Super Administrador"
      navItems={navItems}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      setCurrentPage={setCurrentPage}
      setCurrentUser={setCurrentUser}
      currentUser={currentUser}
      roleLabel="SUPER ADMINISTRADOR"
    >
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
          {error}
        </div>
      )}
      {renderContent()}
    </PortalLayout>
  );
}
