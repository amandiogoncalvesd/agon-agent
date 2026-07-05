import React, { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { LogOut, Menu, X, Bell, User } from 'lucide-react';
import { PageId, User as UserType } from '../../types';

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface PortalLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  navItems: NavItem[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setCurrentPage: (page: PageId) => void;
  setCurrentUser: (user: UserType | null) => void;
  currentUser: UserType | null;
  logoUrl?: string;
  roleLabel?: string;
}

export default function PortalLayout({
  children,
  title,
  subtitle,
  navItems,
  activeTab,
  setActiveTab,
  setCurrentPage,
  setCurrentUser,
  currentUser,
  logoUrl = 'https://res.cloudinary.com/deeki0eou/image/upload/v1780728240/logotipo-dourado-sem-fundo_abouxm.png',
  roleLabel = 'PORTAL'
}: PortalLayoutProps) {
  const { signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try { await signOut(); } catch (e) {}
    setCurrentUser(null);
    setCurrentPage('login');
  };

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-slate-800 antialiased font-sans overflow-hidden">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0A2E5D] text-white flex flex-col py-5 border-r border-[#C89B3C]/30 shadow-2xl transition-transform duration-300 transform lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="px-5 pb-4 border-b border-white/15">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={logoUrl} alt="MultiPlus" className="h-10 w-auto object-contain" />
              <div className="text-left">
                <h2 className="text-sm font-serif font-black tracking-wide text-white m-0">MultiPlus</h2>
                <span className="text-[8px] font-mono tracking-widest text-[#C89B3C] uppercase block font-bold">{roleLabel}</span>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/75 hover:text-white hover:bg-white/10 p-1 rounded-lg border-0 bg-transparent cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="flex-1 mt-4 px-2 space-y-1 overflow-y-auto max-h-[calc(100vh-180px)] text-left custom-scrollbar">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider transition-all flex items-center justify-between border-0 cursor-pointer text-left ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-[#C89B3C] to-[#E5C158] text-[#0A2E5D] font-extrabold shadow-lg'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
            </button>
          ))}
        </nav>

        <div className="px-4 pt-3 border-t border-white/10 space-y-3 pb-2 text-left">
          <div className="flex items-center gap-3">
            <img
              src={currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150'}
              alt="User"
              className="w-8 h-8 rounded-full border border-[#C89B3C] object-cover"
            />
            <div className="min-w-0">
              <span className="text-[10px] font-serif font-black text-white block truncate">{currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Utilizador'}</span>
              <span className="text-[7.5px] font-mono text-[#C89B3C] uppercase block tracking-wider truncate">{currentUser?.email || ''}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-[9px] font-mono font-bold uppercase transition-all border border-red-500/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut size={12} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen w-full min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-gray-200 hover:bg-gray-100 text-gray-600"
            >
              <Menu size={18} />
            </button>
            <div className="hidden sm:block min-w-0">
              <h1 className="text-sm font-serif font-black text-[#0A2E5D] truncate">{title}</h1>
              {subtitle && <p className="text-[10px] text-gray-400 font-mono truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 border border-gray-100 rounded-xl hover:bg-gray-50 text-gray-500 relative">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2 border-l pl-2 sm:pl-4 min-w-0">
              <User size={18} className="text-gray-400 shrink-0" />
              <span className="hidden sm:block text-[10px] font-mono font-bold text-blue-900 truncate max-w-[120px]">{currentUser?.role || 'USER'}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full min-w-0 overflow-y-auto">
          <div className="max-w-7xl mx-auto w-full min-w-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
