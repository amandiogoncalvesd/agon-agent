import { useState } from 'react';
import { Users, Search, FileDown, Award, MessageSquare, TrendingUp } from 'lucide-react';
import { User, Course } from '../../types';
import { EmptyState } from '../ui/EmptyState';
import { DataCard, ResponsiveTable } from '../ui/ResponsiveTable';

interface InstructorStudentsTabProps {
  students: User[];
  enrollments: any[];
  courses: Course[];
  onToggleStatus: (userId: string, currentStatus: string) => void;
  onEmitCertificate: (userId: string) => void;
  onUpdateStudentsList: (updatedList: User[]) => void;
}

export default function InstructorStudentsTab({
  students = [],
  enrollments = [],
  courses = []
}: InstructorStudentsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');

  const getEnrollment = (studentId: string) => {
    return enrollments.find(e => e.student_id === studentId || e.userId === studentId);
  };

  const filteredList = students.filter(student => {
    const term = searchQuery.toLowerCase();
    const textMatch = student.firstName.toLowerCase().includes(term) ||
                      student.lastName.toLowerCase().includes(term) ||
                      student.email.toLowerCase().includes(term);
    const enrollment = getEnrollment(student.id);
    const courseMatch = selectedCourseFilter === 'all' || enrollment?.courseId === selectedCourseFilter || enrollment?.course_id === selectedCourseFilter;
    return textMatch && courseMatch;
  });

  const handleExport = () => {
    const csvData = ['Nome,Email,Telefone,Estado'].join('\n') + '\n' +
      filteredList.map(s => `${s.firstName} ${s.lastName},${s.email},${s.phone || ''},${s.status}`).join('\n');
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alunos-multiplus.csv';
    a.click();
  };

  if (students.length === 0) {
    return (
      <div className="space-y-6 text-left">
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150">
          <h3 className="text-lg font-serif font-black text-[#0A2E5D] m-0">Acompanhamento de Alunos</h3>
          <p className="text-xs text-gray-400 mt-1">Lista de formandos matriculados nos seus cursos.</p>
        </div>
        <EmptyState icon={Users} title="Nenhum aluno matriculado" description="Ainda não existem alunos registados na plataforma." />
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-lg font-serif font-black text-[#0A2E5D] m-0">Acompanhamento de Alunos</h3>
          <p className="text-xs text-gray-400 mt-1">Total: {filteredList.length} aluno(s)</p>
        </div>
        <button onClick={handleExport} className="px-3.5 py-2 border border-gray-200 hover:border-[#C89B3C] rounded-xl text-xs font-bold uppercase flex items-center gap-1.5">
          <FileDown size={14} /> Exportar CSV
        </button>
      </div>

      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-gray-150 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Pesquisar aluno..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs"
            />
          </div>
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="w-full sm:w-48 p-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs"
          >
            <option value="all">Todos os cursos</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>

        {filteredList.length === 0 ? (
          <EmptyState icon={Search} title="Nenhum aluno encontrado" description="Tente ajustar os filtros de pesquisa." />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden sm:block overflow-x-auto border rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-50 uppercase text-[9px] font-mono text-gray-400 border-b">
                    <th className="p-3">Aluno</th>
                    <th className="p-3">Contacto</th>
                    <th className="p-3">Progresso</th>
                    <th className="p-3">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredList.map(student => {
                    const enrollment = getEnrollment(student.id);
                    const progress = enrollment?.progressPercent || 0;
                    return (
                      <tr key={student.id} className="hover:bg-gray-50/60">
                        <td className="p-3 flex items-center gap-2.5">
                          <img src={student.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                          <div>
                            <span className="font-semibold block">{student.firstName} {student.lastName}</span>
                            <span className="text-[10px] text-gray-400 block">{student.email}</span>
                          </div>
                        </td>
                        <td className="p-3 font-mono text-[10px] text-gray-500">{student.phone || '-'}</td>
                        <td className="p-3">
                          <div className="w-24 bg-gray-100 h-1.5 rounded-full">
                            <div className="bg-[#C89B3C] h-1.5 rounded-full" style={{ width: `${progress}%` }} />
                          </div>
                          <span className="text-[9px] text-gray-500 mt-0.5 block">{progress}%</span>
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-black ${
                            student.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {student.status || 'ACTIVE'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="sm:hidden space-y-3">
              {filteredList.map(student => {
                const enrollment = getEnrollment(student.id);
                const progress = enrollment?.progressPercent || 0;
                return (
                  <DataCard key={student.id}>
                    <div className="flex items-start gap-3 mb-3">
                      <img src={student.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1 min-w-0">
                        <span className="font-semibold text-sm text-[#0A2E5D] block truncate">{student.firstName} {student.lastName}</span>
                        <span className="text-[10px] text-gray-400 block truncate">{student.email}</span>
                        <span className="text-[10px] text-gray-500 block">{student.phone || '-'}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="w-24 bg-gray-100 h-1.5 rounded-full">
                        <div className="bg-[#C89B3C] h-1.5 rounded-full" style={{ width: `${progress}%` }} />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#0A2E5D]">{progress}%</span>
                    </div>
                  </DataCard>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
