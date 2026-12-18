'use client';

import React from 'react';
import { Sun, Moon, Bell, Menu, UserCircle, Search } from 'lucide-react';
import { useAuth } from '@/context/auth-context';

export default function Topbar() {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = React.useState(false);

  React.useEffect(() => {
    const stored = localStorage.getItem('darkMode');
    if (stored === 'true') {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }
  }, []);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('darkMode', String(next));
    if (next) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  return (
    <header className="h-16 border-b border-[#d2d2d7] dark:border-[#38383a] bg-white dark:bg-[#1c1c1e] flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-4">
        <button className="p-2 text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] rounded-md">
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-[#86868b]" />
            <input
              type="text"
              placeholder="Pesquisar..."
              className="pl-9 pr-4 py-1.5 rounded-full border border-[#d2d2d7] dark:border-[#38383a] bg-[#f5f5f7] dark:bg-[#38383a] text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-1 focus:ring-[#0a84ff] text-sm w-48"
            />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleDark}
          className="p-2 text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] rounded-md"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        <button className="relative p-2 text-[#1d1d1f] dark:text-[#f5f5f7] hover:bg-[#f5f5f7] dark:hover:bg-[#38383a] rounded-md">
          <Bell className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l border-[#d2d2d7] dark:border-[#38383a]">
          <UserCircle className="w-8 h-8 rounded-full border border-[#d2d2d7] dark:border-[#38383a]" />
          <span className="hidden sm:block text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
            {user?.name || user?.email || 'Usuário'}
          </span>
          <button onClick={logout} className="text-xs text-[#ff3b30] hover:underline ml-1">
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
