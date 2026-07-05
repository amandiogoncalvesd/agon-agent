import React, { useState, useEffect } from 'react';
import { PageId, User, Course, Enrollment, Lesson, Certificate } from '../types';
import { useAuth } from './auth/AuthProvider';
import PortalLayout from './ui/PortalLayout';
import { courseService } from '../services/supabase/courseService';
import { lessonService } from '../services/supabase/lessonService';
import { certificateService } from '../services/supabase/certificateService';
import { userService } from '../services/supabase/userService';
import {
  LayoutDashboard, BookOpen, Calendar, FileText, MessageSquare,
  Award, TrendingUp, PlayCircle, CheckCircle2, Clock
} from 'lucide-react';

interface StudentPortalProps {
  setCurrentPage: (page: PageId) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  setVerificationCode: (code: string) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { id: 'courses', label: 'Meus Cursos', icon: <BookOpen size={16} /> },
  { id: 'progress', label: 'Progresso', icon: <TrendingUp size={16} /> },
  { id: 'materials', label: 'Materiais', icon: <FileText size={16} /> },
  { id: 'certificates', label: 'Certificados', icon: <Award size={16} /> },
  { id: 'messages', label: 'Mensagens', icon: <MessageSquare size={16} /> },
  { id: 'calendar', label: 'Calendário', icon: <Calendar size={16} /> },
];

