'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { apiRequest } from '@/lib/api';
import { CheckCircle2, AlertCircle, Clock, Folder, Plus } from 'lucide-react';

const statCards = [
  { title: 'Tarefas pendentes', value: '12', icon: CheckCircle2, color: 'text-blue-600' },
  { title: 'Tarefas atrasadas', value: '3', icon: AlertCircle, color: 'text-red-500' },
  { title: 'Próximas reuniões', value: '2', icon: Clock, color: 'text-purple-600' },
  { title: 'Projetos ativos', value: '4', icon: Folder, color: 'text-green-600' },
];

export default function DashboardPage() {
  const { user, sessionToken } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!sessionToken) return;
    apiRequest('/tasks', { sessionToken })
      .then((data: any) => setTasks(data.tasks || []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, [sessionToken]);

  const priorityTasks = tasks
    .filter((t: any) => t.priority === 'HIGH' || t.priority === 'URGENT')
    .slice(0, 5);
  const lateTasks = tasks
    .filter((t: any) => t.status !== 'DONE' && t.dueDate && new Date(t.dueDate) < new Date())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Dashboard</h1>
          <p className="text-[#86868b] dark:text-[#86868b]">
            Bem-vindo, {user?.name || user?.email}
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0a84ff] text-white text-sm font-medium hover:bg-[#0066cc] transition-colors">
          <Plus className="w-4 h-4" /> Nova tarefa
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-xl p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#86868b] dark:text-[#86868b]">{card.title}</p>
                <p className="text-2xl font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {card.value}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#f5f5f7] dark:bg-[#38383a] flex items-center justify-center">
                <card.icon className="w-5 h-5 {card.color}" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Tarefas prioritárias
            </h2>
            <Link href="/tasks" className="text-sm text-[#0a84ff] hover:underline">
              Ver todas
            </Link>
          </div>
          {loading ? (
            <div className="h-32 flex items-center justify-center text-[#86868b]">
              Carregando...
            </div>
          ) : priorityTasks.length > 0 ? (
            <ul className="space-y-3">
              {priorityTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-[#d2d2d7] dark:border-[#38383a] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] transition-colors"
                >
                  <span className="w-2 h-2 rounded-full bg-[#ff3b30]"></span>
                  <span className="text-sm text-[#1d1d1f] dark:text-[#f5f5f7]">{task.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#86868b] dark:text-[#86868b] text-center py-4">
              Nenhuma tarefa prioritária
            </p>
          )}
        </section>

        <section className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
              Tarefas atrasadas
            </h2>
            <Link href="/tasks?status=TODO" className="text-sm text-[#0a84ff] hover:underline">
              Ver todas
            </Link>
          </div>
          {lateTasks.length > 0 ? (
            <ul className="space-y-3">
              {lateTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-[#d2d2d7] dark:border-[#38383a] bg-[#ffeded] dark:bg-[#2d0a0a]"
                >
                  <span className="w-2 h-2 rounded-full bg-[#ff3b30]"></span>
                  <span className="text-sm text-[#d70015] dark:text-[#ff6b6b]">{task.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[#86868b] dark:text-[#86868b] text-center py-4">
              Nenhuma tarefa atrasada
            </p>
          )}
        </section>
      </div>

      <section className="bg-white dark:bg-[#1c1c1e] border border-[#d2d2d7] dark:border-[#38383a] rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
            Atividades recentes
          </h2>
        </div>
        <div className="h-64 flex items-center justify-center text-[#86868b]">
          Sem atividades recentes
        </div>
      </section>
    </div>
  );
}
