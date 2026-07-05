import { useState } from 'react';
import { Plus, Trash2, Edit3, BookOpen, Clock, Image as ImageIcon } from 'lucide-react';
import { Course } from '../../types';
import { useCourses } from '../../hooks/useCourses';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';

export default function AdminCourses() {
  const { courses, loading, createCourse, deleteCourse } = useCourses();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', category: '', duration: '', image: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createCourse({
        title: formData.title,
        slug: formData.title.toLowerCase().replace(/\s+/g, '-'),
        description: formData.description,
        category: formData.category,
        duration: formData.duration,
        image: formData.image || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=60'
      });
      setFormData({ title: '', description: '', category: '', duration: '', image: '' });
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading message="A carregar cursos..." />;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-black text-[#0A2E5D] text-lg">Gestão de Cursos</h2>
          <p className="text-xs text-gray-400 mt-1">Crie e gerencie os programas de formação.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-[#0A2E5D] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#C89B3C] hover:text-[#0A2E5D] transition-colors"
        >
          <Plus size={14} /> Novo Curso
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Título</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="Ex: English for Oil & Gas"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Categoria</label>
            <input
              type="text"
              required
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="Ex: Inglês Jurídico"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Duração</label>
            <input
              type="text"
              required
              value={formData.duration}
              onChange={e => setFormData({ ...formData, duration: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="Ex: 3 Meses (72h)"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Imagem URL</label>
            <input
              type="url"
              value={formData.image}
              onChange={e => setFormData({ ...formData, image: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              placeholder="https://..."
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-mono text-gray-400 uppercase font-bold mb-1">Descrição</label>
            <textarea
              required
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 bg-gray-50 border rounded-xl text-xs"
              rows={3}
              placeholder="Descrição do curso..."
            />
          </div>
          <div className="md:col-span-2 flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-[#C89B3C] text-[#0A2E5D] rounded-xl text-xs font-bold uppercase disabled:opacity-50"
            >
              {submitting ? 'A criar...' : 'Criar Curso'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 border rounded-xl text-xs font-bold uppercase text-gray-500"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(course => (
            <div key={course.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
              <div className="h-32 bg-[#0A2E5D] relative">
                {course.image ? (
                  <img src={course.image} alt={course.title} className="w-full h-full object-cover opacity-80" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/30">
                    <BookOpen size={40} />
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <button
                    onClick={() => deleteCourse(course.id)}
                    className="p-1.5 bg-white/90 text-red-500 rounded-lg hover:bg-white"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <span className="text-[9px] font-mono text-[#C89B3C] font-bold uppercase">{course.category}</span>
                <h3 className="font-serif font-bold text-[#0A2E5D] text-sm mt-1 line-clamp-2">{course.title}</h3>
                <p className="text-[10px] text-gray-400 mt-1 line-clamp-2">{course.description}</p>
                <div className="flex items-center gap-3 mt-3 text-[10px] text-gray-500 font-mono">
                  <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={BookOpen} title="Nenhum curso encontrado" description="Crie o primeiro curso para começar." />
      )}
    </div>
  );
}