export default function StudentPortal({ setCurrentPage, currentUser, setCurrentUser, setVerificationCode }: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab, currentUser?.id]);

  const loadData = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    try {
      const [enr, cert, prog] = await Promise.all([
        courseService.getStudentEnrollments(currentUser.id),
        certificateService.getCertificates(currentUser.id),
        lessonService.getStudentProgress(currentUser.id)
      ]);
      setEnrollments(enr);
      setCertificates(cert);
      setProgress(prog);

      const courseIds = [...new Set(enr.map(e => e.course_id))];
      const courseData = await Promise.all(courseIds.map(id => courseService.getCourseById(id)));
      setCourses(courseData.filter(Boolean) as Course[]);

      const allLessons: Lesson[] = [];
      for (const c of courseData.filter(Boolean) as Course[]) {
        const l = await courseService.getCourseLessons(c.id);
        allLessons.push(...l);
      }
      setLessons(allLessons);
    } catch (e) {
      console.error('Failed to load student data:', e);
    } finally {
      setLoading(false);
    }
  };

  const completedLessons = progress.filter(p => p.completed).length;
  const totalWatchTime = progress.reduce((acc, p) => acc + (p.watched_time || 0), 0);

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-[#0A2E5D] text-white p-6 rounded-3xl border border-[#C89B3C]/30">
        <span className="text-[10px] font-mono text-[#C89B3C] font-black tracking-widest uppercase block">Portal do Aluno</span>
        <h2 className="text-xl sm:text-2xl font-serif font-black mt-1">Bem-vindo, {currentUser?.firstName}!</h2>
        <p className="text-xs text-white/70">Acompanhe o seu progresso e mantenha o ritmo de estudos.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Cursos', val: enrollments.length, icon: <BookOpen className="text-amber-500" /> },
          { title: 'Aulas', val: lessons.length, icon: <PlayCircle className="text-blue-500" /> },
          { title: 'Concluídas', val: completedLessons, icon: <CheckCircle2 className="text-emerald-500" /> },
          { title: 'Horas', val: `${Math.round(totalWatchTime / 3600)}h`, icon: <Clock className="text-purple-500" /> },
        ].map((card, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-mono text-gray-450 uppercase font-black">{card.title}</span>
              {card.icon}
            </div>
            <span className="text-xl font-serif font-black text-[#0A2E5D] block mt-2">{card.val}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-3xl border border-gray-100">
          <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-3">Cursos em Andamento</h3>
          {courses.length === 0 ? (
            <p className="text-xs text-gray-400 font-mono">Nenhuma matrícula ativa.</p>
          ) : (
            <div className="space-y-3">
              {courses.map(c => {
                const enrollment = enrollments.find(e => e.course_id === c.id);
                return (
                  <div key={c.id} className="p-3 bg-gray-50 rounded-xl">
                    <div className="flex justify-between items-start">
                      <h4 className="font-serif font-bold text-sm text-[#0A2E5D]">{c.title}</h4>
                      <span className="text-[10px] font-mono text-[#C89B3C]">{enrollment?.progress_percent || 0}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-gray-200 rounded-full mt-2">
                      <div className="h-full bg-[#0A2E5D] rounded-full" style={{ width: `${enrollment?.progress_percent || 0}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white p-4 rounded-3xl border border-gray-100">
          <h3 className="font-serif font-black text-[#0A2E5D] text-sm mb-3">Próximas Aulas</h3>
          {lessons.length === 0 ? (
            <p className="text-xs text-gray-400 font-mono">Nenhuma aula disponível.</p>
          ) : (
            <div className="space-y-3">
              {lessons.slice(0, 4).map(l => (
                <div key={l.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <PlayCircle size={18} className="text-[#C89B3C] shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-xs text-[#0A2E5D] truncate">{l.title}</h4>
                    <span className="text-[10px] text-gray-400 font-mono">{l.duration || 'Flexível'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderCourses = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Meus Cursos</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map(c => (
          <div key={c.id} className="p-4 bg-[#FAF9F6] border rounded-2xl">
            <span className="text-[10px] font-mono text-[#C89B3C] font-bold block">{c.category}</span>
            <h4 className="font-serif font-black text-sm text-[#0A2E5D] mt-1">{c.title}</h4>
            <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{c.description}</p>
            <div className="mt-3 pt-3 border-t">
              <div className="flex justify-between text-[10px] font-mono text-gray-400 mb-1">
                <span>Progresso</span>
                <span>{enrollments.find(e => e.course_id === c.id)?.progress_percent || 0}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full">
                <div className="h-full bg-[#0A2E5D] rounded-full" style={{ width: `${enrollments.find(e => e.course_id === c.id)?.progress_percent || 0}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProgress = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Progresso de Estudos</h3>
      {lessons.length === 0 ? (
        <p className="text-xs text-gray-400 font-mono">Sem aulas disponíveis.</p>
      ) : (
        <div className="space-y-3">
          {lessons.map(l => {
            const p = progress.find(x => x.lesson_id === l.id);
            return (
              <div key={l.id} className="p-3 bg-gray-50 rounded-xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-semibold text-xs text-[#0A2E5D] truncate">{l.title}</h4>
                  <span className="text-[10px] text-gray-400 font-mono">{l.duration || 'Flexível'}</span>
                </div>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded shrink-0 ${p?.completed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {p?.completed ? 'Concluída' : 'Pendente'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderMaterials = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Materiais de Apoio</h3>
      {lessons.length === 0 ? (
        <p className="text-xs text-gray-400 font-mono">Sem materiais disponíveis.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {lessons.filter(l => l.pdf_url).map(l => (
            <div key={l.id} className="p-4 bg-gray-50 border rounded-2xl flex items-center gap-3">
              <FileText size={20} className="text-[#C89B3C] shrink-0" />
              <div className="min-w-0">
                <h4 className="font-semibold text-xs text-[#0A2E5D] truncate">{l.title}</h4>
                <span className="text-[10px] text-gray-400 font-mono">PDF</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCertificates = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Meus Certificados</h3>
      {certificates.length === 0 ? (
        <p className="text-xs text-gray-400 font-mono">Nenhum certificado emitido.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {certificates.map(c => (
            <div key={c.id} className="p-4 bg-[#FAF9F6] border-2 border-[#C89B3C]/40 rounded-2xl">
              <span className="text-[8px] font-mono text-[#C89B3C] font-bold uppercase">Código: {c.verification_code}</span>
              <h4 className="font-serif font-black text-sm text-slate-700 mt-1">{c.courseName}</h4>
              <p className="text-[10px] text-gray-400 font-mono mt-1">Nota: {c.final_grade}</p>
              <button
                onClick={() => setVerificationCode(c.verification_code || '')}
                className="mt-3 w-full py-2 bg-[#0A2E5D] text-white rounded-xl text-[10px] font-mono font-bold uppercase hover:bg-[#C89B3C] hover:text-slate-900 transition-colors"
              >
                Verificar Certificado
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Mensagens</h3>
      <p className="text-xs text-gray-400 font-mono">Sistema de mensagens em desenvolvimento.</p>
    </div>
  );

  const renderCalendar = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Calendário</h3>
      <p className="text-xs text-gray-400 font-mono">Calendário letivo em desenvolvimento.</p>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'courses': return renderCourses();
      case 'progress': return renderProgress();
      case 'materials': return renderMaterials();
      case 'certificates': return renderCertificates();
      case 'messages': return renderMessages();
      case 'calendar': return renderCalendar();
      default: return renderDashboard();
    }
  };

  if (loading && courses.length === 0 && activeTab === 'dashboard') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#C89B3C] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-mono">A carregar portal...</p>
        </div>
      </div>
    );
  }

  return (
    <PortalLayout
      title="Portal do Aluno"
      subtitle="Formando MultiPlus"
      navItems={navItems}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      setCurrentPage={setCurrentPage}
      setCurrentUser={setCurrentUser}
      currentUser={currentUser}
      roleLabel="ALUNO"
    >
      {renderContent()}
    </PortalLayout>
  );
}
