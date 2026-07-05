import { useEffect, useState } from 'react';
import { Users, BookOpen, Award, MessageSquare, TrendingUp, Activity } from 'lucide-react';
import { User, Course, Certificate } from '../../types';
import { userService } from '../../services/supabase/userService';
import { courseService } from '../../services/supabase/courseService';
import { certificateService } from '../../services/supabase/certificateService';
import { Loading, SkeletonCard } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';
import Avatar from '../ui/Avatar';

interface AdminDashboardProps {
  currentUser: User | null;
}

export default function AdminDashboard({ currentUser }: AdminDashboardProps) {
  const [stats, setStats] = useState({ users: 0, courses: 0, certificates: 0, messages: 0 });
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [users, allCourses, certs] = await Promise.all([
          userService.listUsers(),
          courseService.getAllCourses(),
          certificateService.getCertificates()
        ]);
        setStats({
          users: users.length,
          courses: allCourses.length,
          certificates: certs.length,
          messages: 0
        });
        setRecentUsers(users.slice(0, 5));
        setCourses(allCourses.slice(0, 3));
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
      </div>
    );
  }

  const statCards = [
    { label: 'Utilizadores', value: stats.users, icon: Users, color: 'bg-blue-50 text-[#0A2E5D]' },
    { label: 'Cursos Ativos', value: stats.courses, icon: BookOpen, color: 'bg-amber-50 text-[#C89B3C]' },
    { label: 'Certificados', value: stats.certificates, icon: Award, color: 'bg-emerald-50 text-emerald-700' },
    { label: 'Mensagens Hoje', value: stats.messages, icon: MessageSquare, color: 'bg-purple-50 text-purple-700' }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center mb-3`}>
              <card.icon size={20} />
            </div>
            <span className="text-2xl font-serif font-black text-[#0A2E5D]">{card.value}</span>
            <span className="text-xs text-gray-400 font-mono uppercase block mt-1">{card.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-black text-[#0A2E5D] text-sm">Cursos em Destaque</h3>
            <span className="text-[10px] font-mono text-[#C89B3C]">{courses.length} ativos</span>
          </div>
          {courses.length > 0 ? (
            <div className="space-y-3">
              {courses.map(course => (
                <div key={course.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-lg bg-[#0A2E5D] flex items-center justify-center text-white font-serif font-bold">
                    {course.title.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-[#0A2E5D] truncate">{course.title}</h4>
                    <p className="text-xs text-gray-400 truncate">{course.category || course.duration}</p>
                  </div>
                  <Activity size={16} className="text-[#C89B3C]" />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={BookOpen} title="Sem cursos" description="Ainda não existem cursos registados na plataforma." />
          )}
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif font-black text-[#0A2E5D] text-sm">Membros Recentes</h3>
            <span className="text-[10px] font-mono text-[#C89B3C]">{recentUsers.length}</span>
          </div>
          {recentUsers.length > 0 ? (
            <div className="space-y-3">
              {recentUsers.map(user => (
                <div key={user.id} className="flex items-center gap-3">
                  <Avatar src={user.avatarUrl} name={`${user.firstName} ${user.lastName}`} size="sm" />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-[#0A2E5D] truncate">{user.firstName} {user.lastName}</h4>
                    <p className="text-[10px] text-gray-400 truncate">{user.role}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Users} title="Sem membros" />
          )}
        </div>
      </div>

      <div className="bg-gradient-to-r from-[#0A2E5D] to-[#10386B] text-white p-6 rounded-3xl">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#C89B3C] flex items-center justify-center text-[#0A2E5D] font-serif font-black text-xl">
            {currentUser ? (currentUser.firstName.charAt(0) || 'A') : 'A'}
          </div>
          <div>
            <h3 className="font-serif font-black text-base">Bem-vindo, {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Administrador'}</h3>
            <p className="text-xs text-white/70 mt-1 max-w-lg">
              Painel de controlo central da MultiPlus Academy. Gerencie utilizadores, cursos, certificados e comunicações em tempo real.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
