'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CheckSquare,
  Folder,
  Settings,
  LogOut,
  Mail,
  Calendar,
  Bot,
  Bell,
  Search,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Tarefas', href: '/tasks', icon: CheckSquare },
  { name: 'Projetos', href: '/projects', icon: Folder },
  { name: 'Calendário', href: '/calendar', icon: Calendar },
  { name: 'E-mails', href: '/emails', icon: Mail },
  { name: 'Documentos', href: '/documents', icon: Bot },
  { name: 'Pesquisa', href: '/search', icon: Search },
  { name: 'Notificações', href: '/notifications', icon: Bell },
  { name: 'IA', href: '/ai', icon: Bot },
  { name: 'Configurações', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-white dark:bg-[#1c1c1e] border-r border-[#d2d2d7] dark:border-[#38383a] flex flex-col transition-all duration-300 z-40">
      <div className="h-16 flex items-center justify-center border-b border-[#d2d2d7] dark:border-[#38383a]">
        <span className="text-lg font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] tracking-tight">
          Command Center
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ' +
              (pathname === item.href
                ? 'bg-[#f5f5f7] dark:bg-[#38383a] text-[#0a84ff]'
                : 'text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a]')
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-[#d2d2d7] dark:border-[#38383a]">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sair
        </button>
      </div>
    </aside>
  );
}
