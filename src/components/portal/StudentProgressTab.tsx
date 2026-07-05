import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Clock, CheckCircle, BookOpen, Award, Calendar, Flame } from 'lucide-react';
import { User } from '../../types';
import { useEnrollments } from '../../hooks/useEnrollments';
import { useLessonProgress } from '../../hooks/useLessons';
import { courseService } from '../../services/supabase/courseService';
import { lessonService } from '../../services/supabase/lessonService';
import { Loading } from '../ui/Loading';
import { EmptyState } from '../ui/EmptyState';

interface StudentProgressTabProps {
  currentUser: User | null;
}

export default function StudentProgressTab({ currentUser }: StudentProgressTabProps) {
  const { enrollments, loading: enrollmentsLoading } = useEnrollments(currentUser?.id);
  const { progress, loading: progressLoading } = useLessonProgress(currentUser?.id);
  const [courseNames, setCourseNames] = useState<Record<string, string>>({});
  const [lessonCount, setLessonCount] = useState(0);

  useEffect(() => {
    const loadNames = async () => {
      const names: Record<string, string> = {};
      for (const e of enrollments) {
        if (!names[e.course_id]) {
          const course = await courseService.getCourseById(e.course_id);
          if (course) names[e.course_id] = course.title;
        }
      }
      setCourseNames(names);
    };
    if (enrollments.length > 0) loadNames();
  }, [enrollments]);

  useEffect(() => {
    const countLessons = async () => {
      let count = 0;
      for (const e of enrollments) {
        const lessons = await lessonService.getLessonsByCourse(e.course_id);
        count += lessons.length;
      }
      setLessonCount(count);
    };
    if (enrollments.length > 0) countLessons();
  }, [enrollments]);

  if (enrollmentsLoading || progressLoading) {
    return <Loading message="A carregar progresso..." className="min-h-[300px]" />;
  }

  if (enrollments.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="Nenhum progresso registado"
        description="Matricule-se num curso para acompanhar o seu progresso académico."
        className="min-h-[300px]"
      />
    );
  }

  const completedLessons = progress.filter(p => p.completed).length;
  const totalHours = currentUser?.totalHoursLearned || Math.round(completedLessons * 0.5);
  const streak = currentUser?.streak || 0;

  return (
    <div className="space-y-6 text-left">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Cursos Ativos', val: enrollments.length, icon: BookOpen },
          { label: 'Aulas Completas', val: `${completedLessons}/${lessonCount}`, icon: CheckCircle },
          { label: 'Horas de Estudo', val: `${totalHours}h`, icon: Clock },
          { label: 'Sequência', val: streak, icon: Flame }
        ].map((item, i) => (
          <div key={i} className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-col">
            <item.icon size={16} className="text-[#C89B3C] mb-2" />
            <span className="text-lg sm:text-xl font-serif font-black text-[#0A2E5D]">{item.val}</span>
            <span className="text-[9px] font-mono text-gray-400 uppercase">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Enrollments Progress */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 space-y-4">
        <h3 className="text-base font-serif font-black text-[#0A2E5D] m-0">Progresso por Curso</h3>
        <div className="space-y-4">
          {enrollments.map((e) => (
            <div key={e.course_id} className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#0A2E5D]">{courseNames[e.course_id] || 'Curso'}</span>
                <span className="font-mono text-[#C89B3C] font-bold">{e.progress_percent}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${e.progress_percent}%` }}
                  className="h-full bg-gradient-to-r from-[#0A2E5D] to-[#C89B3C]"
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
