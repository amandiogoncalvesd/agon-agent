import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { FileText, FileCheck, BookOpen, Headphones, Video, ExternalLink, Search, Download, AlertCircle } from 'lucide-react';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';
import { lessonService } from '../../services/supabase/lessonService';
import { useEnrollments } from '../../hooks/useEnrollments';

interface AcademicMaterial {
  id: string;
  title: string;
  description: string;
  category: 'PDF' | 'DOCX' | 'PPT' | 'Audio' | 'Video' | 'Links';
  fileSize?: string;
  downloadCount: number;
  sourceUrl: string;
}

interface StudentMaterialsTabProps {
  currentUser?: { id: string } | null;
}

export default function StudentMaterialsTab({ currentUser }: StudentMaterialsTabProps = {}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'PDF' | 'DOCX' | 'PPT' | 'Audio' | 'Video' | 'Links'>('ALL');
  const [materials, setMaterials] = useState<AcademicMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const { enrollments } = useEnrollments(currentUser?.id);

  useEffect(() => {
    const loadMaterials = async () => {
      setLoading(true);
      try {
        const allMaterials: AcademicMaterial[] = [];
        for (const e of enrollments) {
          const lessons = await lessonService.getLessonsByCourse(e.course_id);
          for (const lesson of lessons) {
            const mats = await lessonService.getMaterials(lesson.id);
            for (const m of mats) {
              allMaterials.push({
                id: m.id,
                title: m.title || 'Material',
                description: lesson.title || 'Material de apoio à aula',
                category: (m.type || 'PDF').toUpperCase() as any,
                downloadCount: 0,
                sourceUrl: m.file_url || '#'
              });
            }
            if (lesson.pdf_url) {
              allMaterials.push({
                id: `pdf-${lesson.id}`,
                title: `${lesson.title} - PDF`,
                description: 'Documento PDF da aula',
                category: 'PDF',
                downloadCount: 0,
                sourceUrl: lesson.pdf_url
              });
            }
          }
        }
        setMaterials(allMaterials);
      } catch (e) {
        console.error('Failed to load materials:', e);
      } finally {
        setLoading(false);
      }
    };
    loadMaterials();
  }, [enrollments]);

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getIcon = (category: string) => {
    switch (category) {
      case 'Video': return <Video size={18} className="text-red-500" />;
      case 'Audio': return <Headphones size={18} className="text-purple-500" />;
      case 'PPT': return <FileCheck size={18} className="text-orange-500" />;
      case 'DOCX': return <FileText size={18} className="text-blue-500" />;
      case 'Links': return <ExternalLink size={18} className="text-emerald-500" />;
      default: return <BookOpen size={18} className="text-[#0A2E5D]" />;
    }
  };

  if (loading) {
    return <Loading message="A carregar materiais..." className="min-h-[300px]" />;
  }

  return (
    <div className="space-y-6 text-left">
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 space-y-4">
        <div>
          <span className="text-[9px] font-mono tracking-widest text-[#C89B3C] uppercase block mb-1">Biblioteca Digital</span>
          <h3 className="text-base sm:text-lg font-serif font-black text-[#0A2E5D] m-0">Materiais de Apoio</h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar materiais..."
              className="w-full pl-9 pr-3 py-2 border rounded-xl text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'PDF', 'Video', 'Audio', 'Links'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-colors ${
                  selectedCategory === cat ? 'bg-[#0A2E5D] text-white border-[#0A2E5D]' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredMaterials.length === 0 ? (
          <EmptyState icon={BookOpen} title="Nenhum material disponível" description="Os materiais dos seus cursos aparecerão aqui." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredMaterials.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 border border-gray-100 rounded-2xl hover:border-[#C89B3C]/30 transition-colors flex gap-3"
              >
                <div className="p-2 bg-gray-50 rounded-lg h-fit">{getIcon(m.category)}</div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-[#0A2E5D] truncate">{m.title}</h4>
                  <p className="text-[10px] text-gray-500 line-clamp-2 mb-2">{m.description}</p>
                  <a
                    href={m.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1 bg-[#0A2E5D] text-white rounded-lg text-[10px] font-bold uppercase"
                  >
                    <Download size={10} /> Aceder
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
