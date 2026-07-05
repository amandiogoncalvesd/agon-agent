import { ClipboardList } from 'lucide-react';
import { EmptyState } from '../ui/EmptyState';

export default function StudentTasksTab() {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-gray-150 min-h-[300px] flex items-center justify-center">
      <EmptyState
        icon={ClipboardList}
        title="Nenhuma tarefa atribuída"
        description="As tarefas e avaliações dos seus cursos aparecerão aqui quando forem publicadas pelo formador."
      />
    </div>
  );
}
