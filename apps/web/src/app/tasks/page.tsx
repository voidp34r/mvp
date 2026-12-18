'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { apiRequest } from '@/lib/api';
import { Plus, Filter, List, KanbanSquare } from 'lucide-react';

export default function TasksPage() {
  const { sessionToken } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'kanban'>('list');
  const [filter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');

  useEffect(() => {
    if (!sessionToken) return;
    apiRequest('/tasks', { sessionToken })
      .then((data: any) => setTasks(data.tasks || []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, [sessionToken]);

  const filteredTasks = tasks.filter((t) => filter === 'all' || t.status === filter.toUpperCase());

  const statusColor = (status: string) => {
    switch (status) {
      case 'TODO':
        return 'bg-[#ff9f0a] text-white';
      case 'IN_PROGRESS':
        return 'bg-[#0a84ff] text-white';
      case 'DONE':
        return 'bg-[#34c759] text-white';
      case 'CANCELLED':
        return 'bg-[#8e8e93] text-white';
      default:
        return 'bg-[#8e8e93] text-white';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Tarefas</h1>
          <span className="text-sm text-[#86868b] dark:text-[#86868b]">
            {filteredTasks.length} tarefas
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('list')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${view === 'list' ? 'bg-[#0a84ff] text-white' : 'bg-white dark:bg-[#38383a] text-[#1d1d1f] dark:text-[#f5f5f7] border border-[#d2d2d7] dark:border-[#38383a]'}`}
          >
            <List className="w-4 h-4 mr-2" /> Lista
          </button>
          <button
            onClick={() => setView('kanban')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${view === 'kanban' ? 'bg-[#0a84ff] text-white' : 'bg-white dark:bg-[#38383a] text-[#1d1d1f] dark:text-[#f5f5f7] border border-[#d2d2d7] dark:border-[#38383a]'}`}
          >
            <KanbanSquare className="w-4 h-4 mr-2" /> Kanban
          </button>
          <button className="px-3 py-2 rounded-lg text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] border border-[#d2d2d7] dark:border-[#38383a] transition-colors">
            <Filter className="w-4 h-4 mr-2" /> Filtrar
          </button>
          <button className="px-4 py-2 rounded-lg bg-[#0a84ff] text-white text-sm font-medium hover:bg-[#0066cc] transition-colors flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nova tarefa
          </button>
        </div>
      </div>

      {view === 'list' ? (
        <div className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#f5f5f7] dark:bg-[#38383a]">
              <tr>
                <th className="px-6 py-3 text-sm font-medium text-[#86868b] dark:text-[#86868b]">
                  Título
                </th>
                <th className="px-6 py-3 text-sm font-medium text-[#86868b] dark:text-[#86868b]">
                  Status
                </th>
                <th className="px-6 py-3 text-sm font-medium text-[#86868b] dark:text-[#86868b]">
                  Prioridade
                </th>
                <th className="px-6 py-3 text-sm font-medium text-[#86868b] dark:text-[#86868b]">
                  Vencimento
                </th>
                <th className="px-6 py-3 text-sm font-medium text-[#86868b] dark:text-[#86868b]">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d2d2d7] dark:divide-[#38383a]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="h-48 flex items-center justify-center text-[#86868b]">
                    Carregando...
                  </td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="h-48 flex items-center justify-center text-[#86868b]">
                    Nenhuma tarefa encontrada
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] transition-colors"
                  >
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {task.title}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${statusColor(task.status)}`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded-full ${task.priority === 'URGENT' ? 'bg-red-100 text-red-700' : task.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#86868b] dark:text-[#86868b]">
                      {task.dueDate || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-sm text-[#0a84ff] hover:underline">Editar</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {['TODO', 'IN_PROGRESS', 'DONE'].map((status) => (
            <div
              key={status}
              className="min-w-[280px] bg-[#f5f5f7] dark:bg-[#38383a] rounded-xl p-3 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {status}
                </span>
                <span className="text-xs text-[#86868b] dark:text-[#86868b]">
                  {filteredTasks.filter((t) => t.status === status).length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {filteredTasks
                  .filter((t) => t.status === status)
                  .map((task) => (
                    <div
                      key={task.id}
                      className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-lg p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <span className="text-sm text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {task.title}
                      </span>
                      <div className="mt-2 flex gap-1">
                        <span
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${task.priority === 'URGENT' ? 'bg-red-100 text-red-700' : task.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}
                        >
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
