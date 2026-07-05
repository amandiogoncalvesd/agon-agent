import React, { useState, useEffect } from 'react';
import { PageId, User, Course, Lesson } from '../types';
import { courseService } from '../services/supabase/courseService';
import { userService } from '../services/supabase/userService';
import PortalLayout from './ui/PortalLayout';
import { ResponsiveTable } from './ui/ResponsiveTable';
import {
  LayoutDashboard, BookOpen, Users, ClipboardCheck, Calendar, MessageSquare,
  Plus, Trash2, Eye, CheckCircle2, X, Edit3, Play, FileText
} from 'lucide-react';

interface InstructorPortalProps {
  setCurrentPage: (page: PageId) => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
  { id: 'cursos', label: 'Meus Cursos', icon: <BookOpen size={16} /> },
  { id: 'alunos', label: 'Alunos', icon: <Users size={16} /> },
  { id: 'aulas', label: 'Aulas', icon: <ClipboardCheck size={16} /> },
  { id: 'calendario', label: 'Calendário', icon: <Calendar size={16} /> },
  { id: 'mensagens', label: 'Mensagens', icon: <MessageSquare size={16} /> },
];

export default function InstructorPortal({ setCurrentPage, currentUser, setCurrentUser }: InstructorPortalProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ courses: 0, students: 0, lessons: 0 });
  const [isCreating, setIsCreating] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: '', level: '', duration: '' });
  const [error, setError] = useState<string | null>(null);

  // Lesson management state
  const [isCreatingLesson, setIsCreatingLesson] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [selectedCourseForLessons, setSelectedCourseForLessons] = useState<string>('');
  const [newLesson, setNewLesson] = useState({
    title: '',
    description: '',
    video_url: '',
    thumbnail_url: '',
    order_number: 1,
    scheduled_date: '',
    scheduled_time: ''
  });
  const [newMaterial, setNewMaterial] = useState({ title: '', file_url: '', type: 'PDF' });
  const [newQuestion, setNewQuestion] = useState({ question: '', optionA: '', optionB: '', optionC: '', optionD: '', correct: 'A' });

  useEffect(() => {
    if (currentUser?.id) {
      loadData();
    }
  }, [activeTab, currentUser?.id]);

  const loadData = async () => {
    if (!currentUser?.id) return;
    setLoading(true);
    setError(null);
    try {
      const [courseData, statsData] = await Promise.all([
        courseService.getTeacherCourses(currentUser.id),
        courseService.getTeacherStats(currentUser.id)
      ]);
      setCourses(courseData);
      setStats(statsData);

      // Load students enrolled in teacher's courses
      const enrolledStudents: User[] = [];
      for (const course of courseData) {
        const enrollments = await courseService.getCourseEnrollments(course.id);
        for (const e of enrollments) {
          if (e.student && !enrolledStudents.find(s => s.id === e.student?.id)) {
            enrolledStudents.push(e.student);
          }
        }
      }
      setStudents(enrolledStudents);

      // Load lessons for teacher's courses
      const allLessons: Lesson[] = [];
      for (const course of courseData) {
        const l = await courseService.getCourseLessons(course.id, true);
        allLessons.push(...l);
      }
      setLessons(allLessons);
    } catch (e: any) {
      console.error('Failed to load instructor data:', e);
      setError(e.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id || !newCourse.title) return;
    setLoading(true);
    try {
      const created = await courseService.createCourse({
        ...newCourse,
        teacher_id: currentUser.id,
        status: 'DRAFT'
      });
      setCourses(prev => [created, ...prev]);
      setStats(prev => ({ ...prev, courses: prev.courses + 1 }));
      setNewCourse({ title: '', description: '', category: '', level: '', duration: '' });
      setIsCreating(false);
    } catch (e: any) {
      setError(e.message || 'Erro ao criar curso');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Deseja realmente remover este curso?')) return;
    setLoading(true);
    try {
      await courseService.deleteCourse(id);
      setCourses(prev => prev.filter(c => c.id !== id));
      setStats(prev => ({ ...prev, courses: Math.max(0, prev.courses - 1) }));
    } catch (e: any) {
      setError(e.message || 'Erro ao remover curso');
    } finally {
      setLoading(false);
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="bg-[#0A2E5D] text-white p-6 rounded-3xl border border-[#C89B3C]/30">
        <span className="text-[10px] font-mono text-[#C89B3C] font-black tracking-widest uppercase block">Docente MultiPlus</span>
        <h2 className="text-xl sm:text-2xl font-serif font-black mt-1">Painel do Professor</h2>
        <p className="text-xs text-white/70">Gestão das suas turmas, alunos e conteúdos.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Cursos', val: stats.courses, icon: <BookOpen className="text-amber-500" /> },
          { title: 'Alunos', val: stats.students, icon: <Users className="text-blue-500" /> },
          { title: 'Aulas', val: stats.lessons, icon: <ClipboardCheck className="text-emerald-500" /> },
          { title: 'Taxa Média', val: '0%', icon: <CheckCircle2 className="text-purple-500" /> },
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
    </div>
  );

  const renderCourses = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-serif font-black text-[#0A2E5D] text-base">Meus Cursos</h3>
        <button
          onClick={() => setIsCreating(true)}
          className="px-3 py-1.5 bg-[#0A2E5D] text-white rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-1.5 hover:bg-[#C89B3C] transition-colors"
        >
          <Plus size={14} /> Criar Curso
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreateCourse} className="p-4 bg-gray-50 border rounded-2xl space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-serif font-bold text-xs text-[#0A2E5D]">Novo Curso</span>
            <button type="button" onClick={() => setIsCreating(false)} className="p-1 hover:bg-gray-200 rounded"><X size={14} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <input required placeholder="Título do curso *" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <input placeholder="Categoria" value={newCourse.category} onChange={e => setNewCourse({ ...newCourse, category: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <input placeholder="Nível (Básico, Intermédio, Avançado)" value={newCourse.level} onChange={e => setNewCourse({ ...newCourse, level: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <input placeholder="Duração (ex: 4 semanas)" value={newCourse.duration} onChange={e => setNewCourse({ ...newCourse, duration: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <textarea placeholder="Descrição" value={newCourse.description} onChange={e => setNewCourse({ ...newCourse, description: e.target.value })} className="p-2.5 bg-white border rounded-xl md:col-span-2" rows={3} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsCreating(false)} className="px-3 py-1.5 bg-gray-100 text-slate-700 rounded-lg text-xs">Cancelar</button>
            <button type="submit" disabled={loading} className="px-3 py-1.5 bg-[#0A2E5D] text-white rounded-lg text-xs disabled:opacity-50">{loading ? 'A criar...' : 'Criar Curso'}</button>
          </div>
        </form>
      )}

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}

      {courses.length === 0 && !isCreating ? (
        <div className="text-center py-12 space-y-4">
          <BookOpen size={48} className="mx-auto text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-600">Nenhum curso criado ainda.</p>
            <p className="text-xs text-gray-400 mt-1">Comece criando o seu primeiro curso.</p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-mono font-bold uppercase hover:bg-[#C89B3C] transition-colors"
          >
            Criar primeiro curso
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map(course => (
            <div key={course.id} className="p-4 bg-[#FAF9F6] border rounded-2xl">
              <div className="flex justify-between items-start">
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                  course.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' :
                  course.status === 'DRAFT' ? 'bg-amber-100 text-amber-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {course.status}
                </span>
                <button onClick={() => handleDeleteCourse(course.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
              </div>
              <span className="text-[10px] font-mono text-[#C89B3C] font-bold block mt-2">{course.category}</span>
              <h4 className="font-serif font-black text-sm text-[#0A2E5D] mt-1">{course.title}</h4>
              <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{course.description}</p>
              <div className="flex justify-between items-center mt-3 pt-3 border-t text-[10px] font-mono text-gray-400">
                <span>{course.duration}</span>
                <span>{course.created_at ? new Date(course.created_at).toLocaleDateString('pt-PT') : ''}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderStudents = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Alunos Matriculados</h3>
      <ResponsiveTable
        loading={loading}
        data={students}
        keyExtractor={s => s.id}
        emptyText="Nenhum aluno matriculado nos seus cursos."
        columns={[
          {
            key: 'name',
            label: 'Aluno',
            render: (s: User) => (
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={s.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                <div className="min-w-0">
                  <span className="font-semibold block truncate">{s.firstName} {s.lastName}</span>
                  <span className="text-[10px] text-gray-400 block truncate">{s.email}</span>
                </div>
              </div>
            )
          },
          { key: 'phone', label: 'Contacto', render: (s: User) => s.phone || '-' },
          { key: 'status', label: 'Estado', render: (s: User) => <span className="px-2 py-0.5 rounded text-[8px] font-mono font-black bg-emerald-50 text-emerald-700">{s.status}</span> },
          {
            key: 'actions',
            label: 'Ações',
            className: 'text-right',
            render: () => (
              <div className="flex justify-end gap-1">
                <button className="p-1 text-[#0A2E5D] hover:bg-[#0A2E5D]/5 rounded"><Eye size={14} /></button>
              </div>
            )
          }
        ]}
      />
    </div>
  );

  const handleSaveLesson = async (e: React.FormEvent, publish = false) => {
    e.preventDefault();
    if (!currentUser?.id || !selectedCourseForLessons || !newLesson.title) return;
    setLoading(true);
    setError(null);
    try {
      const scheduledAt = newLesson.scheduled_date
        ? `${newLesson.scheduled_date}T${newLesson.scheduled_time || '00:00'}:00`
        : undefined;

      const lessonData: Partial<Lesson> = {
        course_id: selectedCourseForLessons,
        teacher_id: currentUser.id,
        title: newLesson.title,
        description: newLesson.description,
        video_url: newLesson.video_url,
        thumbnail_url: newLesson.thumbnail_url,
        order_number: newLesson.order_number,
        scheduled_at: scheduledAt
      };

      if (editingLesson) {
        lessonData.status = publish ? 'PUBLISHED' : editingLesson.status;
        const updated = await courseService.updateLesson(editingLesson.id, lessonData);
        const final = publish ? await courseService.publishLesson(updated.id) : updated;
        setLessons(prev => prev.map(l => l.id === final.id ? final : l));
      } else {
        lessonData.status = publish ? 'PUBLISHED' : 'DRAFT';
        const created = await courseService.createLesson(lessonData);
        const final = publish ? await courseService.publishLesson(created.id) : created;
        setLessons(prev => [...prev, final]);
        setStats(prev => ({ ...prev, lessons: prev.lessons + 1 }));
      }

      setNewLesson({ title: '', description: '', video_url: '', thumbnail_url: '', order_number: 1, scheduled_date: '', scheduled_time: '' });
      setEditingLesson(null);
      setIsCreatingLesson(false);
    } catch (e: any) {
      setError(e.message || 'Erro ao guardar aula');
    } finally {
      setLoading(false);
    }
  };

  const handlePublishLesson = async (id: string) => {
    setLoading(true);
    try {
      const published = await courseService.publishLesson(id);
      setLessons(prev => prev.map(l => l.id === id ? published : l));
    } catch (e: any) {
      setError(e.message || 'Erro ao publicar aula');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLesson = async (id: string) => {
    if (!confirm('Deseja realmente remover esta aula?')) return;
    setLoading(true);
    try {
      await courseService.deleteLesson(id);
      setLessons(prev => prev.filter(l => l.id !== id));
      setStats(prev => ({ ...prev, lessons: Math.max(0, prev.lessons - 1) }));
    } catch (e: any) {
      setError(e.message || 'Erro ao remover aula');
    } finally {
      setLoading(false);
    }
  };

  const renderLessons = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-serif font-black text-[#0A2E5D] text-base">Aulas</h3>
        <button
          onClick={() => setIsCreatingLesson(true)}
          className="px-3 py-1.5 bg-[#0A2E5D] text-white rounded-xl text-xs font-mono font-bold uppercase flex items-center gap-1.5 hover:bg-[#C89B3C] transition-colors"
        >
          <Plus size={14} /> Criar Aula
        </button>
      </div>

      {isCreatingLesson && (
        <form className="p-4 bg-gray-50 border rounded-2xl space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-serif font-bold text-xs text-[#0A2E5D]">{editingLesson ? 'Editar Aula' : 'Nova Aula'}</span>
            <button type="button" onClick={() => setIsCreatingLesson(false)} className="p-1 hover:bg-gray-200 rounded"><X size={14} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <select
              required
              value={selectedCourseForLessons}
              onChange={e => setSelectedCourseForLessons(e.target.value)}
              className="p-2.5 bg-white border rounded-xl md:col-span-2"
            >
              <option value="">Selecionar curso *</option>
              {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <input required placeholder="Título da aula *" value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} className="p-2.5 bg-white border rounded-xl md:col-span-2" />
            <input placeholder="Link do vídeo (YouTube/Vimeo/Cloudinary) *" value={newLesson.video_url} onChange={e => setNewLesson({ ...newLesson, video_url: e.target.value })} className="p-2.5 bg-white border rounded-xl md:col-span-2" />
            <input placeholder="Link da imagem de capa" value={newLesson.thumbnail_url} onChange={e => setNewLesson({ ...newLesson, thumbnail_url: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <input type="number" min={1} placeholder="Ordem" value={newLesson.order_number} onChange={e => setNewLesson({ ...newLesson, order_number: parseInt(e.target.value) || 1 })} className="p-2.5 bg-white border rounded-xl" />
            <input type="date" placeholder="Data de publicação" value={newLesson.scheduled_date} onChange={e => setNewLesson({ ...newLesson, scheduled_date: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <input type="time" placeholder="Hora" value={newLesson.scheduled_time} onChange={e => setNewLesson({ ...newLesson, scheduled_time: e.target.value })} className="p-2.5 bg-white border rounded-xl" />
            <textarea placeholder="Descrição da aula" value={newLesson.description} onChange={e => setNewLesson({ ...newLesson, description: e.target.value })} className="p-2.5 bg-white border rounded-xl md:col-span-2" rows={3} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={(e) => handleSaveLesson(e as any, false)} disabled={loading} className="px-3 py-1.5 bg-gray-100 text-slate-700 rounded-lg text-xs disabled:opacity-50">{loading ? 'A guardar...' : (editingLesson ? 'Guardar Alterações' : 'Guardar Rascunho')}</button>
            <button type="button" onClick={(e) => handleSaveLesson(e as any, true)} disabled={loading} className="px-3 py-1.5 bg-[#0A2E5D] text-white rounded-lg text-xs disabled:opacity-50">{loading ? 'A publicar...' : (editingLesson ? 'Republicar Aula' : 'Publicar Aula')}</button>
          </div>
        </form>
      )}

      {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}

      {lessons.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <Play size={48} className="mx-auto text-gray-300" />
          <div>
            <p className="text-sm font-semibold text-gray-600">Nenhuma aula criada neste curso.</p>
            <p className="text-xs text-gray-400 mt-1">Crie a primeira aula para os seus alunos.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {lessons.map(lesson => (
            <div key={lesson.id} className="p-3 bg-gray-50 border rounded-xl flex justify-between items-center">
              <div className="flex items-center gap-3 min-w-0">
                {lesson.thumbnail_url ? (
                  <img src={lesson.thumbnail_url} alt="" className="w-12 h-12 rounded-lg object-cover shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-[#0A2E5D]/10 flex items-center justify-center shrink-0"><Play size={16} className="text-[#0A2E5D]" /></div>
                )}
                <div className="min-w-0">
                  <span className="font-semibold text-sm text-[#0A2E5D] block truncate">{lesson.title}</span>
                  <span className="text-[10px] text-gray-400 block">
                    {lesson.status} {lesson.scheduled_at ? `• ${new Date(lesson.scheduled_at).toLocaleString('pt-PT')}` : ''}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {lesson.status === 'DRAFT' && (
                  <button onClick={() => handlePublishLesson(lesson.id)} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded" title="Publicar"><CheckCircle2 size={14} /></button>
                )}
                <button onClick={() => {
                  setEditingLesson(lesson);
                  setSelectedCourseForLessons(lesson.course_id || '');
                  setNewLesson({
                    title: lesson.title,
                    description: lesson.description || '',
                    video_url: lesson.video_url || '',
                    thumbnail_url: lesson.thumbnail_url || '',
                    order_number: lesson.order_number || 1,
                    scheduled_date: lesson.scheduled_at ? lesson.scheduled_at.slice(0, 10) : '',
                    scheduled_time: lesson.scheduled_at ? lesson.scheduled_at.slice(11, 16) : ''
                  });
                  setIsCreatingLesson(true);
                }} className="p-1.5 text-[#0A2E5D] hover:bg-white rounded" title="Editar"><Edit3 size={14} /></button>
                <button onClick={() => handleDeleteLesson(lesson.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Remover"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderCalendar = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Calendário Letivo</h3>
      <p className="text-xs text-gray-400">Calendário em desenvolvimento.</p>
    </div>
  );

  const renderMessages = () => (
    <div className="bg-white p-4 sm:p-6 rounded-3xl border border-gray-100 space-y-4">
      <h3 className="font-serif font-black text-[#0A2E5D] text-base">Mensagens</h3>
      <p className="text-xs text-gray-400">Sistema de mensagens em desenvolvimento.</p>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'cursos': return renderCourses();
      case 'alunos': return renderStudents();
      case 'aulas': return renderLessons();
      case 'calendario': return renderCalendar();
      case 'mensagens': return renderMessages();
      default: return renderDashboard();
    }
  };

  return (
    <PortalLayout
      title="Painel do Professor"
      subtitle="Docente MultiPlus"
      navItems={navItems}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      setCurrentPage={setCurrentPage}
      setCurrentUser={setCurrentUser}
      currentUser={currentUser}
      roleLabel="DOCENTE"
    >
      {renderContent()}
    </PortalLayout>
  );
}
