import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/auth-context';
import Sidebar from '@/components/sidebar';
import Topbar from '@/components/topbar';

export const metadata: Metadata = {
  title: 'Command Center',
  description: 'Plataforma inteligente de produtividade e gestão do trabalho',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="antialiased m-0">
        <AuthProvider>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden ml-64">
              <Topbar />
              <main className="flex-1 overflow-y-auto p-6 bg-[#f5f5f7] dark:bg-[#000000]">
                {children}
              </main>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
