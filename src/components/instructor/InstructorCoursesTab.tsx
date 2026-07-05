import { useState } from 'react';
import { BookOpen, Users, Clock, Trash2, Copy, Edit2, Plus, AlertCircle } from 'lucide-react';
import { Course } from '../../types';
import { EmptyState } from '../ui/EmptyState';
import { DataCard } from '../ui/ResponsiveTable';

interface InstructorCoursesTabProps {
  courses: Course[];
  onUpdateCourses: (updated: Course[]) => void;
  onNavigateToCreate: () => void;
}

const statusLabel: Record<string, string> = {
  ACTIVE: 'Ativo',
  DRAFT: 'Rascunho',
  ARCHIVED: 'Arquivado'
};

const statusClass: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
  DRAFT: 'bg-amber-500/10 text-amber-700 border-amber-500/30',
  ARCHIVED: 'bg-red-500/10 text-red-700 border-red-500/30'
};

export default function InstructorCoursesTab({
  courses,
  onUpdateCourses,
  onNavigateToCreate
}: InstructorCoursesTabProps) {
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDuration, setEditDuration] = useState('');

  const startEdit = (course: Course) => {
    setEditingCourseId(course.id);
    setEditTitle(course.title);
    setEditDuration(course.duration || '');
  };

  const saveEdit = (id: string) => {
    const updated = courses.map(c => c.id === id ? { ...c, title: editTitle, duration: editDuration } : c);
    onUpdateCourses(updated);
    setEditingCourseId(null);
  };

  const handleDuplicate = (course: Course) => {
    const duplicated: Course = {
      ...course,
      id: `${course.id}-copy-${Date.now()}`,
      title: `${course.title} (Cópia)`,
      slug: `${course.slug}-copy-${Date.now()}`
    };
    onUpdateCourses([...courses, duplicated]);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza de que deseja eliminar este curso?')) {
      onUpdateCourses(courses.filter(c => c.id !== id));
    }
  };

  if (courses.length === 0) {
    return (
      <div className="space-y-6 text-left">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-serif font-black text-[#0A2E5D] m-0">Meus Cursos e Programas</h3>
            <p className="text-xs text-gray-400 mt-1">Gerencie os cursos que leciona.</p>
          </div>
          <button
            onClick={onNavigateToCreate}
            className="px-4 py-2 bg-[#0A2E5D] hover:bg-[#C89B3C] hover:text-slate-900 text-white text-xs font-bold uppercase rounded-xl flex items-center gap-2"
          >
            <Plus size={14} /> Criar Curso
          </button>
        </div>
        <EmptyState
          icon={BookOpen}
          title="Não existem cursos criados"
          description="Ainda não há cursos atribuídos ao seu perfil de formador."
          action={
            <button onClick={onNavigateToCreate} className="px-4 py-2 bg-[#0A2E5D] text-white rounded-lg text-xs font-bold uppercase">
              Criar Curso
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-serif font-black text-[#0A2E5D] m-0">Meus Cursos e Programas</h3>
          <p className="text-xs text-gray-400 mt-1">Total: {courses.length} curso(s)</p>
        </div>
        <button
          onClick={onNavigateToCreate}
          className="px-4 py-2 bg-[#0A2E5D] hover:bg-[#C89B3C] hover:text-slate-900 text-white text-xs font-bold uppercase rounded-xl flex items-center gap-2"
        >
          <Plus size={14} /> Criar Curso
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {courses.map((course) => {
          const isEditing = editingCourseId === course.id;
          const status = course.status || 'DRAFT';

          return (
            <DataCard key={course.id} className="flex flex-col overflow-hidden p-0">
              <div className="h-36 sm:h-44 bg-[#0A2E5D] relative p-5 sm:p-6 flex flex-col justify-between text-white">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-[#0A2E5D]/20" />
                <div className="relative z-10 flex justify-between items-start gap-2">
                  <span className={`px-2.5 py-1 text-[9px] font-mono font-extrabold uppercase rounded-full border ${statusClass[status]}`}>
                    {statusLabel[status] || status}
                  </span>
                </div>
                <div className="relative z-10 mt-auto">
                  <span className="text-[9px] font-mono text-[#C89B3C] font-bold tracking-widest uppercase block">
                    {course.category || 'Formação'} • {course.duration || 'Flexível'}
                  </span>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-white/10 text-white mt-1 border-0 border-b border-white focus:outline-none focus:border-[#C89B3C] font-serif font-black text-sm"
                    />
                  ) : (
                    <h4 className="text-sm sm:text-base font-serif font-black text-white m-0 leading-tight mt-1">{course.title}</h4>
                  )}
                </div>
              </div>

              <div className="p-4 sm:p-6 space-y-4 flex-grow">
                {isEditing ? (
                  <div>
                    <span className="text-[8px] font-mono text-gray-400 block uppercase mb-1">Duração</span>
                    <input
                      type="text"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      className="w-full p-2 text-xs bg-gray-50 border border-gray-200 rounded-lg"
                    />
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                      {course.subtitle || course.description || 'Sem descrição'}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-xs">
                      <div>
                        <span className="text-[8px] font-mono text-gray-400 block uppercase">Alunos</span>
                        <span className="font-serif font-black text-[#0A2E5D] flex items-center gap-1 mt-0.5">
                          <Users size={12} className="text-[#C89B3C]" /> -
                        </span>
                      </div>
                      <div>
                        <span className="text-[8px] font-mono text-gray-400 block uppercase">Duração</span>
                        <span className="font-serif font-black text-[#0A2E5D] flex items-center gap-1 mt-0.5">
                          <Clock size={12} className="text-[#C89B3C]" /> {course.duration || '-'}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-[8px] font-mono text-gray-400 block uppercase">Nível</span>
                        <span className="font-serif font-black text-[#0A2E5D] block mt-0.5">{course.level || 'Avançado'}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-2 border-t border-gray-50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {isEditing ? (
                    <button onClick={() => saveEdit(course.id)} className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-[10px] font-bold uppercase">
                      Salvar
                    </button>
                  ) : (
                    <button onClick={() => startEdit(course)} className="px-3 py-1.5 border border-gray-200 text-[#0A2E5D] rounded-lg text-[10px] font-bold uppercase flex items-center gap-1">
                      <Edit2 size={10} /> Editar
                    </button>
                  )}
                  <button onClick={() => handleDuplicate(course)} className="px-3 py-1.5 border border-gray-200 text-[#0A2E5D] rounded-lg text-[10px] font-bold uppercase flex items-center gap-1">
                    <Copy size={10} /> Duplicar
                  </button>
                </div>
                <button onClick={() => handleDelete(course.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg">
                  <Trash2 size={14} />
                </button>
              </div>
            </DataCard>
          );
        })}
      </div>
    </div>
  );
}
